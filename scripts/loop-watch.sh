# shellcheck shell=bash
# The live screen of the loop, `pnpm loop watch`: loaded by loop.sh, whose functions and settings it uses. It only reads: not
# even a lock is tried, as a loop that starts at that moment would be refused.
# What it shares with loop.sh is set or read there, out of sight of shellcheck:
# shellcheck disable=SC2034,SC2154

# Claude writes at least every minute and a half (measured on 27 sessions). The gates write nothing until they end
silence_session=300
silence_other=1800

now() { date +%s; }

# <file>: a lock that somebody holds
held() { [[ -f $1 ]] && grep -q ":$(stat -c %i "$1") " /proc/locks; }

# <seconds>
lasted() {
    if (($1 < 60)); then
        echo "$1 s"
    elif (($1 < 3600)); then
        echo "$(($1 / 60)) min"
    else
        printf '%d h %02d\n' $(($1 / 3600)) $(($1 % 3600 / 60))
    fi
}

# <event>: its detail, the last time it was noted since the last launch
noted() {
    [[ -f $events ]] || return 0
    awk -F'\t' -v event="$1" '$3 == "launch" { found = "" } $3 == event { found = $4 } END { print found }' "$events"
}

# <ticket>: "<when its last run began, 0 if it ended> <how long the last one that ended took>"
times() {
    [[ -f $events ]] || { echo "0 0" && return; }
    awk -F'\t' -v id="$1" '$2 != id { next }
        $3 == "run" { start = $1; next }
        $3 == "step" { next }
        { took = start ? $1 - start : 0; start = 0 }
        END { print start + 0, took + 0 }' "$events"
}

# <ticket>: the log its last session writes
session_log() { find "$logs/$1" -name '*.jsonl' -printf '%T@ %p\n' 2>/dev/null | sort -n | tail -n 1 | cut -d' ' -f2-; }

# Why nothing runs
ending() {
    local id event detail
    [[ -f $events ]] || { echo "nothing was launched since this screen exists" && return; }
    IFS=$'\t' read -r _ id event detail < <(grep -vP '\t-\tbase\t' "$events" | tail -n 1)
    case $event in
        end) echo "$detail" ;;
        stopped) echo "$id: $detail" ;;
        merged | blocked)
            # `all` notes its own end: without it, something cut it between two tickets
            if [[ -z $(noted launch) ]]; then echo "$id is $event"; else echo "cut after $id"; fi
            ;;
        *) echo "killed, or it ended without a reason: read its terminal" ;;
    esac
}

# <step> <log> <gates.log>: a session of Claude is at work, and not a command. The gates empty their log when they start, and
# a session writes after them if it has to fix them
in_session() { [[ $1 =~ ^(implement|review)$ || ($1 == gates* && $2 -nt $3) ]]; }

# <ticket>: the last thing that Claude, or a reviewer, started
last_action() {
    local log step
    log=$(session_log "$1") step=$(<"$logs/$1/step")
    if ! in_session "$step" "$log" "$logs/$1/gates.log"; then
        [[ $step != gates* ]] || echo "pnpm check, build, test"
        return 0
    fi
    [[ -n $log ]] || return 0
    tail -n 300 "$log" | jq -Rr --arg here "$PWD/" 'fromjson? | (
            select(.type == "assistant") | .message.content[]? | select(.type == "tool_use")
            | .name + ": " + (.input | .description // .file_path // .command // .skill // .pattern // "" | tostring)
        ), (select(.subtype? == "task_progress") | "\(.subagent_type // "subagent"): \(.description)")
        | gsub("cd [^ ;&]+ *(&&|;) *"; "") | gsub($here; "") | gsub("\\s+"; " ") | .[:200]' | tail -n 1
}

# <ticket> <step> <how long it has lasted>
steps() {
    local step line='' mark=✔
    [[ $2 != block ]] || { echo "▶ block: its question goes to the wave" && return; }
    for step in prepare implement gates review gates_again merge; do
        if [[ $step == "$2" ]]; then
            line+="▶ $step $3  " mark=·
        else
            line+="$mark $step  "
        fi
    done
    echo "$line"
}

# <share> <text>
bar() {
    local i full=$((($1 + 5) / 10)) cells=''
    for i in {1..10}; do if ((i <= full)); then cells+=█; else cells+=░; fi; done
    printf '%s %3d%%   %s' "$cells" "$1" "$2"
}

# The last figures that Claude gave, whatever the ticket
quotas() {
    local log figures week week_reset five five_reset cap base limit text=''
    while read -r _ log; do
        ! grep -q '"rate_limit_event"' "$log" || break
        log=''
    done < <(find "$logs"/[0-9]* -name '*.jsonl' -printf '%T@ %p\n' | sort -rn)
    [[ -n $log ]] || return 0
    figures=$(grep '"rate_limit_event"' "$log" | tail -n 1 | jq -Rr 'fromjson? | .rate_limit_info.unifiedWindows
        | [.seven_day, .five_hour] | map((.utilization * 100 | round), (.resetsAt | floor)) | join(" ")')
    # They come from the box: a text in `(( ))` could run a command here
    [[ $figures =~ ^[0-9]{1,3}\ [0-9]{1,11}\ [0-9]{1,3}\ [0-9]{1,11}$ ]] || return 0
    read -r week week_reset five five_reset <<<"$figures"
    cap=$(noted launch) base=$(noted base)
    if held "$all_lock" && [[ -n $cap ]]; then
        limit=$((${base:-0} + cap))
        ((limit > week_floor)) || limit=$week_floor
        text="the loop stops from $limit%"
        # Counted once the first ticket of the launch ends
        [[ -n $base ]] || text+=" at the earliest"
        text+=", "
    fi
    printf 'Week          %s\n' "$(since_reset "$week" "$week_reset" "$text")"
    printf '5 hours       %s\n' "$(since_reset "$five" "$five_reset" '')"
}

# <share> <reset> <text>
since_reset() {
    if (($2 > $(now))); then
        bar "$1" "$3resets $(LC_ALL=C date -d "@$2" +'%a %R')"
    else
        echo "reset since, no figure yet"
    fi
}

# Every ticket not done: "<id> <wave> <refusal> <title>", by tabs. It takes seconds: only when the backlog moves
scan() {
    local other
    for other in $(tickets); do
        look_at "$other"
        [[ $refusal == "done" ]] || printf '%s\t%s\t%s\t%s\n' "$other" "$wave" "${refusal:--}" "$title"
    done | plain
}

# <running ticket, or nothing>: the next 3, if each one is merged
forecast() (
    id='' taken=" $1 " target=''
    pool=$(cut -f1 <<<"$backlog")
    [[ -z $1 ]] || { look_at "$1" && target=$wave; }
    shown=0
    for _ in 1 2 3; do
        assumed=$taken
        next_ready "$target"
        [[ -n $id ]] || break
        look_at "$id"
        target=$wave taken+="$id " shown=$((shown + 1))
        printf '%s  %s\n' "$id" "$title"
    done
    left=$(awk -F'\t' -v wave="$target" -v now="$1" '$2 == wave && $1 != now && $3 != "for the owner"' <<<"$backlog" | wc -l)
    ((left <= shown)) || echo "… $((left - shown)) more in $target"
) 2>/dev/null

# <first column of the first line>: puts stdin beside it, or nothing if there is nothing
beside() {
    local line head=$1
    while IFS= read -r line; do
        printf '%-14s%s\n' "$head" "$line"
        head=''
    done
}

# The last 3, and how many before
done_before() {
    local rows id outcome took
    [[ -f $logs/usage.csv ]] || return 0
    rows=$(awk -F, -v now="$1" 'NR > 1 && $2 != now { print $2, $3 }' "$logs/usage.csv")
    [[ -n $rows ]] || return 0
    (($(wc -l <<<"$rows") <= 3)) || echo "… $(($(wc -l <<<"$rows") - 3)) before"
    while read -r id outcome; do
        read -r _ took <<<"$(times "$id")"
        look_at "$id"
        printf '%s  %-44.44s  %-8s %s\n' "$id" "$title" "$outcome" "$( ((took == 0)) || lasted "$took")"
    done < <(tail -n 3 <<<"$rows")
}

# <running ticket>: what never changes while it runs
about() {
    look_at "$1"
    printf '%s\nticket/%s → %s\n' "$title" "$(basename "$ticket" .md)" "$wave"
}

legend() {
    cat <<'TEXT'
● WORKING     a ticket runs, or the next one starts
◌ WAITING     your quota is past the limit set for the loop, or used up: it goes on alone at the time shown
▲ SILENT      nothing was written for 5 minutes, 30 when no session of Claude runs: look at the terminal of the loop
■ STOPPED     nothing runs, and why
merged        in the wave           blocked   waits for you
stopped       it resumes where it was, by `pnpm loop all` or `pnpm loop <NNNN>`
Next          a forecast: what `pnpm loop all` takes if every ticket is merged
TEXT
}

# <running ticket, or nothing>
compose() {
    local id=$1 step='' log seen=0 age limit state began since title branch file
    if [[ -n $id ]]; then
        step=$(<"$logs/$id/step")
        log=$(session_log "$id")
        # Resumed, its files are those of the run before, until the box is ready
        since=$(stat -c %Y "$logs/$id/step" "$running" | sort -n | tail -n 1)
        for file in "$running" "$logs/$id/step" "$logs/$id/gates.log" $log; do
            [[ ! -f $file ]] || (($(stat -c %Y "$file") <= seen)) || seen=$(stat -c %Y "$file")
        done
        age=$(($(now) - seen)) limit=$silence_other
        ! in_session "$step" "$log" "$logs/$id/gates.log" || limit=$silence_session
        state=$(waits_until "$id")
        if [[ -n $state ]]; then
            state="◌ WAITING   ${state#, }"
        elif ((age > limit)); then
            state="▲ SILENT    nothing for $(lasted $age)"
        else
            state="● WORKING   last sign of life $(lasted $age) ago"
        fi
    elif held "$all_lock" && [[ -f $paused ]]; then
        state="◌ WAITING   waits for the 5 hours until $(date -d "@$(<"$paused")" +%R)"
    elif held "$all_lock" || held "$logs/lock"; then
        state="● WORKING   between two steps or two tickets"
    else
        state="■ STOPPED   $(ending)"
    fi

    printf 'MuseFlow loop %s   %s\n%s\n' "$(date +%R)" "$state" "$rule"
    # In place of the rest: both are too high for a small terminal
    [[ -z $help ]] || { legend && printf '%s\n? back   q quit (the loop goes on)\n' "$rule" && return; }
    [[ -z $before_it ]] || printf '%s\n\n' "$(beside Done <<<"$before_it")"
    if [[ -n $id ]]; then
        { read -r title && read -r branch; } <<<"$about_it"
        read -r began _ <<<"$(times "$id")"
        printf '▶ %-12s%s%s\n' "$id" "$title" "$( ((began == 0)) || echo "   $(lasted $(($(now) - began)))")"
        printf '%14s%s\n' '' "$branch" '' "$(steps "$id" "$step" "$(lasted $(($(now) - since)))")"
        printf '%14snow: %s\n\n' '' "$(last_action "$id")"
    fi
    printf '%s\n\n' "$(beside Next <<<"${next_ones:-nothing is ready}")"
    quotas
    printf '%s\n' "$(beside 'Waits for you' <<<"${for_you:-nothing}")"
    echo "$rule"
    echo "? legend   q quit (the loop goes on)"
}

# What takes time, read again when a ticket begins or a wave moves
refresh() {
    before_it=$(done_before "$1" | plain)
    about_it=$([[ -z $1 ]] || about "$1" | plain)
    backlog=$(scan)
    next_ones=$(forecast "$1" | plain)
    for_you=$(awk -F'\t' '$3 ~ /^(waits for your answer|blocked: )/ { print $1 "  " $4 ": " $3 }' <<<"$backlog")
}

# Cut to the width, then coloured: a colour has no width
paint() {
    local line width
    width=$(tput cols)
    printf '\033[H'
    while IFS= read -r line; do
        line=${line::width}
        line=${line/● WORKING/$'\033[1;32m● WORKING\033[0m'}
        line=${line/◌ WAITING/$'\033[1;33m◌ WAITING\033[0m'}
        line=${line/▲ SILENT/$'\033[1;31m▲ SILENT\033[0m'}
        line=${line/■ STOPPED/$'\033[1;31m■ STOPPED\033[0m'}
        printf '%s\033[K\n' "$line"
    done < <(head -n "$(($(tput lines) - 1))")
    printf '\033[J'
}

watch_loop() {
    local rule help='' key seen='' current moment screen code
    local before_it='' about_it='' backlog='' next_ones='' for_you=''
    rule=$(printf '─%.0s' {1..78})
    if [[ -t 0 && -t 1 ]]; then
        # Another screen, as `less` does: what was in the terminal comes back
        trap 'tput cnorm; tput rmcup' EXIT
        trap 'exit 0' INT TERM HUP
        tput smcup && tput civis
        echo "Reading the backlog…"
    fi
    while true; do
        current=''
        ! held "$logs/lock" || current=$(cat "$running" 2>/dev/null) || true
        [[ -s $logs/$current/step ]] || current=''
        moment="$current $(git for-each-ref --format='%(objectname)' "$main" refs/heads/wave) $(stat -c %Y "$logs/usage.csv" 2>/dev/null || true)"
        [[ $moment == "$seen" ]] || { refresh "$current" && seen=$moment; }
        # A file may go between two reads: the next round draws it right
        screen=$(compose "$current" 2>/dev/null | plain) || true
        [[ -t 0 && -t 1 ]] || { echo "$screen" && return; }
        paint <<<"$screen"
        key='' code=0
        read -rsn1 -t 5 key || code=$?
        # Past 128, nothing was typed; 1, the terminal is gone
        [[ $code != 1 ]] || return 0
        case $key in
            '?') [[ -n $help ]] && help='' || help=yes ;;
            q) return 0 ;;
        esac
    done
}
