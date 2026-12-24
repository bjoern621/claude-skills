#!/usr/bin/env bash
# Pattern check for the writing-style rules that a match can find.
# Usage: style-check.sh [--as doc|commit|pr|code|ui|store] [--rule <id>[,<id> ...]] [--list] [file ...]
# No file or "-" reads stdin, as a commit message unless --as names another kind.
# Without --as, a file whose name gives no kind of text, such as data.json, README or notes.txt, passes unread.
# A hit marks a sentence to read against its rule. Reading settles it with a fix or the case that the rule allows.
set -uo pipefail
text_awk="$(dirname "${BASH_SOURCE[0]}")/lib/text.awk"

# One row per check: id | class | kinds of text | rule in the skill | pattern.
# fix: the match breaks the rule wherever it occurs. read: the match marks a candidate that reading settles.
# re: a gawk regex on the lowercased prose. case: the same on the prose as written.
# words: whole words and phrases, split by ", ". special: the awk program below runs the check.
# Kinds: doc (Markdown, reStructuredText), commit, pr (PR, MR, issue or wiki body), code (comments alone), ui (one string per line), store (one store listing per line).
rules=$(cat <<'EOF'
em-dash         | fix  | *                  | Punctuation                                | re:—
en-dash         | fix  | *                  | Punctuation                                | re:–
spaced-hyphen   | read | *                  | Punctuation                                | re:[ ]--?[ ]
box-drawing     | fix  | doc,commit,pr,ui,store | Punctuation                                | re:[─-╿]
curly-quote     | fix  | *                  | Punctuation                                | re:[‘’“”]
quote-pair      | fix  | *                  | German text (reference.md)                 | re:„[^“”]*”
de-apostrophe   | fix  | *                  | German text (reference.md)                 | case:\<[[:upper:]][[:alpha:]]*['’]s [[:upper:]]
de-decimal      | read | *                  | German text (reference.md)                 | re:\<[0-9]+[.][0-9][0-9]?\>
de-calque       | fix  | *                  | German text (reference.md)                 | words:am ende des tages, am ende vom tag
de-anglicism    | read | *                  | German text (reference.md)                 | re:\<(macht|machen|machte|machten) sinn\>|\<sinn mach(t|en|te|ten)\>|\<einmal mehr\>|\<in (1[89]|20)[0-9][0-9]\>
nested-parens   | read | *                  | Punctuation                                | re:\([^()]*\(
comma-and       | read | *                  | One point per sentence                     | re:, (and|or|but)\>
semicolon       | read | doc,commit,pr,code | One point per sentence                     | re:;
copula          | read | *                  | Say what the thing does                    | words:is a, is an, is the, are the, are a, serves as, act as, acts as, is what, are what, ist ein, ist eine, ist der, ist die, ist das, sind die, dient als, fungiert als
paired-negation | read | *                  | State the fact and stop                    | re:, (not|never|nicht|nie)\>|\<(rather than|instead of|sondern|anstatt|statt)\>|\<not [^.;:!?]+\<but\>
long-sentence   | read | doc,commit,pr,ui,store | One point per sentence                     | special
inflated        | read | doc,commit,pr,code,ui | Plain words for a reader outside the field | words:leverage, leverages, leveraged, leveraging, utilize, utilizes, utilized, utilizing, utilization, robust, robustly, seamless, seamlessly, streamline, streamlines, streamlined, facilitate, facilitates, empower, empowers, enhance, enhances, enhanced, comprehensive, cutting-edge, state-of-the-art, best-in-class, world-class, powerful, elegant, elegantly, delve, delves, crucial, pivotal, paramount, holistic, synergy, paradigm, myriad, plethora, tapestry, testament, unlock the power, unlock the full, unlocks the power, unlocks the full, unlocks new, unleash, foster, fosters, bolster, bolsters, elevate, elevates, showcase, showcases, embark, endeavor, meticulous, meticulously, intricate, nuanced, vibrant, game-changer, game-changing, supercharge, effortless, effortlessly, easily, straightforward, blazing, blazingly, revolutionize, transformative, actionable, in order to, a wide range of, a variety of, numerous, plays a key role, plays a crucial role, ever-evolving, nahtlos, umfassend, leistungsstark, zahlreiche, vielfältig
scaffolding     | read | *                  | Plain words for a reader outside the field | words:note that, please note, it's worth noting, it is worth noting, worth mentioning, it's important to, it is important to, it should be noted, keep in mind, bear in mind, at its core, in essence, in summary, to summarize, in conclusion, simply put, in other words, as mentioned, as noted above, as described above, needless to say, when it comes to, at the end of the day, first and foremost, a tempting approach would be, you might think, to be clear, let's, here's how, here's why, here's what, the key takeaway, the bottom line, beachte, beachten sie, hinweis:, es ist wichtig, im wesentlichen, letztendlich
filler          | read | *                  | Plain words for a reader outside the field | words:basically, really, actually, essentially, literally, eigentlich
noun-verb       | read | *                  | Plain words for a reader outside the field | re:\<zur verfügung\>|\<zum einsatz\>|\<in anspruch\>|\<verwendung (find|fand|gefunden)|\<(findet|finden|fand|fanden)\>[^.!?;:]{0,60}\<verwendung\>|\<(verfügt|verfügen|verfügte) über\>|\<(stellt|stellen|stellte)\>[^.!?;:]{0,60}\<dar\>|\<(bildet|bilden) das herzstück
all-caps        | read | *                  | Plain words for a reader outside the field | case:\<(NOT|NO|NEVER|ALWAYS|MUST|SHOULD|ONLY|ALL|EVERY|ANY|DO|DON'T|IMPORTANT|CRITICAL|WARNING|NOTE|REQUIRED|NICHT|NIE|IMMER|KEIN|KEINE|NUR)\>
bold            | read | doc,commit,pr      | Plain words for a reader outside the field | special
emoji           | fix  | *                  | Plain words for a reader outside the field | re:([🀀-🯿]|[☀-➿]|[⬀-⯿])+
well            | read | *                  | Plain words for a reader outside the field | re:\<well\>
hedge           | read | *                  | Tells that no rule names (reference.md)    | words:probably, presumably, perhaps, maybe, might, possibly, likely, seems, seem to, appears to, i think, i believe, (not checked), (unverified), wahrscheinlich, vermutlich, vielleicht, eventuell, möglicherweise, hopefully, should fix, should now, should work, should resolve, should help, should be fixed, hoffentlich, sollte jetzt, sollte nun
restriction     | read | *                  | Cut a restriction that narrows nothing     | words:only, just, simply, merely, nur, lediglich, bloß
figurative      | read | doc,commit,pr,code | Say what the thing does                    | re:\<(holds?|sits?|lands?|carry|carries|stays?|lives?|stands?|sitzt|landet|trägt|lebt|steht)\>
so-connective   | read | *                  | Let a fact stand alone                     | re:, so\>|(^[ \t]*|[.!?] )so\>|\<(thus|hence|therefore|which means|this means|that means|daher|deshalb|somit|folglich)\>
participle      | read | *                  | Let a fact stand alone                     | re:, (improving|ensuring|making|allowing|enabling|providing|reducing|increasing|keeping|leading to|resulting in|giving|helping|preventing|avoiding|highlighting|reflecting|underscoring|contributing|fostering|creating)\>
time-word       | read | doc,code,ui,store  | Describe what stands                       | words:now, newly, currently, recently, soon, previously, formerly, used to, for now, at the moment, going forward, jetzt, aktuell, derzeit, momentan, kürzlich, bald, inzwischen, mittlerweile, bisher
there-is-no     | read | *                  | Describe what stands                       | re:\<there (is|are|was|were) no\>|\<es gibt kein
location        | read | *                  | Form (comments.md)                         | re:\<lines? [0-9]+\>|\.(go|ts|tsx|js|jsx|py|rs|cs|java|kt|swift|c|h|cpp|rb|sh|nix|md|ya?ml|json|toml|axaml):[0-9]+\>|#l[0-9]+\>
todo            | fix  | code               | What earns a comment (comments.md)         | case:\<(TODO|FIXME|XXX|HACK)\>
two-sentences   | read | doc,commit         | Line breaks                                | special
title-case      | read | doc                | Tells that no rule names (reference.md)    | special
prose-run       | read | doc                | Diagrams, lists and tables (docs.md)       | special
transition      | read | doc,commit,pr      | Tells that no rule names (reference.md)    | re:(^[ \t]*|[.!?] )(additionally|furthermore|moreover|in addition|importantly|interestingly|notably|ultimately|overall|that said|außerdem|darüber hinaus|zudem|des weiteren|ferner|zusätzlich|zusammenfassend|abschließend)\>
self-answer     | read | *                  | Tells that no rule names (reference.md)    | re:\? (because|since|weil)\>
chat-leftover   | fix  | *                  | Tells that no rule names (reference.md)    | words:certainly, i hope this helps, hope this helps, happy to help, great question, oaicite, as an ai, i'd be happy
chat-phrase     | read | *                  | Tells that no rule names (reference.md)    | words:here is the, here is a, here is your, here's the, here's a, here's your, let me know, feel free to, absolutely, of course
exclaim         | read | doc,commit,pr,code | Tells that no rule names (reference.md)    | re:[[:alnum:])]!( |$)
invisible       | fix  | *                  | Tells that no rule names (reference.md)    | re:[\u200b-\u200d\u2060\ufeff\u00ad]
self-reference  | read | commit,pr          | Tells that no rule names (reference.md)    | words:this commit, this change, this patch, this pr, this pull request, this mr, this merge request, dieser commit, diese änderung
test-scoreboard | read | commit,pr          | Tells that no rule names (reference.md)    | re:\<all ([0-9]+ )?((unit|integration|e2e) )?(tests|checks|specs) (pass|passed|passing|are passing|are green|green)\>|\<[0-9]+ ((unit|integration|e2e) )?(tests|checks|specs) (pass|passed|passing)\>|\<[0-9]+/[0-9]+ ((tests|checks) )?(pass|passed|passing)\>|\<alle ([0-9]+ )?tests (laufen|sind grün|grün|bestanden)\>
unquantified    | read | commit,pr          | Tells that no rule names (reference.md)    | words:significantly, dramatically, drastically, greatly, substantially, considerably, vastly, massively, much faster, much better, improves performance, improved performance, better performance, performance improvements, more efficient, more performant, deutlich, erheblich, wesentlich
announce-heading | read | doc                | Tells that no rule names (reference.md)    | re:^[ \t]*(conclusion|in conclusion|in summary|final thoughts|closing thoughts|wrapping up|the bottom line|key takeaways|key benefits|why (this|it) matters|let's [[:alpha:]]+|here's [[:alpha:]]+|fazit|abschließende gedanken)\>[^[:alnum:]]*$
count-lead-in   | read | doc,commit,pr      | Tells that no rule names (reference.md)    | re:^[^[:alnum:]]*(two|three|four|five|six|seven|zwei|drei|vier|fünf|sechs)( (key|main|major|core|big|simple|important|wichtige|zentrale))? [[:alpha:]]+(s|e|en|n)\>[^.!?]*:[ \t]*$
despite         | fix  | doc,commit,pr      | Tells that no rule names (reference.md)    | re:\<despite (these|those|the|its|their|this|such|all|some|any) ([[:alpha:]]+ )?(challenges|limitations|issues|drawbacks|setbacks|difficulties|hurdles|obstacles|shortcomings|concerns)\>|\<trotz (dieser|der|aller|ihrer|seiner) ([[:alpha:]]+ )?(herausforderungen|einschränkungen|schwierigkeiten|hürden)\>
padding         | read | doc,commit,pr      | Plain words for a reader outside the field | words:various, respective, a number of, a wide variety of, a range of, diverse, diversen, vielfältige, vielfältigen
negation-run    | read | doc,commit,pr      | Tells that no rule names (reference.md)    | special
rhythm          | read | doc,pr             | Tells that no rule names (reference.md)    | special
ui-punctuation  | fix  | ui                 | Shape (interface.md)                       | re:[;!]
store-semicolon | fix  | store              | Shape (interface.md)                       | re:;
problem-word    | read | ui,store           | Words (interface.md)                       | words:error, failed, invalid, illegal, fatal
reader-name     | read | ui,store           | Voice (interface.md)                       | words:the user, the customer, we, our, us, i, this app
EOF
)

usage() {
    printf 'Usage: style-check.sh [--as doc|commit|pr|code|ui|store] [--rule <id>[,<id> ...]] [--list] [file ...]\n' >&2
    exit 2
}

as=""
only=""
list=0
files=()
while [ $# -gt 0 ]; do
    case $1 in
    --as) [ $# -ge 2 ] || usage; as=$2; shift 2 ;;
    --rule) [ $# -ge 2 ] || usage; only=$2; shift 2 ;;
    --list) list=1; shift ;;
    -h | --help) usage ;;
    -) files+=("-"); shift ;;
    -*) usage ;;
    *) files+=("$1"); shift ;;
    esac
done
[ ${#files[@]} -gt 0 ] || files=("-")

case $as in
"" | doc | commit | pr | code | ui | store) ;;
*) printf 'style-check: --as takes doc, commit, pr, code, ui or store, not %s\n' "$as" >&2; exit 2 ;;
esac

if ! command -v gawk >/dev/null; then
    printf 'style-check: needs gawk\n' >&2
    exit 2
fi

if [ "$list" = 1 ]; then
    printf '%s\n' "$rules" | awk -F' *[|] *' '{ printf "%-16s %-5s %-23s %s\n", $1, $2, $3, $4 }'
    exit 0
fi

# Prints the comment markers of a source file and nothing for prose.
comment_style() {
    local base=${1##*/}
    case $base in
    Dockerfile* | Makefile | GNUmakefile | Taskfile | .gitignore | .env*) echo hash; return ;;
    esac
    case ${base##*.} in
    c | h | cc | cpp | hpp | cs | java | js | jsx | ts | tsx | mjs | cjs | go | rs | swift | kt | kts | scala | dart | php | groovy | gradle | proto | zig | jsonc | json5 | scss | less) echo slash ;;
    css) echo block ;;
    sh | bash | zsh | fish | rb | pl | yaml | yml | toml | conf | cfg | ini | tf | r | ps1 | mk | cmake | nu) echo hash ;;
    nix) echo hash,block ;;
    py) echo hash,docstring ;;
    html | htm | xml | axaml | xaml | svg | plist) echo html ;;
    vue | svelte) echo html,slash ;;
    lua | sql | hs | elm) echo dash ;;
    esac
}

# Prints the kind of a text, or nothing for a file of data or without text, such as JSON, a log, a lock file or an image.
kind_of() {
    if [ -n "$as" ]; then echo "$as"; return; fi
    [ "$1" = - ] || LC_ALL=C gawk -b 'BEGIN { RS = "^$" } { exit index($0, "\0") > 0 }' "$1" || return 0
    case $1 in
    - | *COMMIT_EDITMSG | *MERGE_MSG | *TAG_EDITMSG | *SQUASH_MSG | *.msg) echo commit ;;
    *.md | *.markdown | *.mdx | *.rst) echo doc ;;
    *) [ -z "$(comment_style "$1")" ] || echo code ;;
    esac
}

export STYLE_CHECK_RULES=$rules

# Reads one text and prints a line per hit: file:line:col id: excerpt [class: rule].
check() {
    LC_ALL=C.UTF-8 gawk -v kind="$1" -v style="$2" -v name="$3" -v only="$only" -v changelog="$5" -v path="$4" -f "$text_awk" -e '
    function xs(n,   s) { s = sprintf("%" n "s", ""); gsub(/ /, "x", s); return s }

    # Returns the width of a bold lead sentence that opens a line or a bullet, such as "**Claim first, reason after.**", or 0.
    function bold_lead(s) {
        return match(s, /^[ \t]*([-*+][ \t]+|[0-9]+[.)][ \t]+)?\*\*[^*]+[.!?]\*\*/) ? RLENGTH : 0
    }

    # Tells whether the bold span of width n at column at in s takes a shape that people write by hand:
    # a label opening an item ("- **Cache**: ...", "**Deployment:** ...", "**Derives** (...)"), a warning word such as **Note**,
    # the text of a link and a step of a menu path ("**View** > **Tool Windows**").
    function bold_allowed(s, at, n,   before, after, word) {
        before = substr(s, 1, at - 1)
        after = substr(s, at + n)
        word = tolower(substr(s, at + 2, n - 4))
        if (word ~ /^(note|warning|important|caution|tip|hinweis|achtung|wichtig|warnung)[:.!]?$/) return 1
        if (before ~ /\[$/) return 1
        if (before ~ /> $/ || after ~ /^ >/) return 1
        return before ~ /^[ \t]*(>[ \t]*)*([-*+][ \t]+|[0-9]+[.)][ \t]+)?(\[[ xX]\][ \t]+)?$/ && (word ~ /:$/ || after ~ /^([ \t]*:|[ \t]+[-–—][ \t]|[ \t]+\()/)
    }

    # Splits masked prose into sentences as sentences() does.
    # A masked span such as code reads as a capital there, since the text that it hides opens with a backtick or a quote.
    function prose_sentences(s, from, to,   out) {
        out = ""
        while (match(s, /xxx+/)) {
            out = out substr(s, 1, RSTART - 1) toupper(substr(s, RSTART, RLENGTH))
            s = substr(s, RSTART + RLENGTH)
        }
        return sentences(out s, from, to)
    }

    # Replaces every match of re in s by x or by spaces, keeping each column in place.
    function mask(s, re, fill,   out, len) {
        out = ""
        while (match(s, re)) {
            len = RLENGTH
            out = out substr(s, 1, RSTART - 1) (fill == "x" ? xs(len) : blank(len))
            s = substr(s, RSTART + len)
        }
        return out s
    }

    function escape(w) { gsub(/[][\\.^$*+?(){}|\/]/, "\\\\&", w); return w }

    function load(   row, n, i, f, fields, pattern, words, w, k, wanted) {
        n = split(ENVIRON["STYLE_CHECK_RULES"], rows, "\n")
        if (only != "") {
            k = split(only, wanted, ",")
            for (i = 1; i <= k; i++) want[trim(wanted[i])] = 1
        }
        count = 0
        for (i = 1; i <= n; i++) {
            row = rows[i]
            if (row ~ /^[ \t]*$/) continue
            for (f = 1; f <= 4; f++) {
                match(row, /[ \t]*[|][ \t]*/)
                fields[f] = substr(row, 1, RSTART - 1)
                row = substr(row, RSTART + RLENGTH)
            }
            known[fields[1]] = 1
            if (only != "" && !(fields[1] in want)) continue
            if (fields[3] != "*" && ("," fields[3] ",") !~ ("," kind ",")) continue
            count++
            id[count] = fields[1]; class[count] = fields[2]; rule[count] = fields[4]
            pattern = row
            if (pattern ~ /^words:/) {
                k = split(substr(pattern, 7), words, ", ")
                w = ""
                for (f = 1; f <= k; f++) w = w (f > 1 ? "|" : "") escape(words[f])
                type[count] = "words"
                regex[count] = "(^|[^[:alnum:]_])(" w ")([^[:alnum:]_]|$)"
            } else if (pattern ~ /^(re|case):/) {
                type[count] = substr(pattern, 1, index(pattern, ":") - 1)
                regex[count] = substr(pattern, index(pattern, ":") + 1)
            } else {
                type[count] = pattern
            }
        }
        for (w in want) if (!(w in known)) { printf "style-check: no rule %s\n", w > "/dev/stderr"; exit 2 }
    }

    # Counts the German and the English function words of a line into de_words and en_words.
    # Words that both languages use, such as "die", "in" and "an", count for neither.
    # A word with an umlaut or ß counts as German, for a short subject such as "Routes geändert".
    function tally(s,   n, i, w, parts) {
        de_words = 0; en_words = 0
        n = split(tolower(s), parts, /[^[:alpha:]]+/)
        for (i = 1; i <= n; i++) {
            w = parts[i]
            if (w ~ /^(der|das|und|ist|nicht|mit|für|eine|einen|einem|einer|ein|dem|den|des|sich|auch|wird|werden|sind|zu|von|im|auf|bei|oder|wenn|dass|als|nach|noch|aber|wie|kein|keine|über|durch|ich|du|wir|sie|es)$/ || w ~ /[äöüß]/) de_words++
            else if (w ~ /^(the|and|is|not|with|for|of|to|that|this|are|be|it|on|or|by|from|as|when|you|we|they|can|its|has|have)$/) en_words++
        }
    }

    BEGIN {
        load()
        # A text counts as German where its German function words outnumber its English ones.
        de_file = 0
        while ((getline l < path) > 0) { tally(l); de_file += de_words - en_words }
        close(path)
        de_file = de_file > 0
        limit = kind == "ui" || kind == "store" ? 25 : 30
        fence = 0; front = 0; html = 0; block = ""; text = ""; sample = 0; stop = 0; plain = 0
    }

    # Returns the comment text of a code line, every other column turned to a space.
    # A block comment and a string over several lines continue into the next line.
    function comments(line,   out, i, n, c, q, e, rest) {
        out = ""; i = 1; n = length(line); q = ""
        while (i <= n) {
            if (block != "" || text != "") {
                rest = substr(line, i)
                e = index(rest, block != "" ? block : text)
                if (e == 0) { out = out (block != "" ? rest : blank(length(rest))); break }
                out = out (block != "" ? substr(rest, 1, e - 1) : blank(e - 1)) blank(length(block text))
                i += e - 1 + length(block text)
                block = ""; text = ""
                continue
            }
            c = substr(line, i, 1)
            if (q != "") {
                out = out " "
                if (c == "\\") { out = out " "; i += 2; continue }
                if (c == q) q = ""
                i++
                continue
            }
            if (substr(line, i, 3) == "\"\"\"" || (style ~ /docstring/ && substr(line, i, 3) == "'\'''\'''\''")) {
                if (style ~ /docstring/) block = substr(line, i, 3)
                else text = "\"\"\""
                out = out blank(3); i += 3; continue
            }
            if (style ~ /slash/ && substr(line, i, 2) == "//" && substr(line, i - 1, 1) != ":") {
                rest = substr(line, i + 2); match(rest, /^[\/!]*/)
                return directive(out blank(2 + RLENGTH), substr(rest, RLENGTH + 1))
            }
            if (style ~ /slash|block/ && substr(line, i, 2) == "/*") {
                block = "*/"; out = out blank(2); i += 2; continue
            }
            if (style ~ /hash/ && c == "#" && (i == 1 || substr(line, i - 1, 1) ~ /[ \t]/) && !(FNR == 1 && substr(line, i, 2) == "#!")) {
                rest = substr(line, i); match(rest, /^#+/)
                return directive(out blank(RLENGTH), substr(rest, RLENGTH + 1))
            }
            if (style ~ /html/ && substr(line, i, 4) == "<!--") {
                block = "-->"; out = out blank(4); i += 4; continue
            }
            if (style ~ /dash/ && substr(line, i, 2) == "--") {
                return directive(out blank(2), substr(line, i + 2))
            }
            # A backtick quotes in a language of slash comments alone, since a shell pattern such as '\''^```'\'' holds them inside single quotes.
            if (c == "\"" || (c == "'\''" && style !~ /hash/) || (c == "`" && style ~ /slash/)) q = c
            out = out " "
            i++
        }
        if (q == "`") text = "`"
        # A block comment line keeps its text, the leading star of its gutter dropped.
        if (match(out, /^[ \t]*\*+/)) out = blank(RLENGTH) substr(out, RLENGTH + 1)
        return directive("", out)
    }

    # Blanks a linter or compiler directive, keeping the reason that follows its " -- ".
    function directive(lead, body,   e) {
        if (body !~ /^[ \t*]*(eslint|@ts-|prettier-ignore|biome-ignore|stylelint-|noqa|nolint|shellcheck|istanbul|c8 |#?(end)?region|pragma|type: *ignore|@vite-|<reference|ReSharper|NOSONAR)/) return lead body
        e = index(body, " -- ")
        if (e == 0) return lead blank(length(body))
        return lead blank(e + 3) substr(body, e + 4)
    }

    # Returns the words around a hit: three before it, the hit and six after it.
    function excerpt(s, start, len,   left, right, out) {
        left = substr(s, 1, start - 1)
        match(left, /([^ \t]+[ \t]+){0,3}[^ \t]*$/)
        left = substr(left, RSTART)
        right = substr(s, start + len)
        match(right, /^[^ \t]*([ \t]+[^ \t]+){0,6}/)
        right = substr(right, 1, RLENGTH)
        out = left substr(s, start, len) right
        gsub(/[ \t]+/, " ", out)
        out = trim(out)
        if (length(out) > 100) out = substr(out, 1, 97) "..."
        return out
    }

    function hit(r, start, len) { report(r, FNR, start, excerpt(view, start, len)) }

    # Keeps a hit until the end of the text, since a check over a paragraph reports at its first line after reading its last.
    function report(r, at, start, text) {
        found[++nfound] = sprintf("%09d %06d %s:%d:%d %s: %s [%s: %s]", at, start, name, at, start, id[r], text, class[r], rule[r])
    }

    function flush(   i) {
        asort(found)
        for (i = 1; i <= nfound; i++) print substr(found[i], 18)
    }

    function wordcount(s,   parts, n, i, w) {
        n = split(s, parts, /[ \t]+/)
        for (i = 1; i <= n; i++) if (parts[i] ~ /[[:alnum:]]/) w++
        return w + 0
    }

    # Reports a paragraph of 8 or more sentences whose lengths vary less than a quarter of their mean, at its first line.
    function rhythm(   n, m, i, from, to, len, sum, mean, v, w) {
        m = prose_sentences(para, from, to)
        n = 0
        for (i = 1; i <= m; i++) if ((w = wordcount(substr(para, from[i], to[i] - from[i] + 1))) > 0) len[++n] = w
        if (n >= 8) {
            sum = 0
            for (i = 1; i <= n; i++) sum += len[i]
            mean = sum / n; v = 0
            for (i = 1; i <= n; i++) v += (len[i] - mean) ^ 2
            if (sqrt(v / n) < 0.25 * mean) report(para_rule, para_first, para_col, sprintf("%d sentences of %.0f words on average", n, mean))
        }
        para = ""
    }

    # Answers whether a verb such as "holds" or "lives" takes a thing as its subject, where the mechanism verb would say what it does.
    # A person, an imperative, a noun ("on hold", "the land") and a compound ("stand-alone") pass. "live", "lebt" and "steht" count before a place alone: "the rule lives in X", where "steht fest" passes.
    # A person in a relative clause on a noun leaves the noun as the subject: "A step that the reader takes stands in X" counts.
    # "Check that you hold the lock" passes, since no article opens the noun before "that".
    # An adverb or a modal between the person and the verb keeps the person as the subject: "the lock that you still hold" passes.
    function figurative(verb, before, after,   person, relative) {
        person = "(i|we|you|they|he|she|who|people|person|users?|readers?|someone|anyone|everyone|nobody|teams?|developers?|members?|guests?|customers?|ich|du|er|wir|ihr|man|jemand)"
        relative = before ~ ("\\<(a|an|the|each|every|any) [[:alpha:]]+ (that|which) ((the|a|an) )?" person " [[:alpha:]]+ $") && before !~ /\<(still|always|already|never|also|often|only|just|must|can|cannot|may|might|should|will|would|could|do|does|did) $/
        if (before ~ /(^[ \t]*(([-*+]|[0-9]+[.)])[ \t]+)?|[.!?:;][ \t]+)$/) return 0
        if (after ~ /^-/) return 0
        if (before ~ ("\\<" person "( [[:alpha:]]+)? $") && !relative) return 0
        if (before ~ /\<(a|an|the|on|this|that|its|their|no|any|each|every|of|to|ein|eine|einen|der|die|das|den)\> $/ && verb !~ /^(stays|carries|sits|holds|lands|stands|sitzt|landet|trägt|lebt|steht)$/) return 0
        if (verb ~ /^lives?$/) return before !~ /\<(go|goes|went|going|gone|is|are|be|been)\> $/ && after ~ /^ (in|inside|at|on|under|beside|next|with|alongside|there|here|outside|within|behind)\>/
        if (verb == "lebt") return after ~ /^ (in|im|bei|unter|neben|hinter)\>/
        if (verb == "steht") return after ~ /^ (in|im|auf|bei|unter|neben|hinter)\>/
        return 1
    }

    # Answers whether a match counts as a hit, false for a case that its rule allows.
    function counts(r, start, len,   before, after, word) {
        before = substr(lc, 1, start - 1)
        after = substr(lc, start + len)
        if (id[r] ~ /^de-/ && !de) return 0
        # "Let'\''s Encrypt" names a product.
        if (id[r] == "de-apostrophe") return substr(lc, start, 4) !~ /^let.$/
        # A version, a section number, a time ("14.30 Uhr") and the last part of a dotted number keep their point.
        if (id[r] == "de-decimal") return before !~ /(\<v|version|kapitel|abschnitt|§|[0-9][.]) ?$/ && after !~ /^([.][0-9]| ?uhr\>)/
        if (id[r] == "well") return before !~ /(^|[^[:alnum:]])as $/
        if (id[r] == "so-connective") return after !~ /^ that\>/
        if (id[r] == "en-dash") return !(before ~ /[0-9]$/ && after ~ /^[0-9]/)
        if (id[r] == "curly-quote") return line !~ /[„‚]/
        if (id[r] == "todo") return after !~ /^\(/
        # A minus before a number and a separator between two names ("Kapitel 2 - Styling", "True Shadow - UI Glow") pass, since neither replaces a dash.
        if (id[r] == "spaced-hyphen") return before ~ /[^ \t]$/ && after ~ /^[^ \t0-9]/ && !(substr(prose, 1, start - 1) ~ /(^|[^[:alnum:]])([[:upper:]][[:alnum:]]*|[0-9]+)$/ && substr(prose, start + len) ~ /^[[:upper:]]/)
        if (id[r] == "copula") return !table
        if (id[r] == "announce-heading") return heading
        if (id[r] == "figurative") return figurative(substr(lc, start, len), before, after)
        if (id[r] == "scaffolding" && substr(lc, start, len) == "note that") return before ~ /(^|[.!?:])[ \t]*$/
        if (id[r] == "scaffolding" && substr(lc, start, len) == "let'\''s") return after !~ /^ encrypt\>/
        if (id[r] == "time-word") return !changelog && !(substr(lc, start, len) == "soon" && before ~ /(^|[^[:alnum:]])as $/)
        return 1
    }

    function scan(r, s,   pos, cur, start, len, m) {
        pos = 1
        while (pos <= length(s)) {
            cur = blank(pos - 1) substr(s, pos)
            if (type[r] == "words") {
                if (!match(cur, regex[r], m)) break
                start = m[2, "start"]; len = m[2, "length"]
            } else {
                if (!match(cur, regex[r])) break
                start = RSTART; len = RLENGTH
                if (regex[r] ~ /^\(\^/)
                    while (len > 1 && substr(cur, start, 1) ~ /[ \t.!?]/) { start++; len-- }
            }
            if (len < 1) len = 1
            if (counts(r, start, len)) hit(r, start, len)
            pos = start + len
        }
    }

    function special(r,   s, start, word, parts, n, i, upper, lower, w, from, to, lead) {
        if (id[r] == "bold") {
            if (prose ~ /^[ \t]*\*\*[^*]+\*\*[ \t]*$/) return
            s = prose
            if (n = bold_lead(s)) s = blank(n) substr(s, n + 1)
            start = 0
            while (match(substr(s, start + 1), /\*\*[^*]+\*\*/)) {
                start += RSTART
                n = RLENGTH
                if (!bold_allowed(s, start, n)) { hit(r, start, n); return }
                start += n - 1
            }
            return
        }
        if (id[r] == "two-sentences") {
            if (heading || table) return
            # A bold lead sentence may share its line with the sentence that it leads.
            lead = bold_lead(prose)
            n = prose_sentences(prose, from, to)
            w = 0
            for (i = 1; i <= n; i++) {
                if (substr(prose, from[i], to[i] - from[i] + 1) !~ /[[:alnum:]]/) continue
                if (w && to[w] != lead) { match(substr(prose, from[w], to[w] - from[w] + 1), /[.!?][.!?)\]"'\''*_`]*$/); hit(r, from[w] + RSTART - 1, 1); return }
                w = i
            }
            return
        }
        if (id[r] == "long-sentence") {
            if (heading || table) return
            n = prose_sentences(prose, from, to)
            for (i = 1; i <= n; i++) {
                s = substr(prose, from[i], to[i] - from[i] + 1)
                if (wordcount(s) > limit) { hit(r, from[i] + match(s, /[^ \t]/) - 1, 1); return }
            }
            return
        }
        # Counts plain lines across blank lines. A heading, a list, a table, a fence or any indented or marked line ends the run.
        if (id[r] == "prose-run") {
            if (heading || table || view ~ /^[ \t]/ || view ~ /^([-*+]|[0-9]+[.)])[ \t]/ || view ~ /^(>|<|!\[|\[!\[)/) { plain = 0; return }
            if (++plain == 3) hit(r, match(view, /[^ \t]/), 1)
            return
        }
        # Gathers the lines of a paragraph. A blank line, a heading, a table, a list item and any skipped line end it. A PR body takes one paragraph per line.
        if (id[r] == "rhythm") {
            para_rule = r
            if (para != "" && (FNR != para_last + 1 || heading || table || item || kind == "pr")) rhythm()
            if (heading || table || item || view ~ /^[ \t]*(<|!\[|\[!\[|\[[^]]+\]:)/) return
            if (para == "") { para_first = FNR; para_col = match(prose, /[^ \t]/) }
            para = para " " prose
            para_last = FNR
            return
        }
        # Marks the second of two short sentences in a row that open on a negation: "No setup. No config."
        if (id[r] == "negation-run") {
            if (neg_last != FNR - 1 || heading || table || item) neg_run = 0
            neg_last = FNR
            if (heading || table || item) return
            n = prose_sentences(prose, from, to)
            for (i = 1; i <= n; i++) {
                s = substr(lc, from[i], to[i] - from[i] + 1)
                if (s !~ /[[:alnum:]]/) continue
                if (s ~ /^[ \t]*(no|not|never|nothing|none|nor|nicht|kein|keine|keinen|keiner|nie|nichts)\>/ && wordcount(s) <= 5) {
                    if (++neg_run == 2) hit(r, from[i] + match(s, /[^ \t]/) - 1, 1)
                } else neg_run = 0
            }
            return
        }
        if (id[r] == "title-case") {
            # A German heading capitalises its nouns.
            if (!heading || de) return
            n = split(trim(prose), parts, /[ \t]+/)
            upper = 0; lower = 0
            for (i = 2; i <= n; i++) {
                w = parts[i]
                gsub(/[^[:alpha:]]/, "", w)
                if (w ~ /^[[:upper:]][[:lower:]]+$/) upper++
                else if (w ~ /^[[:lower:]]+$/) lower++
            }
            if (upper >= 1 && lower == 0) hit(r, match(prose, /[^ \t]/), 1)
        }
    }

    {
        line = $0
        sub(/\r$/, "", line)
        # A byte order mark may open a file.
        if (FNR == 1) sub(/^\ufeff/, "", line)
        heading = 0; table = 0; item = 0
        if (stop) next

        if (kind == "code") {
            view = comments(line)
            if (view ~ /^[ \t]*(```|~~~)/) { fence = !fence; next }
            if (fence) next
            if (sample) { if (view ~ /<\/code>/) sample = 0; next }
            if (view ~ /<code>/ && view !~ /<\/code>/) { sample = 1; next }
        } else {
            if (kind == "commit") {
                if (line ~ /^# -+ >8 -+$/) { stop = 1; next }
                if (line ~ /^#/) next
                if (line ~ /^[[:alpha:]]+(-[[:alpha:]]+)+: /) next
            }
            if (kind == "doc" && FNR == 1 && line == "---") { front = 1; next }
            if (front) { if (line == "---") front = 0; next }
            if (line ~ /^[ \t]*(```|~~~)/) { fence = !fence; plain = 0; next }
            if (fence) next
            if (html) { if (line ~ /-->/) html = 0; next }
            if (line ~ /<!--/ && line !~ /-->/) { html = 1; plain = 0; next }
            if (line ~ /^(    |\t)/ && line !~ /^[ \t]*([-*+]|[0-9]+[.)])[ \t]/) { plain = 0; next }
            if ((kind == "ui" || kind == "store") && line ~ /^[ \t]*$/) next
            view = mask(line, "<!--.*-->", " ")
            heading = kind == "doc" && view ~ /^#{1,6} /
            table = view ~ /^[ \t]*\|/
            item = view ~ /^[ \t]*(>[ \t]*)*([-*+]|[0-9]+[.)])[ \t]/
            if (table && view ~ /^[ \t|:-]+$/) next
        }

        prose = view
        prose = mask(prose, "``[^`]+``|`[^`]+`", "x")
        prose = mask(prose, "\"[^\"]*\"", "x")
        prose = mask(prose, "https?://[^ \t)>\\]]+", "x")
        prose = mask(prose, "\\]\\([^)]*\\)", " ")
        prose = mask(prose, "</?[[:alpha:]!][^>]*>", " ")
        prose = mask(prose, "&#?[[:alnum:]]+;", "x")
        if (match(prose, /^[ \t]*(>[ \t]*)*([-*+]|[0-9]+[.)])?[ \t]+/))
            prose = blank(RLENGTH) substr(prose, RLENGTH + 1)
        if (heading && match(prose, /^#+/)) prose = blank(RLENGTH) substr(prose, RLENGTH + 1)
        if (table) gsub(/[|]/, " ", prose)
        if (prose ~ /^[ \t]*$/) { if (view !~ /^[ \t]*$/) plain = 0; next }
        lc = tolower(prose)
        # A line follows the text unless its own words name the other language.
        tally(prose)
        de = de_words > en_words && (de_words >= 2 || en_words == 0) || de_file && !(en_words >= 2 && en_words > de_words)

        for (r = 1; r <= count; r++) {
            if (type[r] == "special") special(r)
            else scan(r, type[r] == "case" ? prose : lc)
        }
    }

    END {
        if (para != "") rhythm()
        flush()
    }
    ' "$4"
}

# stdin goes to a file first, since the check reads a text twice: once for its language, once for its hits.
stdin=""
trap '[ -n "$stdin" ] && rm -f "$stdin"' EXIT

out=""
for f in "${files[@]}"; do
    if [ "$f" != "-" ] && [ ! -f "$f" ]; then
        printf '%s: not a file\n' "$f" >&2
        exit 2
    fi
    kind=$(kind_of "$f")
    if [ -z "$kind" ]; then
        printf '%s: passes unread, since its name gives no kind of text. Pass --as doc, commit, pr, code, ui or store to read it.\n' "$f" >&2
        continue
    fi
    name=$f
    text=$f
    if [ "$f" = "-" ]; then
        name=stdin
        stdin=$(mktemp)
        cat > "$stdin"
        text=$stdin
    fi
    style=""
    [ "$kind" = code ] && style=$(comment_style "$f")
    changelog=0
    case $f in *[Cc][Hh][Aa][Nn][Gg][Ee]*) changelog=1 ;; esac
    result=$(check "$kind" "$style" "$name" "$text" "$changelog") || exit 2
    [ -n "$result" ] && out+="$result"$'\n'
done

[ -n "$out" ] || exit 0
printf '%s' "$out"
printf '%s' "$out" | awk '
    / \[fix: / { fix++ }
    / \[read: / { read++ }
    END { printf "%d to fix, %d to read. Fix each hit or keep it where its rule allows the case.\n", fix, read }'
exit 1
