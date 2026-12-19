#!/usr/bin/env bash
# Holds each distinct git commit command once per session for a fact check.
# Running the same command again lets it through. A changed message gets held again.
# Reads the PreToolUse payload of a Bash call on stdin.
. "$(dirname "$0")/lib.sh" || exit 0

main() {
    set -u
    local payload command session state_dir seen hash reason

    payload=$(cat)
    command=$(printf '%s' "$payload" | json_get tool_input.command) || exit 0

    local commit_re='(^|[^[:alnum:]_.-])git([[:space:]]+[^;&|[:space:]]+)*[[:space:]]+commit([[:space:]]|$)'
    [[ $command =~ $commit_re ]] || exit 0

    session=$(printf '%s' "$payload" | json_get session_id) || session=unknown
    session=${session//[^[:alnum:]_-]/}

    state_dir=${XDG_RUNTIME_DIR:-/tmp}/bjoern-commit-check
    mkdir -p "$state_dir" || exit 0
    seen=$state_dir/$session
    hash=$(printf '%s' "$command" | sha256sum | cut -d' ' -f1)

    grep -qxF "$hash" "$seen" 2>/dev/null && exit 0
    printf '%s\n' "$hash" >>"$seen"

    reason="Commit held once for a check, since a pushed message stays as written. Reread the subject and body against the staged diff. Check every claim about a tool, a state, an error or a term against its source: the tool's output, its docs or the code. Write a tool's state in the tool's own words. Pipe the message through bash $style_check, then fix each hit or keep it where its rule allows the case. Fix the message where a claim fails, then run the commit again."

    printf '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":%s}}\n' "$(json_string "$reason")"
}

hook_run main
