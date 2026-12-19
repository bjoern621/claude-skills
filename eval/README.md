# Skill section eval

This harness measures which sections of the `writing-style` and `responding` skills change what the model writes.

- Each task in `tasks/` asks for one text: a commit message, a README section in English or German, code comments, strings on screen or a chat reply.
- Each arm builds the system prompt from the skill files: `full`, `none`, `caveman` (full plus the caveman skill) or `minus:<section>` (full without one section).
- `node eval/eval.mjs sections` lists the sections that an ablation removes.
- Each call runs `claude -p --safe-mode --setting-sources '' --tools ''`, which keeps every plugin, hook, setting, tool and `CLAUDE.md` away from the model.
- `skills/writing-style/scripts/style-check.sh` scores each output, beside its word count and sentence lengths.
- A blind judge compares each output without a section against the full-skill output of the same task and rep, on the text of that section alone.

To run the whole plan into a folder, with resume after an interruption:

```
bash eval/plan.sh <out-dir>
```

- `--dry-run` after the folder prints the number of generation calls.
- The report lands in `<out-dir>/report.md`.
- Results of past runs sit in `results/`.
