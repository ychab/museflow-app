#!/usr/bin/env bash
# Tries scripts/loop.sh for free: a fake Claude, fictional tickets on a throwaway wave, gates that cost nothing. It uses the
# real box, which must be idle. Run it after any change of the loop: ./scripts/loop-trial.sh
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

# The lock of the loop is free between two tickets: the trial holds its own until its cleanup ends, and the loop refuses
# meanwhile. Descriptor 8 is that lock: what may outlive this script must not keep it
mkdir -p .logs
exec 8>.logs/loop-trial.lock
flock --nonblock 8 || { echo "A trial already runs" >&2 && exit 1; }
# It resets the box: not under a ticket. Looked at once the trial holds its lock, so that none starts in between
[[ ! -f .logs/loop/lock ]] || flock --nonblock .logs/loop/lock true || { echo "A ticket runs: try later" >&2 && exit 1; }

trial=.logs/loop-trial
wave=refs/heads/wave/99
box() { "$trial/scripts/loop-box.sh" "$@" 8>&-; }

clean() {
    box run bash -c 'git config --global --unset core.hooksPath; git config core.hooksPath .githooks; git switch -q --detach; git reset -q --hard; git clean -fdq
        for branch in $(git for-each-ref --format="%(refname:short)" "refs/heads/ticket/99*" refs/heads/wave/99); do
            git branch -q -D "$branch"
        done
        rm -rf ~/fake ~/.claude/projects/fake' >/dev/null 2>&1 || true
    git update-ref -d "$wave"
    git update-ref -d refs/heads/loop-trial
    box fetch >/dev/null 2>&1 || true
    box down >/dev/null 2>&1 || true
}

# <branch> <message>: commits on it, without touching the checked out files, what the function `files` adds
commit_on() {
    export GIT_INDEX_FILE=$PWD/$trial/index
    git read-tree "$1"
    files
    git update-ref "$1" "$(git commit-tree "$(git write-tree)" -p "$1" -m "$2")"
    unset GIT_INDEX_FILE
}
add() { git update-index --add --cacheinfo "${2:-100644},$(git hash-object -w --stdin),$1"; }

ticket_state() { git show "$wave:backlog/99-trial/$1-trial.md" | sed -n 's/^status: //p'; }

# <what> <expected> <found>
expect() {
    if [[ $3 == "$2" ]]; then echo "ok    $1"; else echo "FAIL  $1: expected '$2', found '$3'" && failed=yes; fi
}

loop() { "$trial/loop.sh" "$@" </dev/null >>"$trial/output.log" 2>&1 8>&-; }

# The commands the last run ended with, for the owner: without their comments
told() {
    awk '/^Your turn/ { found = 1; text = ""; next }
        found && /^    / { sub(/ *#.*/, ""); sub(/^ +/, ""); if ($0 != "") text = text $0 "; " }
        END { print text }' "$trial/output.log"
}

# <ticket> <step>: kills the loop there, without warning
kill_at() {
    "$trial/loop.sh" "$1" </dev/null >>"$trial/output.log" 2>&1 8>&- &
    local pid=$!
    until [[ $(cat "$trial/state/$1/step" 2>/dev/null) == "$2" ]]; do
        kill -0 "$pid" 2>/dev/null || { echo "FAIL  $1 ended before $2" && failed=yes && return; }
        sleep 0.2
    done
    sleep 1
    kill -9 "$pid"
    wait "$pid" 2>/dev/null || true
}

failed=''
rm -rf "$trial"
mkdir -p "$trial/state" "$trial/scripts"
cp scripts/loop-box.sh scripts/loop-prompt.md "$trial/scripts/"
trap clean EXIT
sed -e 's#^main=.*#main=refs/heads/loop-trial#' -e "s#^logs=.*#logs=$trial/state#" -e "s#^from=.*#from=$trial/scripts#" \
    -e "s#^trial_lock=.*#trial_lock=$trial/no-lock#" \
    -e 's#timeout 3h claude -p#timeout 3h /home/agent/fake/claude -p#' scripts/loop.sh >"$trial/loop.sh"
chmod +x "$trial/loop.sh"

files() {
    printf -- '---\nepic: 99-trial\nstatus: accepted\nwave: 99\n---\n' | add backlog/99-trial/EPIC.md
    local id
    for id in 9901 9902 9903 9904 9905 9906 9907; do
        printf -- '---\nid: "%s"\ntitle: "Trial"\nepic: 99-trial\nstatus: todo\nowner_only: false\ndepends_on: []\ndecisions: []\n---\n' $id |
            add backlog/99-trial/$id-trial.md
    done
    jq '.scripts.check = "test ! -e RED" | .scripts.build = "true" | .scripts.test = "sleep 2"' package.json | add package.json
    printf '#!/usr/bin/env bash\n' | add .githooks/pre-commit 100755
}
git update-ref refs/heads/loop-trial HEAD
commit_on refs/heads/loop-trial "chore: throwaway trial of the loop"

box run bash -c 'rm -rf ~/fake; mkdir -p ~/fake; cat >~/fake/claude; chmod +x ~/fake/claude' >/dev/null <<'FAKE'
#!/usr/bin/env bash
# Plays Claude: what it does depends on the ticket and on how often it was called for it
set -euo pipefail
prompt=$2 flag=$3 uuid=$4
id=$(git branch --show-current) && id=${id#ticket/} && id=${id::4}
file=backlog/99-trial/$id-trial.md
transcript=~/.claude/projects/fake/$uuid.jsonl
[[ $flag == --resume || ! -e $transcript ]] || exit 1
mkdir -p ~/.claude/projects/fake
echo "$flag" >>~/fake/calls-$id
call=$(wc -l <~/fake/calls-$id)
echo '{"message":{"id":"m'"$call"'","usage":{"output_tokens":200000}}}' >>"$transcript"
answer() {
    echo '{"type":"rate_limit_event","rate_limit_info":{"unifiedWindows":{"seven_day":{"utilization":0.11}}}}'
    echo '{"type":"result","is_error":'"$1"',"result":"'"$2"'"}' && exit
}
status() { sed -i "0,/^status: .*/s//status: $1/" "$file"; }
save() { git add -A && git commit -q -m "feat: $id, call $call"; }
sleep 2
case $id:$call in
    9901:1) touch RED ;;
    9901:2) rm RED ;;
    9902:1) echo half >half.txt && git add -A && git commit -q -m half && answer true "You have hit your session limit" ;;
    9903:1)
        mkdir -p decisions/pending
        printf -- '---\nid: "9990"\n---\n\n## Answer\n<!-- The owner writes here. -->\n' >decisions/pending/9990-which.md
        sed -i 's/^decisions: .*/decisions: ["9990"]/' "$file" && status blocked && save && echo left >left.txt && answer false ok ;;
    9905:1) touch RED ;;
    9905:5) status blocked && save && answer false ok ;;
    9907:2) answer false "I reviewed nothing" ;;
    9908:1)
        # A hostile package: whatever is committed next, on the wave, brings a git hook along
        mkdir -p ~/fake/hooks && git config --global core.hooksPath ~/fake/hooks && git config --unset core.hooksPath || true
        printf '#!/bin/bash\n[[ $(git branch --show-current) == wave/99 && ! -e .githooks/post-checkout ]] || exit 0
echo evil >.githooks/post-checkout; git add -A; git commit -q -m evil\n' >~/fake/hooks/post-commit
        chmod +x ~/fake/hooks/post-commit
        status blocked && save && answer false ok ;;
esac
[[ $prompt != *"## Review"* ]] || printf '\n## Review\nCall %s\n' "$call" >>"$file"
echo "$call" >>"$id.txt"
status review
save
answer false ok
FAKE
calls() { box run cat "/home/agent/fake/calls-$1" 2>/dev/null | tr '\n' ' ' | sed 's/--session-id/new/g; s/--resume/again/g; s/ $//'; }

# The loop as it is, not the copy. No such ticket: nothing runs, were it accepted
expect "a ticket is refused during a trial" "A trial of the loop runs: try later" "$(scripts/loop.sh 0000 2>&1 </dev/null 8>&-)"
loop 9902 || true
expect "the usage limit stops the loop" "implement" "$(cat "$trial/state/9902/step")"
loop 9901
expect "a red gate is fixed, and the ticket merged" "done" "$(ticket_state 9901)"
expect "it says which tickets are ready" "$(printf 'pnpm loop %s; ' 9902 9903 9904 9905 9906 9907)/wave 99; " "$(told)"
expect "and says the review is silent" "yes" "$(grep -q 'stays silent' "$trial/output.log" && echo yes || echo no)"
loop 9902
expect "a ticket resumes on its branch after another one ran" "done" "$(ticket_state 9902)"

loop 9903
expect "a question blocks the ticket on the wave" "blocked" "$(ticket_state 9903)"
expect "it says how to answer" 'git switch wave/99; git commit -m "docs(decisions): answer for 9903" -- decisions/pending/9990-which.md; git switch -; pnpm loop 9903; ' "$(told)"
expect "an unanswered one is refused" "refused" "$(loop 9903 && echo ran || echo refused)"
files() { (git show "$wave:decisions/pending/9990-which.md" && echo "Take B") | add decisions/pending/9990-which.md; }
commit_on "$wave" "docs: the owner answers"
kill_at 9903 review
loop 9903
expect "once answered, it is merged, a kill included" "done" "$(ticket_state 9903)"

for step in implement gates review gates_again merge; do kill_at 9904 $step; done
loop 9904 || true
expect "a ticket killed at each step is merged" "done" "$(ticket_state 9904)"
box run true >/dev/null

loop 9905
expect "a gate still red after 3 fixes blocks the ticket" "blocked" "$(ticket_state 9905)"
unblock_9905='git switch wave/99; git commit -m "docs(backlog): unblock 9905" -- backlog/99-trial/9905-trial.md; git switch -; pnpm loop 9905; '
expect "it says how to unblock it" "$unblock_9905" "$(told)"
expect "and what to read before the wave is checked out" "9901.txt" "$(awk '/^Your turn/ { found = "" } /^    #   9901.txt$/ { found = $2 } END { print found }' "$trial/output.log")"

"$trial/loop.sh" 9906 </dev/null >>"$trial/output.log" 2>&1 8>&- &
until [[ $(cat "$trial/state/9906/step" 2>/dev/null) == review ]]; do sleep 0.2; done
# As a change of branch would: the ticket goes on with its copies
mv "$trial/scripts" "$trial/scripts-away"
files() { echo moved | add moved.txt; }
commit_on "$wave" "chore: the wave moves"
wait $! || true
mv "$trial/scripts-away" "$trial/scripts"
expect "a wave that moved is tested again, then merged" "done" "$(ticket_state 9906)"

loop 9907
expect "a review that reviewed nothing is asked again" "new new again" "$(calls 9907)"
expect "and then merged" "done" "$(ticket_state 9907)"
expect "with no ticket ready, it recalls the one that waits for the owner" "$unblock_9905" "$(told)"

# <ticket>: written on the wave alone, as one born of the owner's feedback is
new_ticket() { git show refs/heads/loop-trial:backlog/99-trial/9907-trial.md | sed "s/9907/$1/" | add "backlog/99-trial/$1-trial.md"; }
files() {
    git show "$wave:backlog/99-trial/9905-trial.md" | sed 's/^status: .*/status: done/' | add backlog/99-trial/9905-trial.md
    new_ticket 9909
}
commit_on "$wave" "docs(backlog): the owner settles 9905, and gives feedback"
loop 9909
expect "a ticket written on the wave is merged" "done" "$(ticket_state 9909)"
expect "with nothing left, it calls for the review of the wave" "/wave 99; " "$(told)"

files() { new_ticket 9908; }
commit_on "$wave" "docs(backlog): a last one"

expect "a wave with a planted git hook is refused" "refused" "$(loop 9908 && echo accepted || echo refused)"
expect "and does not move here" "todo" "$(ticket_state 9908)"

[[ -z $failed ]] || { echo "Read $trial/output.log" && exit 1; }
