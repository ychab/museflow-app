# shellcheck shell=bash
# `pnpm loop tree`: the tickets of the open waves, each under what it waits for. Loaded by loop.sh after loop-watch.sh, whose
# `held` and `lasted` it uses. It only reads.
# What it shares with loop.sh is set or read there, out of sight of shellcheck:
# shellcheck disable=SC2154

declare -A t_title t_wave t_deps t_refusal t_open t_depth t_under

# Reads every ticket once. `t_open`: the waves that still have work for the loop
read_tree() {
    local other
    for other in $(tickets); do
        look_at "$other"
        t_refusal[$other]=$refusal t_title[$other]=$title t_wave[$other]=''
        case $refusal in
            "no such ticket" | "its epic has no wave" | "its epic is not accepted") continue ;;
        esac
        t_wave[$other]=$wave
        t_deps[$other]=$(ids "$(value depends_on "$(git show "$ref:$ticket" 2>/dev/null)")" | tr '\n' ' ')
        [[ $refusal == "done" || $(value status "$(git show "$ref:$(dirname "$ticket")/EPIC.md")") == "done" ]] ||
            t_open[$wave]=yes
    done
}

# <ticket>: sets its depth, the longest chain of its wave that leads to it. A loop of dependencies stops at itself
depth() {
    local dep deepest=0
    [[ -z ${t_depth[$1]:-} ]] || return 0
    t_depth[$1]=1
    for dep in ${t_deps[$1]}; do
        [[ ${t_wave[$dep]:-} == "${t_wave[$1]}" ]] || continue
        depth "$dep"
        ((t_depth[$dep] < deepest)) || deepest=${t_depth[$dep]}
    done
    t_depth[$1]=$((deepest + 1))
}

# <ticket> <running ticket>: sets `mark`, `note` and `colour`
state_of() {
    local step since
    mark=' ' note='' colour=''
    if [[ $1 == "$2" ]]; then
        mark=▶ colour='1;32'
        step=$(cat "$logs/$1/step" 2>/dev/null) || step=''
        # A new ticket has no step until its box is ready
        since=$(stat -c %Y "$logs/$1/step" "$running" 2>/dev/null | sort -n | tail -n 1) || true
        note="◀ ${step:-starting}${since:+, $(lasted $(($(now) - since)))}"
        return
    fi
    case ${t_refusal[$1]} in
        "done") mark=✔ colour=2 && return ;;
        "waits for your answer"* | "blocked: "*) mark='?' colour='1;33' note=${t_refusal[$1]} && return ;;
        "waits for "[0-9]*) ;;
        '') mark=● ;;
        *) note=${t_refusal[$1]} ;;
    esac
    [[ ! -s $logs/$1/step ]] || { mark=■ colour='1;31' note="stopped at $(<"$logs/$1/step")"; }
}

# <ticket> <what precedes it> <what precedes its children> <running ticket>
branch_of() {
    local mark note colour dep others='' child children=() i last line
    drawn+=" $1"
    state_of "$1" "$4"
    # The other tickets it still waits for: it is drawn once
    for dep in ${t_deps[$1]}; do
        [[ $dep == "${t_under[$1]:-}" || ${t_refusal[$dep]:-} == "done" ]] || others+=" $dep"
    done
    [[ ${t_refusal[$1]} == "done" || -z $others ]] || note="+$others${note:+   $note}"
    line="$mark  $2$1  ${t_title[$1]}${note:+   $note}"
    if [[ -t 1 && -n $colour ]]; then
        printf '\033[%sm%s\033[0m\n' "$colour" "$line"
    else
        echo "$line"
    fi
    for child in $(printf '%s\n' "${!t_under[@]}" | sort); do
        [[ ${t_under[$child]} != "$1" ]] || children+=("$child")
    done
    last=$((${#children[@]} - 1))
    for i in "${!children[@]}"; do
        if ((i == last)); then
            branch_of "${children[i]}" "$3└─ " "$3   " "$4"
        else
            branch_of "${children[i]}" "$3├─ " "$3│  " "$4"
        fi
    done
}

tree() {
    local current='' wave_of id dep roots outside='' owner='' drawn='' lost
    read_tree
    ! held "$logs/lock" || current=$(cat "$running" 2>/dev/null) || true

    for id in $(printf '%s\n' "${!t_wave[@]}" | sort); do
        [[ -n ${t_wave[$id]} && -n ${t_open[${t_wave[$id]}]:-} ]] && continue
        case ${t_refusal[$id]} in
            "done") ;;
            "for the owner") owner+=" $id" ;;
            *) outside+=" $id" ;;
        esac
    done

    for wave_of in $(printf '%s\n' "${!t_open[@]}" | sort -V); do
        echo "$wave_of"
        t_under=() roots=()
        for id in $(printf '%s\n' "${!t_wave[@]}" | sort); do
            [[ ${t_wave[$id]} == "$wave_of" ]] || continue
            depth "$id"
            for dep in ${t_deps[$id]}; do
                [[ ${t_wave[$dep]:-} == "$wave_of" ]] || continue
                depth "$dep"
                [[ -n ${t_under[$id]:-} ]] && ((t_depth[$dep] <= t_depth[${t_under[$id]}])) || t_under[$id]=$dep
            done
            [[ -n ${t_under[$id]:-} ]] || roots+=("$id")
        done
        for id in "${roots[@]}"; do branch_of "$id" '' '' "$current"; done
        # Tickets that wait for each other have no root: said, rather than lost
        lost=''
        for id in $(printf '%s\n' "${!t_wave[@]}" | sort); do
            [[ ${t_wave[$id]} != "$wave_of" || "$drawn " == *" $id "* ]] || lost+=" $id"
        done
        [[ -z $lost ]] || echo "They wait for each other:$lost"
        echo
    done
    ((${#t_open[@]})) || printf 'No wave is open\n\n'
    [[ -z $outside ]] || echo "Outside these waves:$outside"
    [[ -z $owner ]] || echo "For you:$owner"
    echo "✔ done   ▶ running   ● ready   ■ stopped   ? waits for you   + also waits for"
}
