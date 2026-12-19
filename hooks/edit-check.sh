#!/usr/bin/env bash
# Runs style-check.sh on a file that Write or Edit changed and hands its fix hits back to the model.
# Reports a hit on a line that the edit wrote: every line after Write, the added lines of the patch after Edit.
# Reads the PostToolUse payload on stdin.
. "$(dirname "$0")/lib.sh" || exit 0

# Prints the number of each line that the patch in the scalars on stdin adds, one per line.
added_lines_awk='
BEGIN { RS = "\0" }
{
    t = index($0, "\t")
    p = substr($0, 1, t - 1)
    v = substr($0, t + 1)
    if (match(p, /^tool_response\.structuredPatch\.([0-9]+)\.newStart$/, m)) start[m[1]] = v
    else if (match(p, /^tool_response\.structuredPatch\.([0-9]+)\.lines\.([0-9]+)$/, m)) {
        text[m[1], m[2]] = v
        if (m[2] + 1 > count[m[1]]) count[m[1]] = m[2] + 1
    }
}
END {
    for (h in start) {
        n = start[h]
        for (k = 0; k < count[h]; k++) {
            c = substr(text[h, k], 1, 1)
            if (c == "+") print n++
            else if (c == " ") n++
        }
    }
}
'

main() {
    set -u
    local payload tool file lines out rc line rest hits=""

    payload=$(cat)
    tool=$(printf '%s' "$payload" | json_get tool_name) || exit 0
    file=$(printf '%s' "$payload" | json_get tool_input.file_path) || exit 0
    [ -f "$file" ] || exit 0

    # style-check.sh reads a file of unknown kind as a doc, which flags the data in these formats.
    case ${file##*/} in
    *.json | *.csv | *.tsv | *.lock | *.ipynb | *.patch | *.diff | *.log) exit 0 ;;
    esac
    LC_ALL=C gawk -b 'BEGIN { RS = "^$" } { exit index($0, "\0") > 0 }' "$file" || exit 0

    lines=""
    if [ "$tool" = Edit ]; then
        lines=$(printf '%s' "$payload" | json_scalars tool_response.structuredPatch | gawk "$added_lines_awk") || exit 0
        [ -n "$lines" ] || exit 0
    fi

    out=$(with_timeout 8 bash "$style_check" "$file")
    rc=$?
    [ $rc -eq 1 ] || exit 0

    while IFS= read -r line; do
        rest=${line#"$file:"}
        [ "$rest" != "$line" ] || continue
        [[ $line == *"[fix: "* ]] || continue
        if [ -n "$lines" ]; then
            printf '%s\n' "$lines" | grep -qxF "${rest%%:*}" || continue
        fi
        hits+=$line$'\n'
    done <<<"$out"
    [ -n "$hits" ] || exit 0

    local reason="style-check.sh finds fix hits on the lines that this edit wrote. Fix each one in the file. A hit that the file holds on purpose, as in a test fixture, stays.
${hits%$'\n'}"
    printf '{"decision":"block","reason":%s}\n' "$(json_string "$reason")"
}

hook_run main
