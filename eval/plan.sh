#!/usr/bin/env bash
# Runs the measured plan into one folder: generation, scoring, judging and the report.
# Usage: plan.sh <out-dir> [--dry-run]
# A rerun skips every output that the folder already holds.
set -euo pipefail
out=${1:?usage: plan.sh <out-dir> [--dry-run]}
dry=${2:-}
e="node $(dirname "$0")/eval.mjs"
jobs=6
ablate_ws=commit-1,readme-1,comments-1
ablate_resp=chat-en-2,chat-de-2
one_per_kind=commit-1,readme-1,comments-1,ui-1,readme-de-1

run() { $e run --out "$out" --jobs "$jobs" "$@" $dry; }

run --arms full --tasks commit,readme,readme-de,comments,ui --reps 3
run --arms full --tasks "$ablate_ws" --reps 5
run --arms none,caveman --tasks "$one_per_kind" --reps 3
run --arms ablations --tasks "$ablate_ws" --reps 3
run --arms full,none --tasks chat-en,chat-de --reps 3
run --arms ablations --tasks "$ablate_resp" --reps 3
[ -n "$dry" ] && exit 0
$e judge --out "$out" --jobs "$jobs"
$e score --out "$out"
$e report --out "$out" > "$out/report.md"
