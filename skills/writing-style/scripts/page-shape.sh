#!/usr/bin/env bash
# Page-shape measurement for Markdown docs.
# Usage: page-shape.sh <page.md> [page.md ...]
# Locates the page worth re-reading and names each signal outside the reference shape with the rule that it comes from.
# A file whose name contains README or readme reads as a README.
# A README that opens on a "##" heading or a deeper one reads as one section of a README.
# On a README, each signal asks for the edit that its rule names, such as text moved to a reference page, a picture added or a place marked for one.
# A README section without a picture raises no picture signal while it keeps to one text line, since a capability with nothing to show on screen takes one line of text.
# On another page, each signal asks for that edit or a reason to keep the number.
set -uo pipefail

# Limits of the reference shape. A number over its limit raises a signal.
WORDS_MAX=1500
WORDS_WITHOUT_DIAGRAM_MAX=800
WORDS_PER_TEXT_LINE_MAX=20
WORDS_PER_DIAGRAM_MAX=1500
SECTION_LINES_MAX=40
README_WORDS_MAX=800
README_LINES_BEFORE_PICTURE_MAX=2
README_WORDS_PER_PICTURE_MAX=200
README_SECTION_TEXT_LINES_WITHOUT_PICTURE_MAX=1

fail=0

for f in "$@"; do
    if [ ! -f "$f" ]; then
        printf '%s: not a file\n' "$f"
        fail=1
        continue
    fi

    # Text lines alone, bullets included: fences, fence bodies, table rows and headings excluded.
    read -r text_lines text_words <<<"$(awk '
        /^[[:space:]]*```/ { fence = !fence; next }
        fence { next }
        /^[[:space:]]*$/ { next }
        /^[[:space:]]*\|/ { next }
        /^[[:space:]]*#/ { next }
        { lines++; words += NF }
        END { printf "%d %d", lines, words }
    ' "$f")"

    words=$(wc -w < "$f")
    diagrams=$(rg -c '^```mermaid' "$f" 2>/dev/null || echo 0)
    spans=$(rg -o '`[^`]+`' "$f" 2>/dev/null | wc -l)
    # Implementation vocabulary: a source file, a package path or a dotted code identifier.
    # The match leaves out a route, a bare directory, a config key and a config file, since they belong to the contract.
    impl=$(rg -o '`[^`]+`' "$f" 2>/dev/null \
        | rg -v '`[^`]*\.(md|ya?ml|json|toml|ini|conf|env)`' \
        | rg -c \
        '\.(go|cs|axaml|ts|tsx|jsx?|py|rs|java|rb|kt|swift|c|cc|cpp|h|hpp|php|scala|ex|dart)`|(^|/)(internal|pkg|cmd|src|lib|app)/|`[A-Za-z_][A-Za-z0-9_]*\.[A-Za-z_][A-Za-z0-9_]*`' \
        || echo 0)
    longest=$(awk '/^## /{if(c>m)m=c; c=0; next} {c++} END{if(c>m)m=c; print m+0}' "$f")

    wpl=$(awk -v w="$text_words" -v l="$text_lines" 'BEGIN{ if(l) printf "%.1f", w/l; else print "0" }')
    wpd=$(awk -v w="$words" -v d="$diagrams" 'BEGIN{ if(d) printf "%d", w/d; else print "-" }')

    # A README gets limits of its own, since its reader skims.
    is_readme=0
    case "$(basename "$f")" in *README*|*readme*) is_readme=1 ;; esac
    is_section=0
    if [ "$is_readme" -eq 1 ]; then
        is_section=$(awk '
            /^[[:space:]]*$/ { next }
            { print (/^##+[[:space:]]/ ? 1 : 0); found = 1; exit }
            END { if (!found) print 0 }
        ' "$f")
    fi
    pictures=$(rg -c '!\[[^]]*\]\(|<img ' "$f" 2>/dev/null || echo 0)
    # Text lines above the first picture. A page without a picture gets -1.
    before_picture=$(awk '
        /!\[[^]]*\]\(|<img / { found = 1; exit }
        /^[[:space:]]*```/ { fence = !fence; next }
        fence { next }
        /^[[:space:]]*$/ { next }
        /^[[:space:]]*#/ { next }
        { n++ }
        END { print (found ? n + 0 : -1) }
    ' "$f")
    wpp=$(awk -v w="$words" -v p="$pictures" 'BEGIN{ if(p) printf "%d", w/p; else print "-" }')

    printf '%s\n' "$f"
    printf '  words                 %s   (reference shape up to %s)\n' "$words" "$WORDS_MAX"
    printf '  text lines            %s\n' "$text_lines"
    printf '  words per text line   %s   (reference shape up to %s)\n' "$wpl" "$WORDS_PER_TEXT_LINE_MAX"
    printf '  diagrams              %s   (reference shape 1 or more on a page over %s words)\n' "$diagrams" "$WORDS_WITHOUT_DIAGRAM_MAX"
    printf '  words per diagram     %s   (reference shape up to %s)\n' "$wpd" "$WORDS_PER_DIAGRAM_MAX"
    printf '  code spans            %s, of which implementation %s   (reference shape 0 implementation spans)\n' "$spans" "$impl"
    printf '  longest section       %s lines   (reference shape up to %s)\n' "$longest" "$SECTION_LINES_MAX"
    if [ "$is_section" -eq 1 ]; then
        printf '  README section words  %s   (README shape up to %s)\n' "$words" "$README_WORDS_MAX"
        printf '  lines before picture  %s   (README section shape 0 to %s, or -1 with no picture and at most %s text line)\n' \
            "$before_picture" "$README_LINES_BEFORE_PICTURE_MAX" "$README_SECTION_TEXT_LINES_WITHOUT_PICTURE_MAX"
    elif [ "$is_readme" -eq 1 ]; then
        printf '  README words          %s   (README shape up to %s)\n' "$words" "$README_WORDS_MAX"
        printf '  lines before picture  %s   (README shape 0 to %s, -1 means no picture)\n' "$before_picture" "$README_LINES_BEFORE_PICTURE_MAX"
    fi
    if [ "$is_readme" -eq 1 ]; then
        printf '  pictures              %s\n' "$pictures"
        printf '  words per picture     %s   (README shape up to %s)\n' "$wpp" "$README_WORDS_PER_PICTURE_MAX"
    fi

    # Each ratio gets compared as printed above, since its unrounded value could pass a limit that the printed figure equals.
    awk -v wpl="$wpl" -v longest="$longest" -v d="$diagrams" -v wpd="$wpd" -v w="$words" -v p="$impl" \
        -v r="$is_readme" -v bp="$before_picture" -v pics="$pictures" -v wpp="$wpp" \
        -v words_max="$WORDS_MAX" -v words_without_diagram_max="$WORDS_WITHOUT_DIAGRAM_MAX" \
        -v wpl_max="$WORDS_PER_TEXT_LINE_MAX" -v wpd_max="$WORDS_PER_DIAGRAM_MAX" \
        -v section_lines_max="$SECTION_LINES_MAX" -v readme_words_max="$README_WORDS_MAX" \
        -v bp_max="$README_LINES_BEFORE_PICTURE_MAX" -v wpp_max="$README_WORDS_PER_PICTURE_MAX" \
        -v section="$is_section" -v tl="$text_lines" -v tl_max="$README_SECTION_TEXT_LINES_WITHOUT_PICTURE_MAX" '
        function signal(text) { lines[++n] = text }
        BEGIN {
            n = 0
            if (w > words_max)
                signal(w " words, over " words_max ". docs.md \"A page\" asks for a short page.")
            if (wpl + 0 > wpl_max)
                signal(wpl " words per text line, over " wpl_max ". SKILL.md asks for one sentence per line (\"Line breaks\") and one point per sentence.")
            if (longest + 0 > section_lines_max)
                signal(longest " lines in the longest section, over " section_lines_max ". docs.md \"A page\" asks for one screen per section.")
            if (d == 0 && w > words_without_diagram_max)
                signal("No diagram on a page of " w " words, over " words_without_diagram_max ". docs.md \"Diagrams, lists and tables\" asks for a diagram for each flow.")
            if (d > 0 && wpd + 0 > wpd_max)
                signal(wpd " words per diagram, over " wpd_max ". docs.md \"Diagrams, lists and tables\" asks for a diagram for each flow.")
            # A reader judges this signal, since the script cannot tell whether the title of the page names the code.
            if (p > 0)
                signal((p == 1 ? "1 code span names" : p " code spans name") " the implementation. docs.md \"A page\" asks for contract vocabulary, except on a page whose title names the code.")
            if (r == 1 && w > readme_words_max)
                signal(w " words on a README, over " readme_words_max ". docs.md \"A README\" asks for under " readme_words_max " words, with the rest on reference pages.")
            if (r == 1 && section == 0 && bp < 0)
                signal("No picture. docs.md \"A README\" asks for the hero picture under the line on what the software does.")
            if (section == 1 && bp < 0 && tl > tl_max)
                signal("No picture in a README section of " tl " text lines, over " tl_max ". docs.md \"A README\" asks for a picture or a marked place for one on each capability that shows on screen.\n" \
                    "    A capability with nothing to show on screen takes one line of text.")
            if (r == 1 && section == 0 && bp > bp_max)
                signal(bp " text lines before the first picture, over " bp_max ". docs.md \"A README\" asks for one line on what the software does, then the hero picture.")
            if (section == 1 && bp > bp_max)
                signal(bp " text lines before the first picture in a README section, over " bp_max ". docs.md \"A README\" asks for the picture under the heading, with its caption below.")
            if (r == 1 && section == 0 && pics > 0 && wpp + 0 > wpp_max)
                signal(wpp " words per picture, over " wpp_max ". docs.md \"A README\" asks for a picture for each capability that shows on screen.")
            if (section == 1 && pics > 0 && wpp + 0 > wpp_max)
                signal(wpp " words per picture in a README section, over " wpp_max ". docs.md \"A README\" asks for a one-line caption below each picture.\n" \
                    "    Edge cases and full tables go to a reference page, linked from the section.")
            if (n == 0)
                exit 0
            printf "  %d %s outside the reference shape:\n", n, (n == 1 ? "signal" : "signals")
            for (i = 1; i <= n; i++)
                printf "  - %s\n", lines[i]
            exit 1
        }' || fail=1
done

exit "$fail"
