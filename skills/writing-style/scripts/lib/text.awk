# Text helpers that style-check.sh and preserve-check.sh load with gawk -f before their own program.

BEGIN {
    # Abbreviations whose period ends no sentence.
    abbrev = "^(e\\.g|i\\.e|etc|vs|cf|approx|z\\.b|d\\.h|bzw|ca|usw|ggf|u\\.a|dr|mr|mrs|nr|no|fig|inc|st)$"
}

function trim(s) { gsub(/^[ \t]+|[ \t]+$/, "", s); return s }

function blank(n) { return sprintf("%" n "s", "") }

# Splits s into sentences, writing the column where each starts and ends into from and to, and returns their count.
# The sentences cover s from its first column to its last, so a caller skips one that holds nothing it reads.
# A stop ends a sentence before a space and a word that opens with neither a lowercase letter nor a digit.
# A period after an abbreviation such as "e.g." or after a single letter such as the "z." of "z. B." ends none.
function sentences(s, from, to,   n, len, i, j, c, a, pre, w) {
    n = 0; len = length(s); a = 1
    for (i = 1; i <= len; i++) {
        c = substr(s, i, 1)
        if (c !~ /[.!?]/) continue
        j = i
        while (j < len && substr(s, j + 1, 1) ~ /[.!?)\]"'*_`]/) j++
        if (j < len && substr(s, j + 1, 1) !~ /[ \t]/) continue
        if (j < len && substr(s, j + 1) ~ /^[ \t]+[[:lower:][:digit:]]/) continue
        if (c == "." && j < len) {
            pre = substr(s, a, i - a)
            if (match(pre, /[[:alnum:].]+$/) && ((w = tolower(substr(pre, RSTART))) ~ abbrev || w ~ /^[[:alpha:]]$/)) continue
        }
        from[++n] = a; to[n] = j
        a = j + 1; i = j
    }
    if (a <= len) { from[++n] = a; to[n] = len }
    return n
}
