#!/usr/bin/env bash
# Runs style-check.sh on the fixtures beside this file and compares its hits with expected.txt.
# Splits each line of sentences.txt with sentences() from lib/text.awk and compares the result with the line.
# Usage: run.sh
set -uo pipefail

cd "$(dirname "$0")" || exit 2
check=../style-check.sh
fail=0

# Prints "file:line:col id" per hit.
hits() { awk '/^[^ ]+:[0-9]+:[0-9]+ / { sub(/:$/, "", $2); print $1, $2 }'; }

expect() {
    if [ "$2" = "$3" ]; then
        printf 'ok    %s\n' "$1"
    else
        printf 'FAIL  %s\n' "$1"
        diff <(printf '%s\n' "$2") <(printf '%s\n' "$3") | sed 's/^/      /'
        fail=1
    fi
}

actual=$({
    for f in hits.md german.md commit.msg comments.ts comments.py comments.sh; do bash "$check" "$f"; done
    bash "$check" --as ui strings.txt
    bash "$check" --as store store.txt
} | hits)
expect "every fixture hit matches expected.txt" "$(cat expected.txt)" "$actual"

out=$(bash "$check" clean.md)
expect "clean.md passes with no output and exit 0" "0:" "$?:$out"

out=$(bash "$check" bom.md)
expect "a byte order mark at the start of a file passes with line 1 read as a heading" "0:" "$?:$out"

out=$(bash "$check" data.csv)
expect "a data file passes unread" "0:" "$?:$out"

bash "$check" --as doc data.csv >/dev/null
expect "--as reads a data file as the kind it names" "1" "$?"

bash "$check" hits.md >/dev/null
expect "a hit exits 1" "1" "$?"

expect "stdin reads as a commit message" \
    "$(rg '^commit\.msg:' expected.txt | sed 's/^commit\.msg:/stdin:/')" \
    "$(bash "$check" <commit.msg | hits)"

expect "--rule keeps the named rules alone" \
    "$(rg ' (em-dash|well)$' expected.txt)" \
    "$(bash "$check" --rule em-dash,well hits.md | hits)"

bash "$check" --rule no-such-rule hits.md >/dev/null 2>&1
expect "an unknown rule exits 2" "2" "$?"

# Each line of sentences.txt marks its sentence ends with " | ", which the split reads as a plain space.
split=$(sed 's/ | / /g' sentences.txt | LC_ALL=C.UTF-8 gawk -f ../lib/text.awk -e '{
    n = sentences($0, from, to); out = ""
    for (i = 1; i <= n; i++) out = out (i > 1 ? " | " : "") trim(substr($0, from[i], to[i] - from[i] + 1))
    print out
}')
expect "sentences() ends a sentence at each | of sentences.txt and nowhere else" "$(cat sentences.txt)" "$split"

exit "$fail"
