# shellcheck shell=bash
# `pnpm loop stats`: where the time and the money of the tickets went, from .logs/loop/. Loaded by loop.sh, whose functions it
# uses. It only reads. The logs come from the box: everything is computed in jq, nothing of them reaches the arithmetic of bash.
# What it shares with loop.sh is set or read there, out of sight of shellcheck:
# shellcheck disable=SC2154

# <log>…: one JSON of facts for the sessions of a ticket
session_facts() {
    local log
    # An empty line after each file: two sessions never pass for one launch. A missing file is a session that did not run
    for log in "$@"; do
        [[ ! -f $log ]] || { cat -- "$log" && echo; }
    done | jq -cRn '
        def union: sort | reduce .[] as [$a, $b] ([];
            if length > 0 and $a <= .[-1][1] then .[-1][1] = ([.[-1][1], $b] | max) else . + [[$a, $b]] end);
        def length_of: map(.[1] - .[0]) | add // 0;
        def outside($waits): union as $all
            | ($all | length_of) - ([$all[] as [$a, $b] | $waits[] | [([$a, .[0]] | max), ([$b, .[1]] | min)] | select(.[1] > .[0])] | length_of);
        def at: [(.timestamp? // .written_at?) | strings | sub("\\.[0-9]+Z$"; "Z") | fromdate?][0];
        def command: gsub("<<-? *[\"\u0027]?(?<d>[A-Za-z_]+)[\"\u0027]?[\\s\\S]*?\\n\\k<d>"; "");
        # Where a command begins: a text that names one is not a run
        def runs($what): test("(^|[;&|\\n(]) *((do|then) +)?(timeout \\S+ +)?(env )?([A-Z_]+=\\S* +)*pnpm (run )?" + $what);
        def kind:
            if runs("test($|[ \\n>|;&)])") then "full"
            elif runs("(test:|exec (vitest|playwright))") then "targeted"
            else null end;
        # What the output shows: a pipe to `tail` hides the exit code, and may hide all the rest
        def verdict:
            gsub("\u001b\\[[0-9;]*m"; "")
            | [ (select(test("(Tests|Test Files) +[0-9]+ failed")) | "unit"),
                (select(test("(^|\\n)([0-9]+[:-])? *[0-9]+ failed *(\\r?\\n|$)")) | "e2e"),
                # A `grep` may drop the error and keep the table: a total under 100
                (select(test("ERROR: Coverage for|All files +\\|( +100 +\\|)* +[0-9]{1,2}(\\.[0-9]+)? +\\|")) | "coverage") ]
            | if length > 0 then .
              # Coverage runs once the tests passed, and prints its errors after its table: the end of the table alone is a pass
              else null end;
        def failed: test("(^|\\n)test( exit)?[=: ]+[1-9]");
        def green: test("All files +\\||-{10,}\\|-{5,}\\|") or test("(^|\\n)test( exit)?[=: ]+0(\\n|$)");
        def model: if type != "string" then "other" elif test("opus") then "opus" elif test("sonnet") then "sonnet" else "other" end;

        # A launch: what follows the empty line that loop.sh writes before each one
        def close:
            if .seen | not then . else
                (if .first != null then .spans += [[.first, .last]] else . end)
                | (if .waiting != null then .waits += [[.waiting, .last]] else . end)
                # A run that a kill cut has no result: it counts, up to the last line
                | reduce (.calls[]) as $call (.; .[$call.kind] += [[$call.from, .last]]
                    | if $call.kind == "full" then .red.unknown += 1 else . end)
                | if .result == null then .cut = true else
                    # Cumulative over the session, its resumes included: the last one replaces the others
                    .sessions[.result.session_id | tostring] = (.result.modelUsage? // {} | objects) end
            end
            | .seen = false | .first = null | .last = null | .waiting = null | .result = null | .calls = {} | .agents = {};

        reduce inputs as $line (
            {spans: [], waits: [], full: [], targeted: [], reviewers: [], red: {unit: 0, e2e: 0, coverage: 0, unknown: 0},
             sessions: {}, cut: false, logs: 0, seen: false, first: null, last: null, waiting: null, result: null, calls: {}, agents: {}};
            if $line == "" then close else
                ([$line | fromjson? | objects][0]) as $l
                | if $l == null then . else
                    .logs = 1 | .seen = true
                    | ($l | at) as $t
                    | (if $t != null then .first //= $t | .last = $t else . end)
                    # Since the last line of work: the retries go on until the limit resets
                    | if $l.subtype == "api_retry" and $l.usage_limit != null and $t != null then .waiting //= $t
                      elif ($l.type == "assistant" or $l.type == "user") and .waiting != null and $t != null then
                        .waits += [[.waiting, $t]] | .waiting = null
                      else . end
                    | if $l.type == "result" then .result = $l
                      elif $l.subtype == "task_started" and $t != null and ($l.subagent_type | tostring | endswith("-reviewer")) then
                        .agents[$l.task_id | tostring] = $t
                      elif $l.subtype == "task_notification" and $t != null then
                        ($l.task_id | tostring) as $id
                        | if .agents[$id] then .reviewers += [[.agents[$id], $t]] | del(.agents[$id]) else . end
                      # A reviewer that runs a test is counted as a reviewer
                      elif $l.parent_tool_use_id != null then .
                      elif $l.type == "assistant" and $t != null then
                        reduce ($l.message.content[]? | objects | select(.type == "tool_use" and .name == "Bash")) as $use (.;
                            ($use.input.command | tostring | command | kind) as $kind
                            | if $kind then .calls[$use.id | tostring] = {kind: $kind, from: $t} else . end)
                      elif $l.type == "user" and $t != null then
                        reduce ($l.message.content[]? | objects | select(.type == "tool_result")) as $done (.;
                            ($done.tool_use_id | tostring) as $id | .calls[$id] as $call
                            | if $call == null then . else
                                del(.calls[$id]) | .[$call.kind] += [[$call.from, $t]]
                                | if $call.kind != "full" then . else
                                    ($done.content | if type == "array" then map(.text? // "") | join("\n") else tostring end) as $out
                                    | ($out | verdict) as $broke
                                    | if $broke then reduce $broke[] as $k (.; .red[$k] += 1)
                                      elif ($out | green and (failed | not)) then . else .red.unknown += 1 end
                                  end
                              end)
                      else . end
                  end
            end)
        | close
        | (.waits | union) as $waits
        | (reduce (.sessions[] | to_entries[]) as $m ({}; .[$m.key | model] += ($m.value.costUSD? | numbers // 0))) as $cost
        | {logs, cut, cost: $cost, red, waits: $waits,
           wait: ($waits | length_of),
           full_runs: (.full | length), full: (.full | outside($waits)),
           targeted_runs: (.targeted | length), targeted: (.targeted | outside($waits)),
           reviewers: (.reviewers | outside($waits)),
           rest: ((.spans | outside($waits)) - (.full + .targeted + .reviewers | outside($waits)))}'
}

# <ticket>: one JSON for each time it was in a step. `to` is null when a kill cut it
step_times() {
    [[ -f $events ]] || return 0
    awk -F'\t' -v id="$1" '
        function out(to) { if (name != "") printf "{\"step\":\"%s\",\"from\":%d,\"to\":%s}\n", name, from, to; name = "" }
        $2 != id { next }
        $1 !~ /^[0-9]+$/ { next }
        $3 == "step" { out($1 + 0); if ($4 ~ /^[a-z_]+$/) { name = $4; from = $1 }; next }
        $3 == "run" { out("null"); next }
        $3 == "merged" || $3 == "blocked" || $3 == "stopped" { out($1 + 0) }
        END { out("null") }' "$events"
}

# <ticket>: "reviewer blocker warning info" from the tables under `## Review`, `?` for a cell it can't read
findings() {
    look_at "$1"
    [[ -n $ticket ]] || return 0
    git show "$ref:$ticket" | awk -F'|' '
        function trim(text) { gsub(/^[ \t]+|[ \t]+$/, "", text); return text }
        /^## / { review = ($0 ~ /^## Review/); column = 0; next }
        !review { next }
        !/^\|/ { column = 0; next }
        !column { if (trim($2) == "Reviewer") for (i = 3; i < NF; i++) if (trim($i) ~ /^Findings/) column = i; next }
        /^\|[-| :]+$/ { next }
        {
            cell = tolower(trim($column)); split("", n)
            if (cell == "none") n[1] = n[2] = n[3] = 0
            else if (cell ~ /^[0-9]+ *[\/,] *[0-9]+ *[\/,] *[0-9]+$/) split(cell, n, / *[\/,] */)
            else if (cell ~ /^[0-9]+ (blockers?|warnings?|info)(, [0-9]+ (blockers?|warnings?|info))*$/) {
                n[1] = n[2] = n[3] = 0
                count = split(cell, part, /, /)
                for (i = 1; i <= count; i++) {
                    split(part[i], word, " ")
                    n[word[2] ~ /^blocker/ ? 1 : word[2] ~ /^warning/ ? 2 : 3] = word[1]
                }
            } else n[1] = n[2] = n[3] = "?"
            printf "%-44s %7s %8s %5s\n", trim($2), n[1], n[2], n[3]
        }' | plain
}

# Reads one JSON per ticket
tables() {
    jq -rs '
        def lasted: if . == null then "?" elif . < 60 then "\(floor) s" elif . < 3600 then "\(. / 60 | floor) min"
            else (. / 60 | floor) as $m | "\($m / 60 | floor) h \($m % 60 | if . < 10 then "0\(.)" else . end)" end;
        def money: if . == null then "?" else (. * 100 | round) as $c
            | "\($c / 100 | floor).\($c % 100 | if . < 10 then "0\(.)" else . end)" end;
        def median: map(select(. != null)) | sort
            | if length == 0 then null else (.[(length - 1) / 2 | floor] + .[length / 2 | floor]) / 2 end;
        def left($n): . + " " * ([$n - length, 0] | max);
        def right($n): " " * ([$n - length, 1] | max) + .;
        def row($widths): . as $cells | [range(length)] | map(. as $i | $cells[$i] | if $i == 0 then left($widths[0]) else right($widths[$i]) end) | add;

        ["prepare", "implement", "gates", "review", "gates_again", "merge", "block"] as $names
        | map(. as $t
            | (.steps | map(select(.to != null)
                | . as $s | .took = $s.to - $s.from
                    - ([$t.waits[]? | [([$s.from, .[0]] | max), ([$s.to, .[1]] | min)] | .[1] - .[0] | select(. > 0)] | add // 0))) as $ended
            | .cut_steps = (.steps | map(select(.to == null) | .step))
            | .took = ($names | map(. as $n | [$ended[] | select(.step == $n) | .took] | if length == 0 then null else add end))
            | .total = (.took | map(select(. != null)) | if length == 0 then null else add end)
            | .untouched = (if (.steps | length) > 0 then "-" else "?" end)
            # A total that a kill cut is only a floor: not one for the median
            | .whole = (if (.cut_steps | length) == 0 then .total else null end)) as $tickets
        | ($tickets | map(select(.logs == 1))) as $logged
        | ($tickets | length > 1) as $several

        | [8, 11, 10, 9, 8, 8, 8, 8, 9, 9] as $w
        | "Time by step (waits for the quota left out, ≥ when a kill cut a step)",
          (["ticket", "prepare", "implement", "gates", "review", "again", "merge", "block", "total", "wait"] | row($w)),
          ($tickets[] | . as $t
            | [.id] + [range($names | length) as $i
                | ($t.cut_steps | index($names[$i]) != null) as $cut
                | $t.took[$i] | if . == null then (if $cut then "≥ ?" else $t.untouched end) else (if $cut then "≥ " else "" end) + lasted end]
              + [(if ($t.cut_steps | length) > 0 then "≥ " else "" end) + ($t.total | lasted),
                 (if $t.logs != 1 then "?" elif $t.wait == 0 then "-" else $t.wait | lasted end)]
            | row($w)),
          (select($several) | ["median"] + [range($names | length) as $i | [$tickets[].took[$i]] | median | if . == null then "-" else lasted end]
              + [([$tickets[].whole] | median | lasted), ([$logged[].wait] | median | if . == 0 then "-" else lasted end)] | row($w)),

          "", "Inside the sessions (full tests: the whole command that ran them)",
          ([8, 18, 18, 11, 9, 13, 5, 5, 3] as $w
            | def count($runs; $time): if $runs == null then "?" else "\($runs | . * 10 | round / 10) × \($time | lasted)" end;
              (["ticket", "full tests", "targeted", "reviewers", "rest", "red: unit", "e2e", "cov", "?"] | row($w)),
              ($tickets[] | if .logs == 1 then
                    [.id, count(.full_runs; .full), count(.targeted_runs; .targeted), (.reviewers | lasted), (.rest | lasted),
                     (.red | (.unit, .e2e, .coverage, .unknown) | tostring)]
                else [.id, "?", "?", "?", "?", "?", "?", "?", "?"] end | row($w)),
              (select($several and ($logged | length) > 0) | $logged |
                  ["median", count(map(.full_runs) | median; map(.full) | median),
                   count(map(.targeted_runs) | median; map(.targeted) | median),
                   (map(.reviewers) | median | lasted), (map(.rest) | median | lasted),
                   (("unit", "e2e", "coverage", "unknown") as $k | map(.red[$k]) | median | tostring)] | row($w))),

          "", "Cost at API price, in USD (≥ when a launch ended without a result)",
          ([8, 11, 9, 9] as $w
            | def total: .cost | [.[]] | add // 0;
              (["ticket", "sonnet", "opus", "total"] | row($w)),
              ($tickets[] | . as $t | if .logs == 1 then
                    [.id] + ([(.cost.sonnet // 0), (.cost.opus // 0), total] | map((if $t.cut then "≥ " else "" end) + money))
                else [.id, "?", "?", "?"] end | row($w)),
              (select($several and ($logged | length) > 0) | $logged |
                  (["median", (map(.cost.sonnet // 0) | median | money), (map(.cost.opus // 0) | median | money),
                    (map(total) | median | money)] | row($w)),
                  ((map(total) | add) as $all | select($all > 0)
                    | "opus: \((map(.cost.opus // 0) | add) * 100 / $all | round) % of the cost of all these tickets")))'
}

# [<ticket>]
stats() {
    local id dir ids=() found
    if [[ -n $1 ]]; then
        [[ $1 =~ ^[0-9]{4}$ ]] || { echo "A ticket is 4 digits: pnpm loop stats 0042" >&2 && exit 1; }
        [[ -d $logs/$1 ]] || { echo "No log of $1 in $logs" >&2 && exit 1; }
        ids=("$1")
    else
        for dir in "$logs"/[0-9][0-9][0-9][0-9]; do
            [[ ! -d $dir ]] || ids+=("${dir##*/}")
        done
        ((${#ids[@]})) || { echo "No ticket has a log yet" && return; }
    fi

    for id in "${ids[@]}"; do
        # Read once: a log that can't be read leaves its ticket unknown, and the others shown
        found=$(session_facts "$logs/$id"/{implement,review}.jsonl 2>/dev/null) || found=''
        [[ -n $found ]] || found='{"logs":0}'
        jq -c --arg id "$id" --slurpfile steps <(step_times "$id") '.id = $id | .steps = $steps' <<<"$found"
    done | tables

    [[ -n $1 ]] || return 0
    printf '\nFindings (## Review)\n'
    found=$(findings "$1") || found=''
    [[ -n $found ]] || { echo "unknown: no table to read" && return; }
    printf '%-44s %7s %8s %5s\n%s\n' reviewer blocker warning info "$found"
}
