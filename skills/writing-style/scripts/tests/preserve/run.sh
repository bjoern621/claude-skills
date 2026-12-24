#!/usr/bin/env bash
# Runs preserve-check.sh on each draft and rewrite pair beside this file and compares its output with expected.txt.
# Usage: run.sh
set -uo pipefail

cd "$(dirname "$0")" || exit 2
check=../../preserve-check.sh
export LC_ALL=C.UTF-8

# Prints a case header with the exit code, then the output of the check.
run() {
    local name=$1 out rc
    shift
    out=$("$@" 2>/dev/null)
    rc=$?
    printf '== %s (exit %d)\n' "$name" "$rc"
    [ -z "$out" ] || printf '%s\n' "$out"
}

actual=$(
    for draft in *.draft.txt; do
        name=${draft%.draft.txt}
        run "$name" bash "$check" "$draft" "$name.rewrite.txt"
    done
    run "every item of kept.draft.txt against an empty rewrite on stdin" bash "$check" kept.draft.txt - </dev/null
    run "number.draft.txt on stdin" bash "$check" - number.rewrite.txt <number.draft.txt
    run "one operand" bash "$check" number.draft.txt
    run "stdin for both" bash "$check" - - </dev/null
    run "a missing file" bash "$check" number.draft.txt no-such-file.txt
    run "an option" bash "$check" --help number.draft.txt
)

if [ "$actual" = "$(cat expected.txt)" ]; then
    printf 'ok    every case matches expected.txt\n'
    exit 0
fi
printf 'FAIL  output differs from expected.txt\n'
diff expected.txt <(printf '%s\n' "$actual") | sed 's/^/      /'
exit 1
