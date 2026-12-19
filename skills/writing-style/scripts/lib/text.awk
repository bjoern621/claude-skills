# Text helpers that style-check.sh and preserve-check.sh load with gawk -f before their own program.

BEGIN {
    # Abbreviations whose period ends no sentence.
    abbrev = "^(e\\.g|i\\.e|etc|vs|cf|approx|z\\.b|d\\.h|bzw|ca|usw|ggf|u\\.a|dr|mr|mrs|nr|no|fig|inc|st)$"
}

function trim(s) { gsub(/^[ \t]+|[ \t]+$/, "", s); return s }

function blank(n) { return sprintf("%" n "s", "") }

# Splits s into sentences, writing the column where each starts and ends into from and to, and returns their count.
# The sentences cover s from its first column to its last, so a caller skips one that holds nothing it reads.
# A period ends a sentence before a space and a word that opens with a capital, unless it closes an abbreviation such as "e.g.".
function sentences(s, from, to,   n, len, i, j, c, a, pre) {
    n = 0; len = length(s); a = 1
    for (i = 1; i <= len; i++) {
        c = substr(s, i, 1)
        if (c !~ /[.!?]/) continue
        j = i
        while (j < len && substr(s, j + 1, 1) ~ /[.!?)"']/) j++
        if (j < len && substr(s, j + 1, 1) !~ /[ \t]/) continue
        if (c == "." && j < len) {
            if (substr(s, j + 1) ~ /^[ \t]+[[:lower:][:digit:]]/) continue
            pre = substr(s, a, i - a)
            if (match(pre, /[[:alnum:].]+$/) && tolower(substr(pre, RSTART)) ~ abbrev) continue
        }
        from[++n] = a; to[n] = j
        a = j + 1; i = j
    }
    if (a <= len) { from[++n] = a; to[n] = len }
    return n
}
