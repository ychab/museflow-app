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
for lock in .logs/loop/lock .logs/loop/all.lock; do
    [[ ! -f $lock ]] || flock --nonblock "$lock" true || { echo "A ticket runs: try later" >&2 && exit 1; }
done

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

loop() { "$trial/scripts/loop.sh" "$@" </dev/null >>"$trial/output.log" 2>&1 8>&-; }

# The commands the last run ended with, for the owner: without their comments
told() {
    awk '/^Your turn/ { found = 1; text = ""; next }
        found && /^    / { sub(/ *#.*/, ""); sub(/^ +/, ""); if ($0 != "") text = text $0 "; " }
        END { print text }' "$trial/output.log"
}

# <ticket> <step>: kills the loop there, without warning
kill_at() {
    "$trial/scripts/loop.sh" "$1" </dev/null >>"$trial/output.log" 2>&1 8>&- &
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
# No notification: the owner would take its tickets for real ones that wait for him.
# It sees no wave but its own: `all` would take the real tickets that are ready
cp scripts/loop-box.sh scripts/loop-prompt.md scripts/loop-watch.sh scripts/loop-tree.sh scripts/loop-stats.sh "$trial/scripts/"
trap clean EXIT
sed -e 's#^main=.*#main=refs/heads/loop-trial#' -e "s#^logs=.*#logs=$trial/state#" \
    -e 's#command -v notify-send#false#' \
    -e "s#--exclude=refs/heads/wave/99 'refs/heads/wave/\*'#refs/heads/wave/99#" \
    -e "s#^trial_lock=.*#trial_lock=$trial/no-lock#" \
    -e 's#\(}"\|timeout 2m\) claude -p#\1 /home/agent/fake/claude -p#' scripts/loop.sh >"$trial/scripts/loop.sh"
chmod +x "$trial/scripts/loop.sh"
# Not one real session, were a line above changed in the loop
[[ $(grep -o '[^ ]*claude -p' "$trial/scripts/loop.sh" | sort -u) == /home/agent/fake/claude\ -p ]] ||
    { echo "The fake Claude is not in place" >&2 && exit 1; }

files() {
    git ls-files backlog | git update-index --force-remove --stdin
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
# The probe of the quota: one figure, when a case asks for it
if [[ $* == *--safe-mode* ]]; then
    [[ -e ~/fake/probe ]] || exit 0
    read -r share week reset <~/fake/probe && rm ~/fake/probe
    echo '{"type":"rate_limit_event","rate_limit_info":{"unifiedWindows":{"five_hour":{"utilization":'"$share"',"resetsAt":'"$reset"'},"seven_day":{"utilization":'"$week"',"resetsAt":1000}}}}'
    exit
fi
prompt=$2 flag=$3 uuid=$4
id=$(git branch --show-current) && id=${id#ticket/} && id=${id::4}
file=backlog/99-trial/$id-trial.md
transcript=~/.claude/projects/fake/$uuid.jsonl
[[ $flag == --resume || ! -e $transcript ]] || exit 1
mkdir -p ~/.claude/projects/fake
echo "$flag" >>~/fake/calls-$id
call=$(wc -l <~/fake/calls-$id)
[[ -e ~/fake/at-$id ]] || date +%s >~/fake/at-$id
echo '{"message":{"id":"m'"$call"'","usage":{"output_tokens":200000}}}' >>"$transcript"
answer() {
    # The share of the week, and the week
    local week=(0.11 1000) five='' reset
    case $id in
        9911) week=(0.70 1000) ;;
        9912) week=(0.79 1000) ;;
        9913) week=(0.80 1000) ;;
        9929)
            # One window for the whole ticket, which ends just above the floor, less than 10 points after its start
            [[ -e ~/fake/reset ]] || echo $(($(date +%s) + 120)) >~/fake/reset
            reset=$(<~/fake/reset)
            five=',"five_hour":{"utilization":'$([[ $call == 1 ]] && echo 0.65 || echo 0.71)',"resetsAt":'$reset'}'
            ;;
        9921) week=(0.06 '"0 a[$(touch${IFS}.logs/loop-trial/evil)]"') ;;
    esac
    [[ $id == 9914 ]] ||
        echo '{"type":"rate_limit_event","rate_limit_info":{"unifiedWindows":{"seven_day":{"utilization":'"${week[0]}"',"resetsAt":'"${week[1]}"'}'"$five"'}}}'
    echo '{"type":"result","is_error":'"$1"',"result":"'"$2"'"}' && exit
}
status() { sed -i "0,/^status: .*/s//status: $1/" "$file"; }
save() { git add -A && git commit -q -m "feat: $id, call $call"; }
echo "${CLAUDE_CODE_RETRY_WATCHDOG:-none} ${CLAUDE_CODE_RETRY_WATCHDOG_MAX_USAGE_LIMIT_WAIT_MS:-none}" >~/fake/patience-$id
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
    9911:1) echo '{"type":"system","subtype":"api_retry","usage_limit":{"resets_at":'$(($(date +%s) + 3600))'}}' && sleep 8 ;;
    9916:1 | 9922:1) status blocked && save && answer false ok ;;
    9919:1) answer true "You have hit your weekly limit" ;;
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
# The state that the live screen shows, drawn once as it has no terminal
watched() { "$trial/scripts/loop.sh" watch </dev/null 2>&1 8>&- | sed -n '1s/^MuseFlow loop [0-9:]* *//p'; }
calls() { box run cat "/home/agent/fake/calls-$1" 2>/dev/null | tr '\n' ' ' | sed 's/--session-id/new/g; s/--resume/again/g; s/ $//'; }

# The loop as it is, not the copy. No such ticket: nothing runs, were it accepted
expect "a ticket is refused during a trial" "A trial of the loop runs: try later" "$(scripts/loop.sh 0000 2>&1 </dev/null 8>&-)"
expect "without a command, it says them" "pnpm loop <command>" "$("$trial/scripts/loop.sh" 8>&- | head -n 1)"
expect "an unknown one fails" "refused" "$(loop status && echo ran || echo refused)"
# As between the lock of a new ticket and its first step
expect "the tree draws a running ticket that has no step yet" "yes" "$(
    echo 9901 >"$trial/state/running"
    exec 9>"$trial/state/lock" && flock 9
    grep -q '^▶  9901 .*starting' <<<"$("$trial/scripts/loop.sh" tree 8>&- 9>&-)" && echo yes || echo no
)"
rm "$trial/state/running"
loop 9902 || true
expect "the tree marks a stopped ticket" "yes" "$(grep -q '^■  9902 .*stopped at implement' <<<"$("$trial/scripts/loop.sh" tree 8>&-)" && echo yes || echo no)"
expect "the usage limit stops the loop" "implement" "$(cat "$trial/state/9902/step")"
expect "the live screen says why it stopped" "yes" "$([[ $(watched) == "■ STOPPED   9902: Claude stopped: You have hit your session limit"* ]] && echo yes || echo no)"
loop 9901
expect "a red gate is fixed, and the ticket merged" "done" "$(ticket_state 9901)"
expect "it says which tickets are ready" "$(printf 'pnpm loop %s; ' 9902 9903 9904 9905 9906 9907 all)/wave 99; " "$(told)"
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
expect "it asks for Claude to read before the wave is checked out" "yes" "$(awk '/^Your turn/ { found = "no" } /type in Claude: \/wave 99 read/ { found = "yes" } END { print found }' "$trial/output.log")"

"$trial/scripts/loop.sh" 9906 </dev/null >>"$trial/output.log" 2>&1 8>&- &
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

# One after the other
all() { echo "-- all" >>"$trial/output.log" && loop all "$@"; }
# The tickets that the last `all` took
order() { awk '/^-- all$/ { text = "" } /^== [0-9]+ ==$/ { text = text $2 " " } END { print text }' "$trial/output.log"; }
patience() { box run cat "/home/agent/fake/patience-$1" 2>/dev/null; }
new_tickets() {
    files() { local id && for id in $new; do new_ticket "$id"; done; }
    local new="$*"
    commit_on "$wave" "docs(backlog): $new"
}
unblock_9916=${unblock_9905//9905/9916}

# systemd-inhibit adds a line of its own
expect "\`all\` is refused during a trial" "A trial of the loop runs: try later" "$(scripts/loop.sh all 2>&1 </dev/null 8>&- | head -n 1)"
expect "the real loop does not see the tickets of the trial" "0" "$(scripts/loop.sh tree 8>&- | grep -c ' 99[0-9][0-9] ')"
expect "anything else than a limit is refused" "refused" "$(loop all 5 && echo ran || echo refused)"
for limit in '' 0 101 ten; do
    expect "a limit of '$limit' is refused" "refused" "$(loop all --window-hourly $limit && echo ran || echo refused)"
done
new_tickets 9911 9912 9913 9914
all &
said=''
for _ in {1..300}; do
    said=$(watched)
    [[ $said != "◌ WAITING   waits for your usage limit"* ]] || break
    sleep 0.2
done
expect "the live screen says that a session waits for the limit" "yes" "$([[ $said == "◌ WAITING   waits for your usage limit"* ]] && echo yes || echo no)"
expect "the tree marks the running ticket" "yes" "$(grep -qE '^▶ .*9911 ' <<<"$("$trial/scripts/loop.sh" tree 8>&-)" && echo yes || echo no)"
expect "a second \`all\` is refused" "\`pnpm loop all\` already runs" "$("$trial/scripts/loop.sh" all 2>&1 </dev/null 8>&- | head -n 1)"
wait $! || true
expect "tickets run one after the other, up to the limit of the week" "9911 9912 9913 " "$(order)"
expect "they are merged" "done done done" "$(ticket_state 9911) $(ticket_state 9912) $(ticket_state 9913)"
expect "the next one is left, and said" "todo pnpm loop 9914; pnpm loop all; /wave 99; " "$(ticket_state 9914) $(told)"
expect "their sessions wait for the limit" "1 19800000" "$(patience 9911)"
expect "that of a ticket run alone does not" "none none" "$(patience 9909)"

new_tickets 9915 9917
kill_at 9917 implement
all
expect "a ticket that began goes first, and no figure of the quota stops them" "9917 9914 " "$(order)"

new_tickets 9916 9918
all
expect "a blocked ticket stops no other" "9915 9916 9918 " "$(order)"
expect "the blocked one is recalled at the end" "blocked $unblock_9916" "$(ticket_state 9916) $(told)"

new_tickets 9919 9920
expect "a ticket that stops stops them all" "stopped" "$(all && echo ended || echo stopped)"
expect "it says how to go on" "9919 pnpm loop all; " "$(order)$(told)"
all
expect "and they go on" "9919 9920 " "$(order)"

files() {
    # Its question was answered before: what stops it now is a dead end
    new_ticket 9922
    git show :backlog/99-trial/9922-trial.md | sed 's/^decisions: .*/decisions: ["9990"]/' | add backlog/99-trial/9922-trial.md
    new_ticket 9921
    new_ticket 9923
}
commit_on "$wave" "docs(backlog): 9921 9922 9923"
all
expect "the live screen says that the run ended" "■ STOPPED   no other ticket is ready" "$(watched)"
expect "a dead end is not taken again, though its question is answered" "9921 9922 9923 blocked" "$(order)$(ticket_state 9922)"
expect "a figure that is a command is not run here" "no" "$([[ -e $trial/evil ]] && echo yes || echo no)"

new_tickets 9924 9925 9926
kill_at 9925 gates_again
loop 9924 &
until [[ $(cat "$trial/state/9924/step" 2>/dev/null) == implement ]]; do sleep 0.2; done
# 9924 has begun too: it is the one that `all` waits for. 9922 comes back, as this is another launch
all
wait $! || true
expect "one merged meanwhile, or resumed after its last session, stops nothing" "9924 9925 9922 9926 done" "$(order)$(ticket_state 9926)"

new_tickets 9929 9930
all &
said=''
for _ in {1..1200}; do
    said=$(watched)
    [[ $said != *"waits for the 5 hours until "* ]] || break
    sleep 0.2
done
expect "the live screen says that \`all\` waits for the 5 hours" "yes" "$([[ $said == *"waits for the 5 hours"* ]] && echo yes || echo no)"
wait $! || true
started=$(box run cat /home/agent/fake/at-9930) reset=$(box run cat /home/agent/fake/reset)
# From the box: digits only, as a text in `(( ))` could run a command here
waited=no
[[ ! "$started $reset" =~ ^[0-9]{1,11}\ [0-9]{1,11}$ ]] || ((started < reset)) || waited=yes
expect "at 70% of the 5 hours or more, the next ticket waits for the reset" "yes done" "$waited $(ticket_state 9930)"

# <5 hours> <week>: what the next launch reads before its first ticket, both resetting in 2 minutes
quota_at() {
    reset=$(($(date +%s) + 120))
    box run bash -c "echo $1 $2 $reset >~/fake/probe" >/dev/null
}
# <ticket>: says whether it began, before or after the reset
began() {
    local at
    at=$(box run cat "/home/agent/fake/at-$1" 2>/dev/null || true)
    [[ $at =~ ^[0-9]{1,11}$ ]] || { echo "never" && return; }
    ((at < reset)) && echo "before the reset" || echo "after the reset"
}
new_tickets 9932
quota_at 0.74 0.11
all
expect "a launch past the limit of the 5 hours waits before its first ticket" "after the reset" "$(began 9932)"
new_tickets 9933
quota_at 0.74 0.11
all --window-hourly=90
expect "\`--window-hourly\` raises it" "before the reset" "$(began 9933)"
new_tickets 9934
quota_at 0.10 0.90
all
expect "a launch past the limit of the week stops before any ticket" "never" "$(began 9934)"
quota_at 1 0.90
all --window-hourly 100 --window-weekly 100
expect "at 100% of the 5 hours, even the highest limit waits" "after the reset" "$(began 9934)"

files() { new_ticket 9908; }
commit_on "$wave" "docs(backlog): a last one"

expect "a wave with a planted git hook is refused" "refused" "$(loop 9908 && echo accepted || echo refused)"
expect "and does not move here" "todo" "$(ticket_state 9908)"

# The logs of the cases above, one cut in the middle of a line and one gone
printf '{"type":"assistant","timestamp":"2027-01-01T10:00:00.000Z"}\n{"type":"res' >"$trial/state/9901/review.jsonl"
rm -f "$trial/state/9902/implement.jsonl"
# A resumed session: its cost is cumulative, and counted once
result() { echo '{"type":"result","session_id":"one","modelUsage":{"claude-sonnet":{"costUSD":'"$1"'}}}'; }
{ echo && result 1 && echo && result 2; } >"$trial/state/9903/implement.jsonl"
rm -f "$trial/state/9903/review.jsonl"
shown=$("$trial/scripts/loop.sh" stats 2>&1 8>&-) || shown="failed: $shown"
# Its time by step, its work and its cost: a row in each table
expect "the stats show a ticket whose log is cut, and one whose log is gone" "3 3" \
    "$(grep -c '^9901 ' <<<"$shown") $(grep -c '^9902 ' <<<"$shown")"
expect "the cost of a resumed session is counted once, its other log gone" "2.00" \
    "$(awk '/^Cost/ { cost = 1 } cost && $1 == "9903" { print $NF }' <<<"$shown")"
expect "the stats of a ticket without a table of findings say so" "unknown: no table to read" \
    "$("$trial/scripts/loop.sh" stats 9901 2>&1 8>&- | tail -n 1)"

[[ -z $failed ]] || { echo "Read $trial/output.log" && exit 1; }
