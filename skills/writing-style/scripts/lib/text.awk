# Text helpers that style-check.sh, preserve-check.sh and eval/eval.mjs load with gawk -f before their own program.

BEGIN {
    # Abbreviations whose period ends no sentence.
    abbrev = "^(e\\.g|i\\.e|etc|vs|cf|approx|z\\.b|d\\.h|bzw|ca|usw|ggf|u\\.a|dr|mr|mrs|nr|no|fig|inc|st)$"
    # Abbreviations whose period ends no sentence before a number or a lowercase word, as in "max. 5 MB", "Dec. 19" or "std. dev.".
    # Before a capital their period ends one: "Press Tab. Then".
    lead_abbrev = "^(abb|abs|abschn|al|allg|apr|art|aug|avg|bd|bsp|bspw|bzgl|ch|chr|dec|dez|eg|ehem|eigtl|entspr|esp|evtl|excl|exkl|feb|ff|ggfls|ggfs|ie|incl|inkl|insb|insg|jahrg|jan|jh|jew|jul|jun|kap|max|min|mind|mio|misc|mrd|mär|nov|oct|okt|pp|ref|resp|sec|sek|sep|sept|ser|sog|std|tab|tel|tsd|urspr|vgl|viz|vol|wdh|zb|zzgl|zzt)$"
    # Function words that go on with the sentence of an abbreviation before them, as in "Acme Ltd. and" or "gem. den Regeln", and open none.
    # Capitalised after a single letter, they open a sentence, since no name takes their form: "Nutzer A. Für", "Version X. Hat".
    glue_word = "^(a|an|and|as|at|by|for|from|in|into|of|on|or|than|the|to|via|with|als|am|an|auch|auf|aus|bei|bis|das|dem|den|der|des|die|ein|eine|einem|einen|einer|es|für|hat|im|mit|nach|oder|über|um|und|unter|von|vom|zu|zum|zur)$"
    # Unit letters that end a sentence after a number, as in "defaults to 5 s. When".
    unit_letter = "^[smhd]$"
    # German articles that mark the number after them as an ordinal, as in "am 4. Tag" or "Das 99. Perzentil".
    ordinal_article = "^(am|beim|im|vom|zum|zur|der|die|das|den|dem|des)$"
}

function trim(s) { gsub(/^[ \t]+|[ \t]+$/, "", s); return s }

function blank(n) { return sprintf("%" n "s", "") }

# Splits s into sentences, writing the column where each starts and ends into from and to, and returns their count.
# The sentences cover s from its first column to its last, so a caller skips one that holds nothing it reads.
# A stop ends a sentence before a space.
# A period after an abbreviation such as "e.g." ends none.
# Nor does one after a single letter that stands alone, such as the "z." of "z. B." or an initial: "A. Vaswani".
# A letter glued to a sign or an apostrophe ("Ctrl+C.", "°C.", "msg/s.", "nginx's.") or followed by a capitalised function word ("Nutzer A. Für") ends one all the same.
# A unit letter after a number ends a sentence before anything but a lowercase letter or a digit: "defaults to 5 s. When".
# A period after a number of up to 3 digits ends none after a German article: "am 4. Tag".
# Before a lowercase letter or a digit, only a period ends one: "closes it. nginx gets", "must not be negative. 0 disables".
# There a period after a number ("am 3. oder") or after an abbreviation such as "max.", "Dec." or "z.T." ends none.
# Nor does a period before a word such as "and" or "den": "Acme Ltd. and".
# Nor does a stop that a quote, a bracket, a `**` or another stop follows: "It panics." goes, "wait... and".
function sentences(s, from, to,   n, len, i, j, c, a, pre, w, low, next_word, lone, article) {
    n = 0; len = length(s); a = 1
    for (i = 1; i <= len; i++) {
        c = substr(s, i, 1)
        if (c !~ /[.!?]/) continue
        j = i
        while (j < len && substr(s, j + 1, 1) ~ /[.!?)\]"'*_`]/) j++
        if (j < len && substr(s, j + 1, 1) !~ /[ \t]/) continue
        low = j < len && substr(s, j + 1) ~ /^[ \t]+[[:lower:][:digit:]]/
        if (c == "." && j < len) {
            pre = substr(s, a, i - a)
            w = match(pre, /[[:alnum:].]+$/) ? substr(pre, RSTART) : ""
            next_word = match(substr(s, j + 1), /^[ \t]+[[:alnum:]]+/) ? trim(substr(s, j + RSTART, RLENGTH)) : ""
            if (tolower(w) ~ abbrev) continue
            lone = w ~ /^[[:alpha:]]$/ && pre !~ /([+°\/]|[[:alnum:]]['’´])[[:alpha:]]$/
            if (lone && (low || w !~ unit_letter || pre !~ /[0-9][ \t]+[[:alpha:]]$/)) {
                if (low || pre !~ /[[:alnum:]][[:alnum:]][ \t]+[[:alpha:]]$/ || tolower(next_word) !~ glue_word) continue
            }
            if (!low && w ~ /^[0-9]{1,3}$/ && match(pre, /[[:alpha:]]+[ \t]+[0-9]+$/)) {
                article = substr(pre, RSTART); sub(/[ \t]+[0-9]+$/, "", article)
                if (tolower(article) ~ ordinal_article) continue
            }
            if (low) {
                if (j > i || w ~ /\.|[0-9]$/ || tolower(w) ~ lead_abbrev || w ~ /[Ss]tr$/) continue
                if (next_word ~ glue_word) continue
            }
        } else if (low) continue
        from[++n] = a; to[n] = j
        a = j + 1; i = j
    }
    if (a <= len) { from[++n] = a; to[n] = len }
    return n
}
