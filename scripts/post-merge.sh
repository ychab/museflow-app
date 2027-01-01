#!/usr/bin/env bash
# Once the pull request of the current branch is merged: back on its base, up to date, the branch deleted. GitHub
# deletes the remote branch by itself (a setting of the repository). After a part of a wave, `main` also goes back into the
# wave, with what the owner had fixed (ADR 0028).
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

refuse() {
    echo "$1: nothing done" >&2
    exit 1
}

# It checks out and pulls the base of the pull request: if that is the wave, the loop could no longer move it
for lock in .logs/loop/lock .logs/loop/all.lock .logs/loop-trial.lock; do
    [[ ! -f $lock ]] || flock --nonblock "$lock" true || refuse "A ticket or a trial of the loop runs"
done

branch=$(git branch --show-current)
[[ -n $branch && $branch != main ]] || refuse "Check out the merged branch first"

# On its own line: a branch without a pull request must stop the script
pr=$(gh pr view "$branch" --json number,state,baseRefName,headRefOid -q '"\(.number) \(.state) \(.baseRefName) \(.headRefOid)"')
read -r number state base head <<<"$pr"
[[ $state == MERGED ]] || refuse "PR #$number of $branch is $state, not merged"
[[ -z $(git status --porcelain) ]] || refuse "Uncommitted changes on $branch"

git fetch --quiet --prune origin
# GitHub keeps this ref once the branch is deleted: the head may have moved there, by its "Update branch" button
git fetch --quiet origin "refs/pull/$number/head"
# The branch is deleted by force below: a commit made after the last push would be lost
git merge-base --is-ancestor HEAD "$head" || refuse "$branch has commits that PR #$number does not"

git switch --quiet --no-overwrite-ignore "$base"
git pull --quiet --ff-only || {
    echo "$base was not updated, $branch is kept: fix $base, then \`git switch $branch\` and run this again" >&2
    exit 1
}
# Merged by squash or rebase, its commits have new IDs: git can't see it merged, hence -D
git branch --quiet -D "$branch"
echo "On $base at $(git log --oneline -1), $branch deleted"

[[ $branch =~ ^qa/([0-9]+)- ]] || exit 0
wave=wave/${BASH_REMATCH[1]}
# Nothing of the wave is left out of its base: the loop starts it again from there
! git merge-base --is-ancestor "refs/heads/$wave" "$base" || exit 0
# Without a checkout: what the box wrote since the cut was not read, and may run here (ADR 0025)
tree=$(git merge-tree --write-tree --no-messages "refs/heads/$wave" "$base") || {
    echo "$wave conflicts with $base and did not move. In Claude: \`/wave ${wave#wave/} read\`, then ask it to merge $base into $wave" >&2
    exit 1
}
old=$(git rev-parse "refs/heads/$wave")
git update-ref "refs/heads/$wave" "$(git commit-tree "$tree" -p "$old" -p "$base" -m "Merge $base into $wave")" "$old"
echo "$base merged into $wave"
