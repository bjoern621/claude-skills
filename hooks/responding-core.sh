#!/usr/bin/env bash
# Puts the responding skill into the context of each new session and subagent, since an agent can forget a load step.
# $1: hook event name, SessionStart or SubagentStart, echoed back so the host accepts the payload.
set -eu

event=$1
skill="$(dirname "$0")/../skills/responding/SKILL.md"

body=$(awk 'NR == 1 && /^---$/ { front = 1; next } front && /^---$/ { front = 0; next } !front' "$skill")
body=${body#$'\n'}
context="The bjoern:responding skill holds for every reply of this session:

$body"

context=${context//\\/\\\\}
context=${context//\"/\\\"}
context=${context//$'\t'/\\t}
context=${context//$'\r'/}
context=${context//$'\n'/\\n}

printf '{"hookSpecificOutput":{"hookEventName":"%s","additionalContext":"%s"}}\n' "$event" "$context"
