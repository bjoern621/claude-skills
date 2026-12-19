#!/usr/bin/env bash
# Puts the responding skill into the context of each new session and subagent, since an agent can forget a load step.
# $1: hook event name, SessionStart or SubagentStart, echoed back so the host accepts the payload.
. "$(dirname "$0")/lib.sh" || exit 0

main() {
    set -u
    local event=$1 skill body context
    skill="$(dirname "$0")/../skills/responding/SKILL.md"

    body=$(awk 'NR == 1 && /^---$/ { front = 1; next } front && /^---$/ { front = 0; next } !front' "$skill") || exit 1
    body=${body#$'\n'}
    context="The bjoern:responding skill holds for every reply of this session:

$body"

    printf '{"hookSpecificOutput":{"hookEventName":%s,"additionalContext":%s}}\n' "$(json_string "$event")" "$(json_string "$context")"
}

hook_run main "$@"
