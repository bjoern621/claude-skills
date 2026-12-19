# Skill section eval

This harness measures which sections of the `writing-style` and `responding` skills change what the model writes.

- Each task in `tasks/` asks for one text: a commit message, a README section in English or German, code comments, strings on screen or a chat reply.
- Each arm builds the system prompt from the skill files: `full`, `none`, `caveman` (full plus the caveman skill) or `minus:<section>` (full without one section).
- `minus:<group>` removes every section that `groups.json` lists under that name, from both skills.
- `node eval/eval.mjs sections` lists the sections that an ablation removes.
- Each call runs `claude -p --safe-mode --setting-sources '' --tools ''`, which keeps every plugin, hook, setting, tool and `CLAUDE.md` away from the model.
- `skills/writing-style/scripts/style-check.sh` scores each output, beside its word count and sentence lengths.
- A blind judge compares each output without a section against the full-skill output of the same task and rep, on the text of that section alone.
- `judge --control <sections>` pairs full-skill sample r with sample r + 3 of the same task, to show how often the judge picks a winner between two samples of one arm.

To run the whole plan into a folder, with resume after an interruption:

```
bash eval/plan.sh <out-dir>
```

- `--dry-run` after the folder prints the number of generation calls.
- `plan.sh` writes the report to `<out-dir>/report.md`.
- `results/` has the data and reports of past runs.

To run the follow-up of a first run, with the groups of `groups.json`, the judge control and the German tasks:

```
bash eval/plan-followup.sh <first-run-dir> <out-dir>
```
