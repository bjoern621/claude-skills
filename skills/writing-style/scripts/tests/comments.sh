#!/usr/bin/env bash
# Counts the fences of a Markdown file.
fences=$(rg -c '^```' "$1")
# The count is the number of fences.
echo "$fences"
