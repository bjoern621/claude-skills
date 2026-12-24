#!/usr/bin/env bash
# Names each instruction file past its budget at the start of a session, so that the agent trims it in that session.
# Claude Code loads the user's CLAUDE.md and each CLAUDE.md, CLAUDE.local.md and .claude/CLAUDE.md from the project folder up to /.
# $1: hook event name, echoed back so the host accepts the payload.
. "$(dirname "$0")/lib.sh" || exit 0

# Claude Code warns once the files that load together pass this sum.
TOTAL_MAX_CHARS=150000
USER_FILE_MAX_CHARS=70000
PROJECT_FILE_MAX_CHARS=40000

# Prints the number of characters of the file $1.
chars() {
    LC_ALL=C.UTF-8 wc -m <"$1"
}

# Prints each instruction file that Claude Code loads in the folder $1, one per line.
project_files() {
    local dir=$1 f
    while :; do
        for f in "$dir/CLAUDE.md" "$dir/CLAUDE.local.md" "$dir/.claude/CLAUDE.md"; do
            [ -f "$f" ] && printf '%s\n' "$f"
        done
        [ "$dir" = / ] && break
        dir=$(dirname "$dir")
    done
}

main() {
    set -u
    local event=$1 user_file="$HOME/.claude/CLAUDE.md" total=0 over="" n f project
    project=$(json_get cwd) || project=${CLAUDE_PROJECT_DIR:-$PWD}

    if [ -f "$user_file" ]; then
        n=$(chars "$user_file")
        total=$((total + n))
        [ "$n" -le "$USER_FILE_MAX_CHARS" ] || over="$over
- $user_file: $n characters, budget $USER_FILE_MAX_CHARS"
    fi
    while IFS= read -r f; do
        [ "$f" = "$user_file" ] && continue
        n=$(chars "$f")
        total=$((total + n))
        [ "$n" -le "$PROJECT_FILE_MAX_CHARS" ] || over="$over
- $f: $n characters, budget $PROJECT_FILE_MAX_CHARS"
    done < <(project_files "$project")

    [ "$total" -le "$TOTAL_MAX_CHARS" ] || over="$over
- all of them together: $total characters, budget $TOTAL_MAX_CHARS"
    [ -n "$over" ] || exit 0

    local context="Instruction files past their budget:$over
Tell the user in the first reply, then trim them in this session as the rule on the instruction budget in $user_file says."
    printf '{"hookSpecificOutput":{"hookEventName":%s,"additionalContext":%s}}\n' "$(json_string "$event")" "$(json_string "$context")"
}

hook_run main "$@"
