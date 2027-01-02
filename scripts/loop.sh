#!/usr/bin/env bash
# The loop: takes a ticket from `todo` to merged into its wave, alone (ADR 0009, 0022, 0024, 0026, 0029). It runs on the host; the
# sessions of Claude, the gates and git all run in the box (ADR 0021).
#
#   pnpm loop             these commands (--help, help)
#   pnpm loop tree        what is left, each ticket under what it waits for (loop-tree.sh)
#   pnpm loop <NNNN>      run this ticket, or resume it where it stopped
#   pnpm loop all [--window-hourly <n>] [--window-weekly <n>]
#                         run the ready tickets of a wave one after the other. No ticket begins once the 5 hours are at 70% (it
#                         waits for their reset), nor once the week is at 80% (it stops). Each flag replaces its limit, 1 to 100
#   pnpm loop watch       live: does it run, on what, what comes next (loop-watch.sh)
#   pnpm loop usage       what the tickets used
#   pnpm loop stats [<NNNN>]
#                         where their time and their cost went (loop-stats.sh)
set -euo pipefail
# Copied at launch: the branch of the owner may change under the run, or while it waits for its turn
from=$(dirname "$(realpath "$0")")
cd "$(git rev-parse --show-toplevel)"

# In full: git would prefer a tag of the same name, and the box can make one
main=refs/heads/main
model=sonnet
remote=sandbox-museflow-loop
logs=.logs/loop
# Held by the trial of the loop, which resets the box: no ticket meanwhile
trial_lock=.logs/loop-trial.lock
# Written while a ticket runs: found at the start, the last run was killed
running=$logs/running
# Held by `all` from its first ticket to its last: the lock of the loop is free between two of them
all_lock=$logs/all.lock
# Set by `all` for its tickets: the file where they leave the figures of the quota
quota_file=${LOOP_QUOTA:-}
# After as many failed corrections, the Dead End Protocol
max_fixes=3
# No ticket of `pnpm loop all` begins at these shares of the quota or above, one `--window-*` each to replace them (ADR 0029).
# The week: the loop stops, as its reset may be days away
week_limit=80
# The 5 hours: it waits for their reset. One ticket may take 36 points
hourly_limit=70
# Written while `all` waits for the 5 hours: the time they reset
paused=$logs/paused
# What `pnpm loop watch` can't read elsewhere, one line each: time, ticket or -, event, detail
events=$logs/events.tsv

mkdir -p "$logs"

# --- The backlog, read from the wave, or from main as long as the wave brings nothing more ---

value() { awk -v key="$1:" '/^---$/ && ++fence == 2 { exit } $1 == key { sub(/^[^:]*: */, ""); print; exit }' <<<"$2" | tr -d '"' | plain; }

ids() { grep -oE '[0-9]{4}' <<<"$1" || true; }

# <ticket, or -> <event> [<detail>]. A screen that misses a line must not stop the loop, nor its cleanup
note() {
    local detail=${3:-}
    printf '%s\t%s\t%s\t%s\n' "$(date +%s)" "$1" "$2" "${detail//[$'\t\n']/ }" >>"$events" || true
}

# <ref> <folder> <id>: the path of a ticket or of a decision
path_of() {
    local paths
    paths=$(git ls-tree -r --name-only "$1" "$2")
    grep -m1 -E "/$3-[a-z0-9-]+\.md$" <<<"$paths" || true
}

ref_of() {
    if git rev-parse --verify --quiet "refs/heads/$1" >/dev/null && ! git merge-base --is-ancestor "refs/heads/$1" "$main"; then
        echo "refs/heads/$1"
    else
        echo "$main"
    fi
}

# But the one of the trial of the loop, which a kill may have left here: its fictional tickets would be paid for
waves() { git for-each-ref --format='%(refname)' --exclude=refs/heads/wave/99 'refs/heads/wave/*'; }

answered() {
    local path text answer
    path=$(path_of "$1" decisions "$2")
    [[ -n $path ]] || return 1
    text=$(git show "$1:$path")
    # What the owner wrote: neither the comment of the template nor blank lines
    answer=$(awk '/^## Answer/ { found = 1; next } found && !/^<!--.*-->$/' <<<"$text")
    [[ $answer =~ [^[:space:]] ]]
}

# Sets `ticket` (its path), `title`, `wave`, `ref`, `recorded` (its status there), then `refusal`: why it can't start, or nothing
look_at() {
    local text epic other path
    refusal='' title='' recorded='' ref=$main
    ticket=$(path_of "$main" backlog "$1")
    if [[ -z $ticket ]]; then
        # Written during a wave, main does not know it yet
        for ref in $(waves); do
            ticket=$(path_of "$ref" backlog "$1")
            [[ -z $ticket ]] || break
        done
    fi
    [[ -n $ticket ]] || { refusal="no such ticket" && return; }

    epic=$(git show "$ref:$(dirname "$ticket")/EPIC.md")
    title=$(value title "$(git show "$ref:$ticket")")
    wave=wave/$(value wave "$epic")
    [[ $wave =~ ^wave/[0-9]+$ ]] || { refusal="its epic has no wave" && return; }
    ref=$(ref_of "$wave")
    [[ -n $(path_of "$ref" backlog "$1") ]] || { refusal="not in $wave yet: merge ${main##*/} into it" && return; }
    text=$(git show "$ref:$ticket")
    epic=$(git show "$ref:$(dirname "$ticket")/EPIC.md")
    title=$(value title "$text")
    recorded=$(value status "$text")

    [[ $recorded != "done" ]] || { refusal="done" && return; }
    [[ $(value owner_only "$text") != true ]] || { refusal="for the owner" && return; }
    [[ $(value status "$epic") =~ ^(accepted|running)$ ]] || { refusal="its epic is not accepted" && return; }
    for other in $(ids "$(value depends_on "$text")"); do
        # The forecast of `watch` takes the ones before it for done
        [[ $assumed != *" $other "* ]] || continue
        path=$(path_of "$ref" backlog "$other")
        [[ -n $path && $(value status "$(git show "$ref:$path")") == "done" ]] || { refusal="waits for $other" && return; }
    done
    case $recorded in
        todo) ;;
        blocked)
            local decisions
            decisions=$(ids "$(value decisions "$text")")
            [[ -n $decisions ]] || { refusal="blocked: read it, then set it to todo" && return; }
            for other in $decisions; do
                answered "$ref" "$other" || { refusal="waits for your answer to decision $other" && return; }
            done
            ;;
        *) refusal="$recorded, outside of the loop" ;;
    esac
}

tickets() {
    local refs ref
    refs=$(waves)
    for ref in $main $refs; do git ls-tree -r --name-only "$ref" backlog; done | sed -nE 's#.*/([0-9]{4})-.*#\1#p' | sort -u
}

list() {
    local id
    for id in $(tickets); do
        look_at "$id"
        [[ $refusal == "done" ]] || printf '%s  %-48s %s\n' "$id" "$title" "${refusal:-READY}"
    done
}

# <ticket>: what the owner types to unblock it. The titles and the paths come from the box: only in comments, or quoted
to_unblock() {
    local other path message files=()
    look_at "$1"
    printf '    # %s, blocked: %s\n' "$1" "$title"
    # What the box wrote may run here once checked out (ADR 0025)
    printf '    # before you switch, type in Claude: /wave %s read\n' "${wave#wave/}"
    printf '    git switch %s\n' "$wave"
    for other in $(ids "$(value decisions "$(git show "$ref:$ticket")")"); do
        answered "$ref" "$other" || files+=("$(path_of "$ref" decisions "$other")")
    done
    if ((${#files[@]})); then
        printf '    # write your answer under "## Answer" in:\n'
        message="docs(decisions): answer for $1"
    else
        printf '    # read what stopped it, settle it, then set the status to "todo" in:\n'
        files=("$ticket")
        message="docs(backlog): unblock $1"
    fi
    printf '    #   %s\n' "${files[@]}"
    # Named: a change of his that has nothing to do with it stays out of the wave
    printf '    git commit -m "%s" --' "$message"
    printf ' %q' "${files[@]}"
    printf '\n    git switch -\n    pnpm loop %s\n' "$1"
}

# What the box wrote may run on the machine of the owner once checked out: Claude reads it first (ADR 0025)
say_unread() { printf 'Before you check out %s yourself, type in Claude: /wave %s read\n' "$wave" "${wave#wave/}"; }

# <wave>: what he types once a ticket of it is merged: he should not have to remember it
after_merge() {
    local other wanted=$1 ready='' waiting=()
    for other in $(git ls-tree -r --name-only "$(ref_of "$1")" backlog | sed -nE 's#.*/([0-9]{4})-.*#\1#p' | sort -u); do
        look_at "$other"
        [[ $wave == "$wanted" ]] || continue
        case $refusal in
            '') ready+="    # $title"$'\n'"    pnpm loop $other"$'\n' ;;
            "waits for your answer"* | "blocked: "*) waiting+=("$other") ;;
        esac
    done
    if [[ -n $ready ]]; then
        printf 'Your turn, the tickets of %s that are ready:\n%s' "$wanted" "$ready"
        printf '    # or all of them, one after the other:\n    pnpm loop all\n'
        printf '    # once the wave is complete, in Claude:\n    /wave %s\n' "${wanted#wave/}"
    fi
    if ((${#waiting[@]})); then
        [[ -n $ready ]] || printf 'Your turn, tickets of %s wait for you:\n' "$wanted"
        for other in "${waiting[@]}"; do to_unblock "$other"; done
    elif [[ -z $ready ]]; then
        printf 'Your turn, no other ticket is ready: /wave %s in Claude, to review it\n    /wave %s\n' "${wanted#wave/}" "${wanted#wave/}"
    fi
    [[ -z $ready && ${#waiting[@]} == 0 ]] || printf '    # to test what is done already, in Claude: /qa %s\n' "${wanted#wave/}"
}

# --- The box ---

# Descriptors 7 and 9 are the locks: a program that outlives this script must not keep them
box() { IN_LOOP=1 "$copies/loop-box.sh" "$@" 7>&- 9>&-; }

# Docker's sign-in, needed to start, sometimes fails for a few seconds
wake_box() {
    for _ in 1 2 3; do
        box run true && return
        sleep 10
    done
    stop "The box does not start: try \`pnpm box run true\`"
}

# `finish` stops it: not under a session of the owner. It takes 30 seconds to stop once its last command ended
wait_for_box() {
    for _ in {1..30}; do
        sbx ls --json | jq -e --arg box "${remote#sandbox-}" 'any(.. | objects | select(.name? == $box); .status == "running")' >/dev/null || return 0
        sleep 2
    done
    echo "Somebody uses the box: leave it, or \`pnpm box down\`" >&2 && exit 1
}

# <argument>…: runs in the box the script given on stdin. Read whole first: a command in it could swallow the rest
in_box() { box run bash -euo pipefail -c "$(cat)" in_box "$@" </dev/null 2> >(plain >&2 9>&-); }

# --- What the owner sees ---

# What comes from the box is not trusted: it could hide an order to the terminal
plain() { tr -d '\000-\010\013-\037\177' | LC_ALL=C sed 's/\xc2[\x80-\x9f]//g'; }

notify() {
    printf '\n%s\n' "$1"
    # Under `all`, which says itself how it ends: only what waits for the owner
    [[ -z $quota_file || $outcome == blocked ]] || return 0
    ! command -v notify-send >/dev/null || notify-send --app-name="MuseFlow loop" "$2" || true
}

stop() {
    told=yes reason=$1
    notify "$1" "${id:-The loop} stopped"
    exit 1
}

# <file>: the figures of the quota that Claude gave then, if it gave any: "week 43% / 5 hours 12%"
quota() {
    [[ -f $state/$1.json ]] || { echo unknown && return; }
    jq -r '[
        ("seven_day", "five_hour") as $window
        | [.. | objects | .[$window]? | objects | .utilization? | numbers][0] // empty
        | {seven_day: "week", five_hour: "5 hours"}[$window] + " \(. * 100 | round)%"
    ] | if . == [] then "unknown" else join(" / ") end' "$state/$1.json"
}

# Weighted tokens, as the backend counts them: cache read x0.1, cache write x1.25, output x5. Read from the transcripts, which
# hold what a killed session used too. "<millions, the session> <millions, its subagents>"
usage() {
    in_box "$@" <<'BOX'
weigh() {
    # A message is written once per block: its last usage is the one that counts
    cat "$@" /dev/null | jq -Rn '[inputs | fromjson? | .message? | objects | select(.id and .usage)] | INDEX(.id)
        | [.[].usage | (.input_tokens // 0) + 0.1 * (.cache_read_input_tokens // 0)
            + 1.25 * (.cache_creation_input_tokens // 0) + 5 * (.output_tokens // 0)]
        | (add // 0) / 1e4 | round / 100'
}
shopt -s nullglob
sessions=() subagents=()
for session; do
    sessions+=(~/.claude/projects/*/"$session.jsonl")
    subagents+=(~/.claude/projects/*/"$session"/subagents/*.jsonl)
done
echo "$(weigh "${sessions[@]}") $(weigh "${subagents[@]}")"
BOX
}

report_usage() {
    local sessions used own subagents others
    [[ -s $state/sessions ]] || return 0
    mapfile -t sessions <"$state/sessions"
    used=$(usage "${sessions[@]}") || return 0
    read -r own subagents <<<"$(plain <<<"$used")"
    # One line per ticket: the figures are those of all its sessions
    touch "$logs/usage.csv"
    others=$(grep -vE "^(date|[^,]*,$id)," "$logs/usage.csv" || true)
    {
        echo "date,ticket,outcome,sessions_m,subagents_m,quota_before,quota_after"
        [[ -z $others ]] || echo "$others"
        echo "$(date +%F),$id,$outcome,$own,$subagents,$(quota quota-before),$(quota quota)"
    } >"$logs/usage.csv"
    echo "Used: $own M weighted tokens, and $subagents M by the reviewers. Your quota: $(quota quota-before) at the start, $(quota quota) now"
}

# --- The sessions ---

# <name> <instruction>: starts the session, or resumes it if it has already started
session() {
    local uuid log=$state/$1.jsonl flag=--session-id from result limit patience=(timeout 3h)
    # Alone at night, it waits for the 5 hours to reset, which stops a single ticket. Not for the week: past 5 h 30, the
    # request fails at once. The same for the reviewers, whose model may have a limit of its own. 9 hours: one wait, and its work
    [[ -z $quota_file ]] || patience=(env CLAUDE_CODE_RETRY_WATCHDOG=1
        CLAUDE_CODE_RETRY_WATCHDOG_MAX_USAGE_LIMIT_WAIT_MS=19800000
        CLAUDE_CODE_RETRY_WATCHDOG_MAX_SUBAGENT_MODEL_LIMIT_WAIT_MS=19800000 timeout 9h)
    [[ -s $state/$1.session ]] || uuidgen | tee -a "$state/sessions" >"$state/$1.session"
    uuid=$(<"$state/$1.session")
    # Noted before the start: a kill in between leaves a number without a conversation
    # shellcheck disable=SC2016 # expanded in the box
    if in_box "$uuid" <<<'compgen -G "$HOME/.claude/projects/*/$1.jsonl" >/dev/null'; then flag=--resume; fi

    echo "$(date +%R)  $step: session $1 ($([[ $flag == --resume ]] && echo resumed || echo new))"
    # A new line first: a kill may have cut the last one
    echo >>"$log"
    from=$(wc -l <"$log")
    # Its tests last longer than the 2 minutes a command gets by default. Past the timeout, it hangs
    box run env BASH_DEFAULT_TIMEOUT_MS=600000 "${patience[@]}" claude -p "$2" "$flag" "$uuid" --model "$model" \
        --append-system-prompt "$(<"$copies/loop-prompt.md")" --dangerously-skip-permissions \
        --output-format stream-json --verbose </dev/null >>"$log" 2>"$log.err" || true

    # The first figure of the ticket, a killed session included, then the last one
    # The mark of a session, whether it gives a figure or not
    [[ -z $quota_file ]] || echo '{}' >>"$quota_file"
    limit=$(jq -Rc 'fromjson? | select(.type? == "rate_limit_event")' "$log")
    if [[ -n $limit ]]; then
        [[ -f $state/quota-before.json ]] || head -n 1 <<<"$limit" >"$state/quota-before.json"
        tail -n 1 <<<"$limit" >"$state/quota.json"
    fi
    # Those of this launch alone: the log also holds the ones before
    [[ -z $quota_file ]] || tail -n "+$((from + 1))" "$log" | jq -Rc 'fromjson? | select(.type? == "rate_limit_event")' >>"$quota_file"
    result=$(jq -Rc 'fromjson? | select(.type? == "result")' < <(tail -n "+$((from + 1))" "$log") | tail -n 1)
    [[ -n $result ]] || stop "The session ended without an answer (see $log.err). Resume: pnpm loop $id"
    if [[ $(jq -r .is_error <<<"$result") == true ]]; then
        # The limit of the subscription is said here, with the time it ends
        stop "Claude stopped: $(jq -r '.result // .subtype' <<<"$result" | plain | head -c 400)"$'\n'"Then: pnpm loop $id"
    fi
}

ticket_status() {
    local text
    # shellcheck disable=SC2016 # expanded in the box
    text=$(in_box "$branch" "$ticket" <<<'git show "$1:$2"')
    value status "$text"
}

# --- The steps: each one can be run again after a kill ---

prepare() {
    in_box "$branch" "origin/$wave" "$ticket" "$id" <<'BOX' || stop "The box could not prepare $branch: see above"
git fetch --quiet --prune origin
[[ -z $(git status --porcelain) ]] || { echo "Uncommitted work in the box, on $(git branch --show-current)" >&2 && exit 1; }
if git rev-parse --verify --quiet "refs/heads/$1" >/dev/null; then
    git switch --quiet "$1"
    git merge --quiet --no-edit "$2" || { git merge --abort && exit 1; }
else
    git switch --quiet --no-track -c "$1" "$2"
fi
pnpm install --frozen-lockfile >/dev/null
# A `blocked` from the round before would pass for the outcome of this one
sed -i '0,/^status: .*/s//status: in_progress/' "$3"
git diff --quiet || output=$(git commit --quiet -m "docs(backlog): start $4" -m "Ticket: $4" -- "$3" 2>&1) ||
    { echo "$output" >&2 && exit 1; }
BOX
    next=implement
}

# Another ticket may have run since this one stopped
back_on_branch() {
    in_box "$branch" <<'BOX' || stop "The box could not go back to $branch: see above"
[[ $(git branch --show-current) != "$1" ]] || exit 0
[[ -z $(git status --porcelain) ]] || { echo "Uncommitted work in the box, on $(git branch --show-current)" >&2 && exit 1; }
git switch --quiet "$1"
pnpm install --frozen-lockfile >/dev/null
BOX
}

implement() {
    session implement "Do the ticket $ticket, on the branch $branch, already checked out. Its base is origin/$wave.
If work is already there, carry on from it."
    after_session implement gates
}

# <session>: `review`, `blocked`, or what is missing. The ticket is already at `review` when the reviews start: they are
# proved by what they write in it
outcome_of() {
    local reached
    reached=$(ticket_status)
    if [[ $1 == review && $reached == review ]]; then
        # shellcheck disable=SC2016 # expanded in the box
        in_box "$(<"$state/review-from")" "$branch" "$ticket" \
            <<<'! git diff --quiet "$1" "$2" -- "$3" && text=$(git show "$2:$3") && grep "^## Review" <<<"$text" >/dev/null' ||
            reached="\`review\`, but nothing new is under \`## Review\`"
    fi
    echo "$reached"
}

# <session> <step>: where to go once it has ended. One that ended too early is asked once to finish
after_session() {
    local reached
    reached=$(outcome_of "$1")
    if [[ $reached != review && $reached != blocked ]]; then
        session "$1" "This is not finished. The status of $ticket, committed on $branch, must be \`review\` or \`blocked\`; it is: $reached. Finish what you were asked, and commit."
        reached=$(outcome_of "$1")
    fi
    case $reached in
        review) next=$2 ;;
        blocked) next=block ;;
        *) stop "The session ended twice without finishing: read $state/$1.jsonl. Then: pnpm loop $id" ;;
    esac
}

# The last line it writes is the commit that passed
run_gates() {
    in_box "$branch" <<'BOX'
[[ $(git branch --show-current) == "$1" ]] || { echo "FAIL: $1 is not checked out" && exit 1; }
[[ -z $(git status --porcelain) ]] || { echo "FAIL: not committed" && git status --short && exit 1; }
sha=$(git rev-parse HEAD)
log=$(mktemp)
for gate in "install --frozen-lockfile" check build test; do
    # shellcheck disable=SC2086 # a command and its option
    pnpm $gate >"$log" 2>&1 || { echo "FAIL: pnpm $gate, the end of its output:" && tail -n 60 "$log" && exit 1; }
done
[[ -z $(git status --porcelain) ]] || { echo "FAIL: the gates changed files" && git status --short && exit 1; }
echo "$sha"
BOX
}

# <session that fixes> <next step>
pass_gates() {
    local fixes output=$state/gates.log
    while true; do
        echo "$(date +%R)  $step: check, build, test"
        if run_gates >"$output"; then
            tail -n 1 "$output" >"$state/validated"
            [[ $(<"$state/validated") =~ ^[0-9a-f]{40}$ ]] || stop "The gates gave no commit: read $output"
            rm -f "${state:?}/fixes"
            next=$2
            return
        fi
        # Not a red gate: the box itself
        grep -q '^FAIL: ' "$output" || stop "The gates did not run: read $output, then: pnpm loop $id"
        echo "       $(sed -n 's/^FAIL: /red: /p' "$output" | plain | cut -d, -f1)"

        touch "$state/fixes"
        fixes=$(wc -l <"$state/fixes")
        if ((fixes >= max_fixes)); then
            session "$1" "The gates are still red after $max_fixes fixes. Stop there, under the Dead End Protocol of AGENTS.md: write the section, set the status to \`blocked\`, commit.

$(<"$output")"
            [[ $(ticket_status) == blocked ]] || stop "Still red after $max_fixes fixes: read $output"
            next=block
            return
        fi
        session "$1" "The gates of the loop are red. Fix the cause, commit, and leave the status as it is.

$(<"$output")"
        # Counted once it ended: a session that was killed is not a failed fix
        echo fix >>"$state/fixes"
        [[ $(ticket_status) != blocked ]] || { next=block && return; }
    done
}

gates() { pass_gates implement review; }

review() {
    # shellcheck disable=SC2016 # expanded in the box
    [[ -s $state/review-from ]] || in_box "$branch" <<<'git rev-parse "$1"' >"$state/review-from"
    echo "       the review stays silent until it ends, ten minutes or more for a long one"
    session review "The ticket $ticket is done and its gates are green, on the branch $branch, already checked out. Run the \`review\` skill with the
base origin/$wave, up to its step 4. There is no pull request: write what its step 5 asks for in the ticket, under \`## Review\`, with the
rejected findings and why, even if nobody had to review. Commit, and leave the status at \`review\`, unless a finding needs a decision of the owner."
    after_session review gates_again
}

gates_again() { pass_gates review merge; }

# What was tested is what is merged: it starts from the validated commit, and tests again if the wave moved meanwhile
merge() {
    local answer
    answer=$(in_box "$branch" "$wave" "$(<"$state/validated")" "$ticket" "$id" <<'BOX'
{
    git fetch --quiet --prune origin
    if ! git merge-base --is-ancestor "origin/$2" "$3"; then
        # From where the branch is: the owner may have solved a conflict there
        git switch --quiet "$1" || git switch --quiet -c "$1" "$3"
        git merge --quiet --no-edit "origin/$2" || { git merge --abort && exit 1; }
        moved=yes
    else
        git switch --quiet -C "$1" "$3"
        sed -i '0,/^status: .*/s//status: done/' "$4"
        # The commit hook runs `pnpm check`: its output only matters when it is red
        output=$(git commit --quiet -m "docs(backlog): close $5" -m "Ticket: $5" -- "$4" 2>&1) || { echo "$output" && exit 1; }
        git switch --quiet --no-track -C "$2" "origin/$2"
        git merge --quiet --no-ff -m "Merge $1 into $2" "$1"
        git branch --quiet -d "$1"
    fi
} >&2
echo "${moved:-merged}"
BOX
    ) || stop "The merge into $wave failed: see above"
    if [[ $answer != merged ]]; then
        echo "       $wave moved meanwhile: tested again with it"
        next=gates_again
        return
    fi
    publish
    outcome=merged
}

# The question goes to the wave with the statuses, for the owner and the other tickets. The code stays on its branch
block() {
    in_box "$branch" "$wave" "$id" <<'BOX' || stop "The box could not write in $wave what blocks the ticket: see above"
git fetch --quiet --prune origin
git switch --quiet "$1"
if [[ -n $(git status --porcelain) ]]; then
    git add -A
    git commit --quiet --no-verify -m "wip: $3, as it stopped"
fi
git merge --quiet --no-edit "origin/$2" || { git merge --abort && exit 1; }
git switch --quiet --no-track -C "$2" "origin/$2"
git restore --source="$1" --staged --worktree backlog decisions
git diff --cached --quiet || output=$(git commit --quiet -m "docs(backlog): block $3" -m "Ticket: $3" 2>&1) ||
    { echo "$output" >&2 && exit 1; }
git switch --quiet "$1"
# So that the answer, written on the wave, comes back without a conflict
git merge --quiet --no-edit "$2"
BOX
    publish
    outcome=blocked
}

# Moves the wave here. Nothing is checked out: what comes from the box is not run
publish() {
    local fetched=refs/remotes/$remote/$wave extra
    before=$(git rev-parse "refs/heads/$wave")
    box fetch >/dev/null 2>&1 || stop "\`pnpm box fetch\` failed. Then: pnpm loop $id"
    if [[ $step == block ]]; then
        # The owner will check it out to answer: a git hook, for one, would then run here
        extra=$(git diff --name-only "$before" "$fetched" -- . ':!backlog' ':!decisions')
        # The wave did not move: `/wave` would read it as it was
        [[ -z $extra ]] || stop "Refused: the box changed more than the tickets and the decisions of $wave:"$'\n'"$extra"$'\n'"Check nothing out. Ask Claude: \"read git diff ${before::9} $remote/$wave as /wave reads, write nothing in .logs, and check nothing out\""
    fi
    git fetch --quiet --no-tags . "$fetched:refs/heads/$wave" ||
        stop "$wave can't move here: is it checked out, or did it change? Then: pnpm loop $id"
    # At once: resumed, this step would be done twice
    forget_steps
}

# --- The commands ---

finish() {
    local code=$?
    trap - EXIT
    [[ $code == 0 || $code == 130 || -n $told ]] || notify "The loop failed at $step (exit code $code). Then: pnpm loop $id" "$id stopped"
    if [[ $outcome == stopped ]]; then
        [[ $code != 130 ]] || reason=interrupted
        note "$id" stopped "${reason:-failed at $step, exit code $code}"
    else
        note "$id" "$outcome"
    fi
    report_usage || true
    # The last thing on the screen
    [[ -z $your_turn || -n $quota_file ]] || printf '\n%s\n' "$your_turn"
    # With everything a command left behind in it
    box down >/dev/null 2>&1 || true
    rm -f "${running:?}"
    rm -rf "${copies:?}"
    exit "$code"
}

forget_steps() { rm -f "${state:?}/step" "${state:?}/validated" "${state:?}/fixes" "${state:?}/review-from" "${state:?}"/*.session; }

refuse() {
    note "$id" stopped "$1"
    echo "$1" >&2
    exit 1
}

run() {
    local next
    [[ $id =~ ^[0-9]{4}$ ]] || { echo "A ticket is 4 digits: pnpm loop 0042" >&2 && exit 1; }
    state=$logs/$id
    # A folder per launch: a waiting one must not write over the copies of the running one
    copies=$(mktemp -d "$logs/run.XXXXXX")
    trap 'rm -rf "${copies:?}"' EXIT
    cp "$from/loop-box.sh" "$from/loop-prompt.md" "$copies/"
    exec 9>"$logs/lock"
    flock --nonblock 9 || { echo "Another ticket runs: this one waits for its turn" && flock 9; }
    [[ ! -f $trial_lock ]] || flock --nonblock "$trial_lock" true ||
        { echo "A trial of the loop runs: try later" >&2 && exit 1; }

    # Under `all`, the launch is its own
    ! flock --nonblock "$all_lock" true || note - launch

    # A command of the box outlives its caller: an agent may still be at work in there
    if [[ -f $running ]]; then
        echo "The last run was killed: the box is restarted"
        box down >/dev/null
        rm -f "${running:?}"
    else
        wait_for_box
    fi

    look_at "$id"
    # Merged, whatever a kill left here
    [[ $recorded != "done" ]] || forget_steps
    if [[ -n $refusal ]]; then
        refuse "$id can't run: $refusal"
    fi
    [[ $(git branch --show-current) != "$wave" ]] ||
        refuse "$wave is checked out here, and must move: \`git switch ${main##*/}\`"
    branch=ticket/$(basename "$ticket" .md)
    [[ $ref == "refs/heads/$wave" ]] || git branch --quiet --force --no-track "$wave" "$main"

    mkdir -p "$state"
    echo "$id" >"$running"
    note "$id" run
    trap finish EXIT
    trap 'exit 130' INT TERM HUP
    wake_box
    # Left by a git that was killed, it would refuse every other one. Nothing else runs in there
    box run rm -f .git/index.lock
    # It stops with its last command: kept awake between two steps. `finish` ends it
    box run sleep infinity </dev/null >/dev/null 2>&1 9>&- &

    step=$(cat "$state/step" 2>/dev/null || echo prepare)
    [[ $step == prepare ]] || echo "Resumed at: $step"
    [[ ! $step =~ ^(implement|gates|review|gates_again)$ ]] || back_on_branch
    while [[ -n $step ]]; do
        # Before it runs: a kill makes it run again
        echo "$step" >"$state/step"
        note "$id" step "$step"
        next=''
        "$step"
        step=$next
    done

    if [[ $outcome == merged ]]; then
        your_turn=$(after_merge "$wave" | plain)
        notify "$id is merged into $wave" "$id merged. ${your_turn%%$'\n'*}"
        say_unread
    else
        notify "$id is blocked: the reason is in $ticket, on $wave" "$id is blocked, and waits for you"
        your_turn=$(printf 'Your turn:\n' && to_unblock "$id" | plain)
    fi
}

# <wave, or nothing>: sets `id`, the next ready ticket, or nothing. One that began goes first: what it left uncommitted in
# the box would refuse any other. Each one once per launch: a dead end whose decisions are answered would come back for ever
next_ready() {
    local other found=''
    for other in ${pool:-$(tickets)}; do
        look_at "$other"
        [[ -z $refusal && $wave == "${1:-$wave}" && $taken != *" $other "* ]] || continue
        if [[ -s $logs/$other/step ]]; then found=$other && break; fi
        found=${found:-$other}
    done
    id=$found
}

# <window>: "<reset> <share>" of the last figure left for it, or nothing
shares() {
    local figures
    figures=$(jq -rs --arg window "$1" '[.. | objects | .[$window]? | objects | select(.utilization | numbers)]
        | if . == [] then empty else last | [(.resetsAt | numbers | floor) // 0, (.utilization * 100 | round)] | join(" ") end' "$LOOP_QUOTA")
    # They come from the box: a text in `(( ))` could run a command here
    [[ ! $figures =~ ^[0-9]{1,11}\ [0-9]{1,11}$ ]] || echo "$figures"
}

# Sets `why`, the reason to stop at the limit of the week, or empties it. Reads what was left in $LOOP_QUOTA
over_week() {
    local figures now
    why=''
    # Resumed at its merge, say: it spent nothing
    [[ -s $LOOP_QUOTA ]] || return 0
    figures=$(shares seven_day)
    # Rather than go on without knowing what it spends
    [[ -n $figures ]] || { why="Claude gave no figure of the week" && return; }
    read -r _ now <<<"$figures"
    ((now < week_limit)) || why="the week is at $now%, its limit is $week_limit% (--window-weekly)"
}

# Sets `until`, the time to wait for before the next ticket, or 0. No figure stops nothing: at the real limit, the session
# itself waits
over_window() {
    local figures now_window now
    until=0
    [[ -s $LOOP_QUOTA ]] || return 0
    figures=$(shares five_hour)
    [[ -n $figures ]] || return 0
    read -r now_window now <<<"$figures"
    ((now >= hourly_limit)) || return 0
    until=$now_window
    # A time from the box: never longer than the 5 hours it names
    if ((until == 0 || until > $(date +%s) + 19800)); then
        echo "The 5 hours are at $now%, with no reset time to wait for: the next ticket begins"
        until=0
    fi
}

# When no ticket left them, before the first one or after one that was refused, nothing else tells the shares of the quota,
# which every session of the owner takes from: the smallest call there is gets them
probe() {
    local figures now
    # It says why before it exits, which the live screen would not know
    (wake_box) || { note - end "the box does not start" && exit 1; }
    box run timeout 2m claude -p ok --model haiku --safe-mode --tools "" --system-prompt "Answer ok." \
        --no-session-persistence --output-format stream-json --verbose </dev/null 2>/dev/null |
        jq -Rc 'fromjson? | select(.type? == "rate_limit_event")' >"$LOOP_QUOTA" || true
    figures=$(shares five_hour)
    if [[ -n $figures ]]; then
        read -r _ now <<<"$figures"
        printf 'The 5 hours are at %s%%: no ticket begins from %s%%\n' "$now" "$hourly_limit"
    else
        echo "Claude gave no figure of the 5 hours: the next ticket begins without it"
    fi
    over_window
    # Without a figure, the ticket begins too: it brings one
    if [[ -n $(shares seven_day) ]]; then
        over_week
    else
        echo "Claude gave no figure of the week: the next ticket begins without it"
    fi
}

# Fails if there is nothing to wait for
wait_for_window() {
    local left=$((until - $(date +%s)))
    ((left > 0)) || return 1
    printf '\nThe 5 hours are at %s%% or more: the next ticket waits until %s (--window-hourly raises the limit)\n' "$hourly_limit" "$(date -d "@$until" +'%F %R')"
    echo "Meanwhile, you can test what is done. In Claude: /qa ${target#wave/}"
    echo "$until" >"$paused"
    # Without the lock: a killed loop must not leave it held. Ctrl+C ends it, a `kill` of the script alone waits for its end
    sleep "$((left + 5))" 7>&-
    rm -f "${paused:?}"
}

# Each ticket is a `pnpm loop <NNNN>` of its own, with its locks, its box and its cleanup
all() {
    local asked=() target='' taken=' ' why='' code=0 until=0
    while (($#)); do
        # `--flag=n` too
        [[ $1 != --*=* ]] || set -- "${1%%=*}" "${1#*=}" "${@:2}"
        [[ $1 =~ ^--window-(hourly|weekly)$ && ${2:-} =~ ^([1-9][0-9]?|100)$ ]] ||
            { echo "A limit is a share of the quota, 1 to 100: pnpm loop all --window-hourly 90 --window-weekly 100" >&2 && exit 1; }
        case $1 in
            --window-hourly) hourly_limit=$2 ;;
            --window-weekly) week_limit=$2 ;;
        esac
        asked+=("$1" "$2")
        shift 2
    done
    # The lid is left to the owner: closed, the laptop sleeps
    [[ -n ${LOOP_AWAKE:-} ]] ||
        LOOP_AWAKE=yes exec systemd-inhibit --what=sleep:idle --who="MuseFlow loop" --why="It runs tickets" "$from/loop.sh" all "${asked[@]}"
    exec 7>"$all_lock"
    flock --nonblock 7 || { echo "\`pnpm loop all\` already runs" >&2 && exit 1; }
    [[ ! -f $trial_lock ]] || flock --nonblock "$trial_lock" true ||
        { echo "A trial of the loop runs: try later" >&2 && exit 1; }
    copies=$(mktemp -d "$logs/run.XXXXXX")
    trap 'rm -rf "${copies:?}"; rm -f "${paused:?}"' EXIT
    # Bash waits for the ticket, which cleans up, then runs this
    trap 'exit 130' INT TERM HUP
    cp "$from"/loop{.sh,-box.sh,-prompt.md} "$copies/"
    export LOOP_QUOTA=$copies/quota.jsonl
    note - launch "$hourly_limit $week_limit"

    while [[ -z $why ]]; do
        next_ready "$target"
        [[ -n $id ]] || break
        if [[ -z $target ]]; then
            look_at "$id"
            target=$wave
            probe
            [[ -z $why ]] || break
        fi
        # Hours may have passed: the ticket is chosen again
        ! wait_for_window || continue
        taken+="$id "
        printf '\n== %s ==\n' "$id"
        : >"$LOOP_QUOTA"
        "$copies/loop.sh" "$id" 7>&- || code=$?
        if ((code)); then
            look_at "$id"
            # Merged by a `pnpm loop <NNNN>` that this one waited for
            [[ $recorded == "done" && $code != 130 ]] || break
            code=0
        fi
        # Refused, or resumed at its merge: it left no figure, and hours may have passed
        [[ -s $LOOP_QUOTA ]] || probe
        over_window
        over_week
    done
    [[ -n $target ]] || { echo "No ticket is ready:" && list && note - end "no ticket is ready" && return; }

    wave=$target
    echo
    # No wave yet if its first ticket was refused
    ! git rev-parse --verify --quiet "refs/heads/$wave" >/dev/null || say_unread
    if ((code)); then
        [[ $code == 130 ]] || notify "The loop stops at $id" "The loop stops at $id, and waits for you"
        printf '\nYour turn, once %s is settled, as said above. It resumes first:\n    pnpm loop all%s\n' "$id" "${asked[*]:+ ${asked[*]}}"
        exit "$code"
    fi
    note - end "${why:-no other ticket is ready}"
    your_turn=$(after_merge "$target" | plain)
    notify "The loop ends: ${why:-no other ticket is ready}" "The loop ends. ${your_turn%%$'\n'*}"
    printf '\n%s\n' "$your_turn"
}

# <ticket>: until when its session waits for the limit, if it does. Claude says so before each wait
waits_until() {
    local log until
    log=$(find "$logs/$1" -name '*.jsonl' -printf '%T@ %p\n' | sort -n | tail -n 1 | cut -d' ' -f2-)
    [[ -n $log ]] || return 0
    until=$(tail -n 5 "$log" | jq -Rr 'fromjson? | select(.subtype? == "api_retry") | .usage_limit?.resets_at? | numbers | floor' | tail -n 1)
    [[ $until =~ ^[0-9]{1,11}$ ]] || return 0
    ((until <= $(date +%s))) || echo ", waits for your usage limit until $(date -d "@$until" +'%F %R')"
}

usage_report() {
    [[ -f $logs/usage.csv ]] || { echo "No ticket has ended yet" && return; }
    column -s, -t "$logs/usage.csv"
}

help() {
    cat <<'TEXT'
pnpm loop <command>

  See     tree          what is left, and in which order
          watch         what happens, live
          usage         what it cost
          stats         where the time and the money went (one ticket and its findings: stats <NNNN>)

  Run     <NNNN>        one ticket, or resume it                 spends your quota
          all           the ready tickets, one after the other   spends your quota
              --window-hourly <n>   no ticket begins once the 5 hours are at <n>% (70): it waits
              --window-weekly <n>   no ticket begins once the week is at <n>% (80): it stops
TEXT
}

# Read by the steps and by `finish`, which runs once `run` has ended
id='' step='' before='' outcome=stopped told='' copies='' your_turn='' reason=''
# Set by the forecast of `watch` alone: not by what the shell of the owner exports
assumed='' pool=''
case ${1:-} in
    '' | help | --help | -h) help ;;
    tree)
        # shellcheck source=scripts/loop-watch.sh
        source "$from/loop-watch.sh"
        # shellcheck source=scripts/loop-tree.sh
        source "$from/loop-tree.sh"
        tree
        ;;
    all) all "${@:2}" ;;
    usage) usage_report ;;
    stats)
        # shellcheck source=scripts/loop-stats.sh
        source "$from/loop-stats.sh"
        stats "${2:-}"
        ;;
    watch)
        # shellcheck source=scripts/loop-watch.sh
        source "$from/loop-watch.sh"
        watch_loop
        ;;
    # `run` says what a ticket looks like
    [0-9]*) id=$1 && run ;;
    *) help >&2 && exit 1 ;;
esac
