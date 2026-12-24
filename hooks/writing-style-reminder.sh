#!/usr/bin/env bash
# $1: hook event name, echoed back so the host accepts the payload.
# $2: surface, "prompt" or "source".
. "$(dirname "$0")/lib.sh" || exit 0

main() {
    set -u
    local event=$1 surface=${2:-source} core message

    core="Say what a thing does, with no 'X is a Y'. One point per sentence, with sentence lengths that vary."

    case $surface in
    prompt)
        message="Load writing-style before repository prose or a string on screen that a human reads, however small the edit. $core A chat reply follows responding: a claim about a system names who acts, who waits and when. A text or reply that the user judges, misreads, doubts or offers as a sample takes writing-feedback."
        ;;
    *)
        message="writing-style governs repository prose and strings on screen that a human reads. Load it before this edit unless it is already loaded. $core One sentence per line in Markdown and commit bodies, a paragraph per line in a PR, issue or wiki body. A string on screen also takes its interface.md."
        ;;
    esac

    printf '{"hookSpecificOutput":{"hookEventName":%s,"additionalContext":%s}}\n' "$(json_string "$event")" "$(json_string "$message")"
}

hook_run main "$@"
