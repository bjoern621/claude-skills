#!/usr/bin/env bash
# Lists every fact-bearing item that a rewrite changed, dropped or added, to keep a style pass from flipping or losing a fact unseen.
# Usage: preserve-check.sh <draft> <rewrite>
# One of the two may be "-" for stdin. Exit 1 after printing a line, 0 when the rewrite keeps every item, 2 on a usage error.
#
# Items: negations, hedges, numbers with their unit, double-quoted strings, backtick code spans, URLs and each line of a fenced block.
# Counts decide: an item stays kept while the rewrite holds it as often as the draft.
# A rewrite may drop an item on purpose, as "Flat facts" drops "probably": each line marks a place to read.
# "does not" keeps "doesn't" and "keinen" keeps "keine" anywhere.
# Inside a sentence and its rewrite, any negation keeps a negation ("nicht" keeps "never") and any hedge a hedge.
# A lost and an added number, quote, code span or URL in a sentence and its rewrite pair up as one change.
#
# Known limits:
# - A negation that moves to another sentence still counts as kept.
#   A "flipped negation" line covers the case where the draft sentence and its rewrite share most of their words.
# - Numbers written as words ("three") stay out.
# - "about" and "around" count as hedges before a number alone.
set -uo pipefail

usage() {
    printf 'Usage: preserve-check.sh <draft> <rewrite>\n' >&2
    exit 2
}

[ $# -eq 2 ] || usage
for f in "$1" "$2"; do
    case $f in
    -) ;;
    -*) usage ;;
    *) [ -f "$f" ] || { printf 'preserve-check: %s: no such file\n' "$f" >&2; exit 2; } ;;
    esac
done
if [ "$1" = - ] && [ "$2" = - ]; then
    printf 'preserve-check: the draft and the rewrite cannot both read stdin\n' >&2
    exit 2
fi
if ! command -v gawk >/dev/null; then
    printf 'preserve-check: needs gawk\n' >&2
    exit 2
fi

# gawk reads an operand holding "=" as a variable assignment.
operand() {
    case $1 in
    - | /*) printf '%s' "$1" ;;
    *) printf './%s' "$1" ;;
    esac
}

LC_ALL=C.UTF-8 gawk '
function trim(t) { gsub(/^[ \t]+|[ \t]+$/, "", t); return t }
function blank(n) { return sprintf("%" n "s", "") }
function words(list, into,   n, i, w) { n = split(list, w, " "); for (i = 1; i <= n; i++) into[w[i]] = 1 }

BEGIN {
    words("not never no none nothing without cannot nicht nie niemals nichts ohne", negation)
    words("may might could probably likely approximately roughly some wahrscheinlich vermutlich etwa ungefähr circa", hedge)
    words("about around", approximator)
    words("% ‰ °c °f € $ £ eur usd ms µs ns s sec secs second seconds min mins minute minutes h hr hrs hour hours day days week weeks month months year years b byte bytes kb mb gb tb kib mib gib tib bit bits px pt em rem dp mm cm m km kg g mg w kw v hz khz mhz ghz fps rpm x times percent line lines word words character characters file files row rows item items request requests core cores sekunde sekunden minuten stunde stunden tag tage tagen woche wochen monat monate monaten jahr jahre jahren prozent zeile zeilen wort wörter zeichen datei dateien mal", unit)
    words("the and for with that this from are was were has have had its you your our their they them then than when will can into also but all any each per via one und oder der die das den dem des ein eine einen einem einer mit von für ist sind wird werden auch wenn dass bei aus nach zum zur sich", stopword)
    abbrev = "^(e\\.g|i\\.e|etc|vs|cf|approx|z\\.b|d\\.h|bzw|ca|usw|ggf|u\\.a|dr|mr|mrs|nr|no|fig|inc|st)$"
    value["number"] = value["quote"] = value["code"] = value["url"] = 1
}

BEGINFILE { s = ARGIND; fence = 0; para = "" }
ENDFILE { flush() }

{ sub(/\r$/, "") }
/^[ \t]*(```|~~~)/ { flush(); fence = !fence; next }
fence {
    if ($0 ~ /[^ \t]/) add("code", trim($0), "`" trim($0) "`", 0)
    next
}
/^[ \t]*$/ { flush(); next }
/^[ \t]*(#|\|)/ { flush(); block($0); next }
/^[ \t]*([-*+>]|[0-9]+[.)])[ \t]/ { flush(); para = $0; next }
{ para = para == "" ? $0 : para " " trim($0) }

function flush() { if (para != "") block(para); para = "" }

function add(kind, key, disp, sentence,   n) {
    n = ++items[s]
    ikind[s, n] = kind; ikey[s, n] = key; idisp[s, n] = disp; isent[s, n] = sentence
}

# Records each match of re in m as a pending item and blanks it out of m, keeping every column in place.
function take(text, m, kind, re,   off, rest, st, len, o, key) {
    off = 0; rest = m
    while (match(rest, re)) {
        st = off + RSTART; len = RLENGTH
        o = substr(text, st, len)
        if (kind == "url") {
            sub(/[.,;:!?]+$/, "", o)
            len = length(o)
            key = o
        } else {
            key = substr(o, 2, len - 2)
            if (kind == "quote") o = "\"" key "\""
        }
        np++; pkind[np] = kind; pkey[np] = key; pdisp[np] = o; ppos[np] = st
        m = substr(m, 1, st - 1) blank(len) substr(m, st + len)
        off = st + len - 1; rest = substr(m, off + 1)
    }
    return m
}

# Splits one paragraph, list item, heading or table row into sentences.
function block(text,   m, n, i, j, a, c, pre) {
    m = text
    if (match(m, /^[ \t]*([-*+>]|[0-9]+[.)]|#+)[ \t]+/)) m = blank(RLENGTH) substr(m, RLENGTH + 1)
    np = 0
    m = take(text, m, "code", "`[^`]+`")
    m = take(text, m, "url", "https?://[^ \t<>\"`)\\]]+")
    m = take(text, m, "quote", "\"[^\"]+\"|“[^”]+”|„[^“”]+[“”]")
    n = length(m); a = 1
    for (i = 1; i <= n; i++) {
        c = substr(m, i, 1)
        if (c !~ /[.!?]/) continue
        j = i
        while (j < n && substr(m, j + 1, 1) == ")") j++
        if (j < n && substr(m, j + 1, 1) !~ /[ \t]/) continue
        if (c == "." && j < n) {
            if (substr(m, j + 1) ~ /^[ \t]+[[:lower:][:digit:]]/) continue
            pre = substr(m, a, i - a)
            if (match(pre, /[[:alnum:].]+$/) && tolower(substr(pre, RSTART)) ~ abbrev) continue
        }
        sentence(text, m, a, j)
        a = j + 1; i = j
    }
    if (a <= n) sentence(text, m, a, n)
}

function push(kind, key, disp, pos) { nt++; tkind[nt] = kind; tkey[nt] = key; tdisp[nt] = disp; tpos[nt] = pos }

# Collects the items of text[a..b] in reading order and the words that pair the sentence with its rewrite.
function sentence(text, m, a, b,   orig, seg, low, ns, i, j, off, rest, st, len, num, prev, prev2, u, disp, tok, word, kind, x) {
    orig = trim(substr(text, a, b - a + 1))
    sub(/^([-*+>]|[0-9]+[.)]|#+)[ \t]+/, "", orig)
    if (orig == "") return
    ns = ++sentences[s]; sent[s, ns] = orig
    nt = 0
    for (i = 1; i <= np; i++) if (ppos[i] >= a && ppos[i] <= b) push(pkind[i], pkey[i], pdisp[i], ppos[i])
    seg = substr(m, a, b - a + 1)

    off = 0; rest = seg
    while (match(rest, /[0-9]+([.,][0-9]+)*/)) {
        st = off + RSTART; len = RLENGTH
        num = substr(seg, st, len)
        prev = st > 1 ? substr(seg, st - 1, 1) : ""
        prev2 = st > 2 ? substr(seg, st - 2, 1) : ""
        off = st + len - 1; rest = substr(seg, off + 1)
        if (prev ~ /[[:alpha:]_]/ || (prev == "-" && prev2 ~ /[[:alpha:]]/)) continue
        u = ""; disp = num
        if (prev ~ /[$€£]/) {
            u = prev; disp = prev num
        } else if (match(rest, /^[[:alpha:]%°]+/)) {
            u = substr(rest, 1, RLENGTH); disp = num u
        } else if (match(rest, /^[ \t]+[^ \t[:digit:].,;:!?()]+/)) {
            word = trim(substr(rest, 1, RLENGTH))
            if (tolower(word) in unit) { u = word; disp = num " " word }
        }
        push("number", num " " tolower(u), disp, a + st - 1)
    }

    low = tolower(seg)
    off = 0; rest = low
    while (match(rest, /[[:alpha:]][[:alpha:]\047’-]*/)) {
        st = off + RSTART; len = RLENGTH
        tok = substr(low, st, len)
        off = st + len - 1; rest = substr(low, off + 1)
        sub(/[-\047’]+$/, "", tok)
        word = substr(text, a + st - 1, length(tok))
        kind = ""
        if (tok in negation || tok ~ /^kein/ || tok ~ /n[\047’]t$/) kind = "negation"
        else if (tok in hedge && !(word == "May" && st > 1)) kind = "hedge"
        else if (word == "ca" && substr(rest, 1, 1) == ".") { kind = "hedge"; word = word "." }
        else if (tok in approximator && rest ~ /^[ \t]+([^ \t]+[ \t]+){0,2}[$€£]?[0-9]/) kind = "hedge"
        if (tok ~ /n[\047’]t$/ || tok == "cannot") tok = "not"
        else if (tok ~ /^kein/) tok = "kein"
        if (kind != "") push(kind, tok, "\"" word "\"", a + st - 1)
        else if (length(tok) >= 3 && !(tok in stopword) && !((s, ns, tok) in content)) {
            content[s, ns, tok] = 1
            clist[s, ns] = clist[s, ns] " " tok
        }
    }

    for (i = 2; i <= nt; i++)
        for (j = i; j > 1 && tpos[j - 1] > tpos[j]; j--) {
            x = tkind[j]; tkind[j] = tkind[j - 1]; tkind[j - 1] = x
            x = tkey[j]; tkey[j] = tkey[j - 1]; tkey[j - 1] = x
            x = tdisp[j]; tdisp[j] = tdisp[j - 1]; tdisp[j - 1] = x
            x = tpos[j]; tpos[j] = tpos[j - 1]; tpos[j - 1] = x
        }
    for (i = 1; i <= nt; i++) add(tkind[i], tkey[i], tdisp[i], ns)
}

# Counts the words of sentence i on side p that sentence j on side q holds.
function shared(p, i, q, j,   n, k, w, hits) {
    n = split(clist[p, i], w, " ")
    hits = 0
    for (k = 1; k <= n; k++) if ((q, j, w[k]) in content) hits++
    return hits
}

# A draft sentence pairs with the rewrite sentence that holds most of its words,
# and with each rewrite sentence whose words it mostly holds, as after a split.
function align(   d, r, best, most, h, n) {
    for (d = 1; d <= sentences[1]; d++) {
        n = split(clist[1, d], tmp, " ")
        best = 0; most = 0
        for (r = 1; r <= sentences[2]; r++) {
            h = shared(1, d, 2, r)
            if (h > most) { most = h; best = r }
            if (split(clist[2, r], tmp, " ") > 0 && 2 * shared(2, r, 1, d) >= split(clist[2, r], tmp, " ")) pair(d, r)
        }
        if (n > 0 && 2 * most >= n) pair(d, best)
    }
}

function pair(d, r) {
    paired[d, r] = 1
    if (!(d in dpartner) || r < dpartner[d]) dpartner[d] = r
    if (!(r in rpartner) || d < rpartner[r]) rpartner[r] = d
}

# Inside a sentence and its rewrite, any negation keeps a negation and any hedge a hedge. Elsewhere the word has to match.
function same(k, j, paired_sentence) {
    if (j in mate || ikind[1, k] != ikind[2, j]) return 0
    return ikey[1, k] == ikey[2, j] || (paired_sentence && !value[ikind[1, k]])
}

function match_items(   k, j, d, r) {
    for (k = 1; k <= items[1]; k++) {
        d = isent[1, k]
        if (d == 0 || !(d in dpartner)) continue
        for (j = 1; j <= items[2]; j++)
            if (((d, isent[2, j]) in paired) && same(k, j, 1)) { kept[k] = j; mate[j] = k; break }
    }
    for (k = 1; k <= items[1]; k++) {
        if (k in kept) continue
        for (j = 1; j <= items[2]; j++) if (same(k, j, 0)) break
        if (j > items[2]) continue
        kept[k] = j; mate[j] = k
        if (ikind[1, k] != "negation") continue
        d = isent[1, k]; r = isent[2, j]
        if (d in dpartner && !((d, r) in paired)) flip(d, dpartner[d])
        if (r in rpartner && !((d, r) in paired)) flip(rpartner[r], r)
    }
}

function flip(d, r) {
    if ((d, r) in flipped) return
    flipped[d, r] = 1
    flips[++nflips] = sprintf("flipped negation: \"%s\" became \"%s\"", sent[1, d], sent[2, r])
}

function where(p, k) { return value[ikind[p, k]] ? "" : sprintf(" in \"%s\"", sent[p, isent[p, k]]) }

# Returns the added item of its kind that replaces lost draft item k, from a paired sentence. 0 when none exists.
# A fenced line takes its replacement from a fenced block.
function replacement(k,   j, d, r) {
    if (!value[ikind[1, k]]) return 0
    d = isent[1, k]
    for (j = 1; j <= items[2]; j++) {
        if (j in mate || ikind[2, j] != ikind[1, k]) continue
        r = isent[2, j]
        if ((d == 0 && r == 0) || ((d, r) in paired)) { mate[j] = k; return j }
    }
    return 0
}

END {
    align()
    match_items()
    printed = 0
    for (k = 1; k <= items[1]; k++) {
        if (k in kept) continue
        if (j = replacement(k)) printf "changed %s: %s became %s\n", ikind[1, k], idisp[1, k], idisp[2, j]
        else printf "dropped %s: %s%s\n", ikind[1, k], idisp[1, k], where(1, k)
        printed = 1
    }
    for (j = 1; j <= items[2]; j++) {
        if (j in mate) continue
        kind = ikind[2, j]
        printf "added %s: %s%s\n", kind, idisp[2, j], where(2, j)
        printed = 1
    }
    for (i = 1; i <= nflips; i++) { print flips[i]; printed = 1 }
    exit printed
}
' "$(operand "$1")" "$(operand "$2")"
