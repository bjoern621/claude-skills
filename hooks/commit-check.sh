#!/usr/bin/env bash
# Holds each distinct git commit command once per session for a fact check.
# Running the same command again lets it through. A changed message gets held again.
# Denies every attempt whose message gets a fix hit from style-check.sh, whether held before or not.
# Reads the PreToolUse payload of a Bash call on stdin.
. "$(dirname "$0")/lib.sh" || exit 0

# Prints the message source of the first git commit in the shell command on stdin:
# "file<tab><path>" for -F or --file, "text<tab><message>" for one or more -m or --message.
# Exits 1 where the message stays unknown before the command runs: a $ or a backtick in a word, -F -, -C, -c, a template.
# A relative path comes back joined to the folder that a cd before the commit or git -C names.
commit_message_awk='
function flush() {
    if (inword) { nw++; w[nw] = cur; bad[nw] = unsafe; seg[nw] = nseg }
    cur = ""; inword = 0; unsafe = 0
}

function join(dir, p) {
    if (p ~ /^\//) return p
    return dir "/" p
}

BEGIN { RS = "^$" }

{
    cmd = $0; n = length(cmd); i = 1; nw = 0; nseg = 1
    cur = ""; inword = 0; unsafe = 0
    while (i <= n) {
        c = substr(cmd, i, 1)
        if (c == "\x27") {
            j = index(substr(cmd, i + 1), "\x27")
            if (j == 0) exit 1
            cur = cur substr(cmd, i + 1, j - 1); inword = 1; i += j + 1
            continue
        }
        if (c == "\"") {
            inword = 1; i++
            while (i <= n && (c = substr(cmd, i, 1)) != "\"") {
                if (c == "\\") {
                    d = substr(cmd, i + 1, 1)
                    if (d ~ /[\\"$`]/) { cur = cur d; i += 2; continue }
                    if (d == "\n") { i += 2; continue }
                }
                if (c == "$" || c == "`") unsafe = 1
                cur = cur c; i++
            }
            if (i > n) exit 1
            i++
            continue
        }
        if (c == "\\") {
            d = substr(cmd, i + 1, 1)
            if (d != "\n") { cur = cur d; inword = 1 }
            i += 2
            continue
        }
        if (c == " " || c == "\t") { flush(); i++; continue }
        if (c ~ /[;&|()\n]/) { flush(); nseg++; i++; continue }
        if (c == "<" || c == ">") { flush(); cur = c; inword = 1; unsafe = 1; i++; continue }
        if (c == "$" || c == "`") unsafe = 1
        cur = cur c; inword = 1; i++
    }
    flush()

    dir = cwd
    for (k = 1; k <= nw; k++) {
        first = k == 1 || seg[k - 1] != seg[k]
        if (!first) continue
        if (w[k] == "cd" && k + 1 <= nw && seg[k + 1] == seg[k] && !bad[k + 1]) { dir = join(dir, w[k + 1]); continue }
        start = k
        while (start <= nw && seg[start] == seg[k] && w[start] ~ /^[A-Za-z_][A-Za-z0-9_]*=/) start++
        if (start > nw || seg[start] != seg[k] || (w[start] != "git" && w[start] !~ /\/git$/)) continue
        gitdir = dir
        a = start + 1
        while (a <= nw && seg[a] == seg[k] && w[a] ~ /^-/) {
            if (w[a] == "-C") { gitdir = join(gitdir, w[a + 1]); a += 2; continue }
            if (w[a] == "-c") { a += 2; continue }
            a++
        }
        if (a > nw || seg[a] != seg[k] || w[a] != "commit") continue
        exit message(a + 1, seg[k], gitdir)
    }
    exit 1
}

function message(a, s, gitdir,   text, file, texts, opt, ch, p, arg) {
    texts = 0; file = ""
    for (; a <= nw && seg[a] == s; a++) {
        opt = w[a]
        if (opt == "--") break
        if (opt ~ /^(--message|--file)=/) {
            arg = substr(opt, index(opt, "=") + 1)
            if (bad[a]) return 1
            if (opt ~ /^--message/) text = text (texts++ ? "\n\n" : "") arg
            else file = arg
            continue
        }
        if (opt == "--message" || opt == "--file") {
            if (a + 1 > nw || seg[a + 1] != s || bad[a + 1]) return 1
            a++
            if (opt == "--message") text = text (texts++ ? "\n\n" : "") w[a]
            else file = w[a]
            continue
        }
        if (opt ~ /^--(reuse-message|reedit-message|template|fixup|squash)/) return 1
        if (opt ~ /^--(author|date|cleanup|trailer|pathspec-from-file)$/) { a++; continue }
        if (opt !~ /^-[^-]/) continue
        for (p = 2; p <= length(opt); p++) {
            ch = substr(opt, p, 1)
            if (ch ~ /[cCt]/) return 1
            if (ch ~ /[Su]/) break
            if (ch != "m" && ch != "F") continue
            arg = substr(opt, p + 1)
            if (arg == "") {
                if (a + 1 > nw || seg[a + 1] != s) return 1
                a++
                arg = w[a]
                if (bad[a]) return 1
            } else if (bad[a]) return 1
            if (ch == "m") text = text (texts++ ? "\n\n" : "") arg
            else file = arg
            break
        }
    }
    if (file != "" && texts) return 1
    if (file == "-") return 1
    if (file != "") { printf "file\t%s", join(gitdir, file); return 0 }
    if (texts) { printf "text\t%s", text; return 0 }
    return 1
}
'

# Prints the style-check hits on the commit message, the summary line dropped.
# Exits 1 where the message stays unknown or the check fails, 0 with no output for a clean message.
message_hits() {
    local cwd=$1 command=$2 source out rc
    source=$(printf '%s' "$command" | LC_ALL=C gawk -b -v cwd="$cwd" "$commit_message_awk") || return 1
    case $source in
    file$'\t'*)
        [ -f "${source#file$'\t'}" ] || return 1
        out=$(with_timeout 3 bash "$style_check" --as commit "${source#file$'\t'}")
        rc=$?
        ;;
    *)
        out=$(printf '%s\n' "${source#text$'\t'}" | with_timeout 3 bash "$style_check" --as commit)
        rc=$?
        ;;
    esac
    [ $rc -eq 0 ] && return 0
    [ $rc -eq 1 ] || return 1
    printf '%s\n' "$out" | grep -E '\[(fix|read): '
}

main() {
    set -u
    local payload command cwd session state_dir seen hash hits known fixes reads reason

    payload=$(cat)
    command=$(printf '%s' "$payload" | json_get tool_input.command) || exit 0

    local commit_re='(^|[^[:alnum:]_.-])git([[:space:]]+[^;&|[:space:]]+)*[[:space:]]+commit([[:space:]]|$)'
    [[ $command =~ $commit_re ]] || exit 0

    cwd=$(printf '%s' "$payload" | json_get cwd) || cwd=$PWD
    session=$(printf '%s' "$payload" | json_get session_id) || session=unknown
    session=${session//[^[:alnum:]_-]/}

    known=1
    hits=$(message_hits "$cwd" "$command") || known=0
    fixes=$(printf '%s\n' "$hits" | grep -F '[fix: ')
    reads=$(printf '%s\n' "$hits" | grep -F '[read: ')

    state_dir=${XDG_RUNTIME_DIR:-/tmp}/bjoern-commit-check
    mkdir -p "$state_dir" || exit 0
    seen=$state_dir/$session
    hash=$(printf '%s' "$command" | sha256sum | cut -d' ' -f1)

    if grep -qxF "$hash" "$seen" 2>/dev/null; then
        [ -n "$fixes" ] || exit 0
        reason="Commit denied: style-check.sh finds a fix hit in the message. Fix each hit below, then run the commit again. $(fix_advice "$fixes")
$fixes"
    else
        printf '%s\n' "$hash" >>"$seen"
        reason="Commit held once for a check, since a pushed message stays as written. Reread the subject and body against the staged diff. Check every claim about a tool, a state, an error or a term against its source: the tool's output, its docs or the code. Write a tool's state in the tool's own words. Fix the message where a claim fails, then run the commit again."
        if [ $known = 0 ]; then
            reason+=" Pipe the message through bash $style_check, then fix each hit or keep it where its rule allows the case."
        else
            [ -z "$fixes" ] || reason+="
style-check.sh finds these fix hits. The commit is denied until each one is gone. $(fix_advice "$fixes")
$fixes"
            [ -z "$reads" ] || reason+="
Read each of these hits against its rule, then fix it or keep it where the rule allows the case:
$reads"
        fi
    fi

    printf '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":%s}}\n' "$(json_string "$reason")"
}

hook_run main
