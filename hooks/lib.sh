# Shared by every hook: reads the payload, writes the JSON answer and keeps a failing hook silent.
# Each hook sources this file.

# Runs a hook's main function and prints its output only when it ends with status 0.
# Any error, a missing tool or a timeout ends the hook with exit 0 and no output, which lets the call through.
hook_run() {
    local out
    out=$("$@" 2>/dev/null)
    [ $? -eq 0 ] || exit 0
    [ -z "$out" ] || printf '%s\n' "$out"
    exit 0
}

# Prints $1 as a JSON string, quotes included.
# Escapes the characters that JSON names and drops every other control character.
json_string() {
    local s=$1
    s=${s//\\/\\\\}
    s=${s//\"/\\\"}
    s=${s//$'\n'/\\n}
    s=${s//$'\t'/\\t}
    s=${s//$'\r'/\\r}
    s=${s//$'\b'/\\b}
    s=${s//$'\f'/\\f}
    s=${s//[[:cntrl:]]/}
    printf '"%s"' "$s"
}

# Prints each scalar of the JSON on stdin at or under the dotted path $1, as "<path><tab><value><NUL>".
# A string value comes decoded. An array index stands as a number in the path: tool_response.structuredPatch.0.lines.2
# Exits 1 when no scalar matches. Needs gawk.
json_scalars() {
    LC_ALL=C gawk -b -v want="$1" -v first=0 "$json_reader"
}

# Prints the scalar at the dotted path $1 of the JSON on stdin, decoded, with nothing after it.
# Exits 1 when the path holds no scalar.
json_get() {
    LC_ALL=C gawk -b -v want="$1" -v first=1 "$json_reader"
}

# Splits the JSON into tokens with one regex pass, since a walk by character runs in quadratic time on a large file body.
json_reader='
function hex(h,   i, n, c) {
    n = 0
    for (i = 1; i <= 4; i++) {
        c = index("0123456789abcdef", tolower(substr(h, i, 1)))
        if (c == 0) return -1
        n = n * 16 + c - 1
    }
    return n
}

function utf8(cp) {
    if (cp < 128) return sprintf("%c", cp)
    if (cp < 2048) return sprintf("%c%c", 192 + int(cp / 64), 128 + cp % 64)
    if (cp < 65536) return sprintf("%c%c%c", 224 + int(cp / 4096), 128 + int(cp / 64) % 64, 128 + cp % 64)
    return sprintf("%c%c%c%c", 240 + int(cp / 262144), 128 + int(cp / 4096) % 64, 128 + int(cp / 64) % 64, 128 + cp % 64)
}

# \001 holds an escaped backslash while the other escapes resolve: a raw control character cannot stand in a JSON string.
function decode(s,   out, cp, lo) {
    s = substr(s, 2, length(s) - 2)
    if (index(s, "\\") == 0) return s
    gsub(/\\\\/, "\001", s)
    gsub(/\\n/, "\n", s); gsub(/\\t/, "\t", s); gsub(/\\r/, "\r", s)
    gsub(/\\b/, "\b", s); gsub(/\\f/, "\f", s)
    gsub(/\\"/, "\"", s); gsub(/\\\//, "/", s)
    out = ""
    while (match(s, /\\u[0-9a-fA-F]{4}/)) {
        out = out substr(s, 1, RSTART - 1)
        cp = hex(substr(s, RSTART + 2, 4))
        s = substr(s, RSTART + 6)
        if (cp >= 55296 && cp < 56320 && match(s, /^\\u[dD][c-fC-F][0-9a-fA-F]{2}/)) {
            lo = hex(substr(s, 3, 4))
            cp = 65536 + (cp - 55296) * 1024 + (lo - 56320)
            s = substr(s, 7)
        }
        if (cp > 0) out = out utf8(cp)
    }
    s = out s
    gsub(/\001/, "\\", s)
    return s
}

function path(   d, p) {
    p = ""
    for (d = 1; d <= depth; d++) p = p (d > 1 ? "." : "") key[d]
    return p
}

BEGIN { RS = "^$" }

{
    n = patsplit($0, t, /"([^"\\]|\\.)*"|[][{}:,]|[^][{}:,"[:space:]]+/)
    depth = 0
    for (i = 1; i <= n; i++) {
        x = t[i]
        if (x == "{") { depth++; kind[depth] = "o"; key[depth] = ""; wantkey[depth] = 1; continue }
        if (x == "[") { depth++; kind[depth] = "a"; key[depth] = 0; continue }
        if (x == "}" || x == "]") { depth--; continue }
        if (x == ",") { if (kind[depth] == "o") wantkey[depth] = 1; else key[depth]++; continue }
        if (x == ":") continue
        if (kind[depth] == "o" && wantkey[depth]) { key[depth] = decode(x); wantkey[depth] = 0; continue }
        p = path()
        if (p != want && index(p, want ".") != 1) continue
        value = x ~ /^"/ ? decode(x) : x
        found = 1
        if (first) { printf "%s", value; exit }
        printf "%s\t%s%c", p, value, 0
    }
}

END { exit found ? 0 : 1 }
'

# Runs a command with a time limit of $1 seconds, where the timeout tool exists.
# A command past the limit ends with status 124.
with_timeout() {
    local limit=$1
    shift
    if command -v timeout >/dev/null; then
        timeout "$limit" "$@"
    else
        "$@"
    fi
}

# Prints advice for the fix hits in $1 that a rewrite tends to dodge, such as a dash turned into a spaced hyphen.
# The check reads a spaced hyphen alone, since people write it, so the advice has to come with the dash hit.
fix_advice() {
    case $1 in
    *" em-dash: "* | *" en-dash: "*)
        printf '%s' "A dash gives way to a period, a comma, a colon or a parenthesis. A spaced hyphen in its place breaks the same rule."
        ;;
    esac
}

# Path of the style check that the writing-style skill ships beside these hooks.
style_check="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/skills/writing-style/scripts/style-check.sh"
