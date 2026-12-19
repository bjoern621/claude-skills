#!/usr/bin/env bash
# Runs the follow-up of a first plan: the pruning candidates removed together, the halves that bisect them,
# a judge control of full against full, "Plain words" on two more tasks and "Language" on German tasks.
# Usage: bash eval/plan-followup.sh <first-run-dir> <out-dir> [--dry-run]
set -eu
first=$1
out=$2
dry=${3:-}
here=$(cd "$(dirname "$0")" && pwd)
e() { node "$here/eval.mjs" "$@"; }

mkdir -p "$out/raw/full"
cp -n "$first"/raw/full/*.json "$out/raw/full/"

e run --out "$out" --arms full --tasks commit-1,readme-1,comments-1,chat-en-2,chat-de-2 --reps 6 $dry
e run --out "$out" --arms minus:prune --tasks commit-1,readme-1,comments-1,chat-en-2,chat-de-2 --reps 5 $dry
e run --out "$out" --arms full,minus:plain-words-for-a-reader-outside-the-field --tasks commit-2,readme-2 --reps 5 $dry
e run --out "$out" --arms full,minus:language --tasks readme-de-1,commit-de-1 --reps 3 $dry
e run --out "$out" --arms minus:prune-checked,minus:prune-unchecked,minus:prune-content,minus:prune-form --tasks commit-1,readme-1,comments-1 --reps 3 $dry
e judge --out "$out" --control claim-first-reason-after,an-instruction-an-obligation-or-a-right-says-so,leave-numbers-and-lists-open,behaviour,line-breaks,pattern-check,a-pick-and-a-proposal,sentences $dry
if [ -z "$dry" ]; then
    e score --out "$out"
    e report --out "$out" > "$out/report.md"
fi
