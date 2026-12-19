#!/usr/bin/env node
// Measures which sections of the writing-style and responding skills change the output of a model.
// Usage: node eval/eval.mjs sections | prompt | run | score | judge | report, see eval/README.md.
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TASK_DIR = path.join(ROOT, "eval/tasks");
const STYLE_CHECK = path.join(ROOT, "skills/writing-style/scripts/style-check.sh");
const MODEL = "claude-opus-5-5";
const CAVEMAN_SKILL =
    process.env.CAVEMAN_SKILL ??
    path.join(os.homedir(), ".claude/plugins/cache/caveman/caveman/3.2.0/skills/caveman/SKILL.md");
const MAX_ATTEMPTS = 3;
const CALL_TIMEOUT_MS = 300_000;
const DEFAULT_JOBS = 6;

// Each kind of text names its skill, the pages that join SKILL.md and the --as kind of style-check.sh.
// A comments task takes its comment syntax from the file extension of the task.
const KINDS = {
    commit: { skill: "writing-style", pages: ["reference.md"], as: "commit", ext: "msg" },
    readme: { skill: "writing-style", pages: ["docs.md", "reference.md"], as: "doc", ext: "md" },
    "readme-de": { skill: "writing-style", pages: ["docs.md", "reference.md"], as: "doc", ext: "md" },
    comments: { skill: "writing-style", pages: ["comments.md", "reference.md"], as: null, ext: null },
    ui: { skill: "writing-style", pages: ["interface.md", "reference.md"], as: "ui", ext: "txt" },
    "chat-en": { skill: "responding", pages: [], as: "pr", ext: "md" },
    "chat-de": { skill: "responding", pages: [], as: "pr", ext: "md" },
};

// The checks of style-check.sh that measure a section of responding, by the rule name in its fourth column.
// The responding section "Sentences" adopts these writing-style rules by name.
const BORROWED_RULES = {
    "responding/sentences": [
        "Punctuation",
        "Say what the thing does",
        "State the fact and stop",
        "Tells that no rule names (reference.md)",
    ],
};

const fail = (message) => {
    console.error(`eval: ${message}`);
    process.exit(2);
};
const read = (file) => fs.readFileSync(file, "utf8");
const slugify = (title) =>
    title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
const armDir = (arm) => arm.replace(/:/g, "-");

function stripFrontMatter(text) {
    if (!text.startsWith("---\n")) return text;
    const end = text.indexOf("\n---\n", 4);
    if (end < 0) fail("front matter without its closing ---");
    return text.slice(end + 5).replace(/^\n+/, "");
}

function skillText(skill, file = "SKILL.md") {
    return stripFrontMatter(read(path.join(ROOT, "skills", skill, file)));
}

// Splits a skill page into the units that an ablation removes, as line ranges.
// A "##" section is one unit, except a section of bold-led paragraphs, whose paragraphs are one unit each.
function units(text) {
    const lines = text.split("\n");
    const heads = [];
    let fence = false;
    lines.forEach((line, i) => {
        if (/^\s*(```|~~~)/.test(line)) fence = !fence;
        if (!fence && /^## /.test(line)) heads.push(i);
    });
    const out = [];
    heads.forEach((start, h) => {
        const end = h + 1 < heads.length ? heads[h + 1] : lines.length;
        const bold = [];
        for (let i = start + 1; i < end; i++) if (/^\*\*.+\*\*$/.test(lines[i])) bold.push(i);
        if (bold.length === 0) {
            const title = lines[start].slice(3).trim();
            out.push({ title, slug: slugify(title), start, end });
            return;
        }
        bold.forEach((b, j) => {
            const title = lines[b].replace(/^\*\*|\*\*$/g, "").replace(/\.$/, "");
            out.push({ title, slug: slugify(title), start: b, end: j + 1 < bold.length ? bold[j + 1] : end });
        });
    });
    return { lines, units: out };
}

const GROUPS = JSON.parse(read(path.join(ROOT, "eval/groups.json")));

// Resolves the name after "minus:" to the units of one skill that the arm removes.
// A name in eval/groups.json lists several sections, from one skill or both: each skill loses the ones in its own text.
function removedUnits(skill, name) {
    const { lines, units: all } = units(skillText(skill));
    const slugs = GROUPS[name] ?? [name];
    for (const slug of slugs)
        if (!["writing-style", "responding"].some((s) => units(skillText(s)).units.some((u) => u.slug === slug)))
            fail(`no skill has a section ${slug}, see "node eval/eval.mjs sections"`);
    const picked = all.filter((u) => slugs.includes(u.slug));
    if (picked.length === 0) fail(`${skill} has no section of ${name}`);
    return { lines, units: picked, text: picked.map((u) => lines.slice(u.start, u.end).join("\n").trim()).join("\n\n") };
}

// Builds the system prompt of an arm: none, full, caveman (full plus the caveman skill) or minus:<section or group>.
function systemPrompt(arm, kind) {
    if (arm === "none") return "";
    const k = KINDS[kind];
    let main = skillText(k.skill);
    if (arm.startsWith("minus:")) {
        const { lines, units: gone } = removedUnits(k.skill, arm.slice(6));
        main = lines.filter((_, i) => !gone.some((u) => i >= u.start && i < u.end)).join("\n");
    } else if (arm !== "full" && arm !== "caveman") {
        fail(`unknown arm ${arm}`);
    }
    const parts = [main, ...k.pages.map((p) => skillText(k.skill, p))];
    if (arm === "caveman") parts.push(stripFrontMatter(read(CAVEMAN_SKILL)));
    return parts.join("\n\n");
}

function loadTask(id) {
    const text = read(path.join(TASK_DIR, `${id}.md`));
    const split = text.indexOf("\n\n");
    const task = { id, prompt: text.slice(split + 2).trim() };
    for (const line of text.slice(0, split).split("\n")) {
        const m = line.match(/^(\w+): (.+)$/);
        if (!m) fail(`${id}.md: header line "${line}" lacks the form "key: value"`);
        task[m[1]] = m[2];
    }
    if (!KINDS[task.kind]) fail(`${id}.md: unknown kind ${task.kind}`);
    task.ext = task.ext ?? KINDS[task.kind].ext;
    if (!task.ext) fail(`${id}.md: kind ${task.kind} needs an ext line`);
    return task;
}

const allTaskIds = () =>
    fs
        .readdirSync(TASK_DIR)
        .filter((f) => f.endsWith(".md"))
        .map((f) => f.slice(0, -3))
        .sort();

// Resolves a list of task ids and kind names, "all" for every task.
function selectTasks(spec) {
    const ids = allTaskIds();
    const tasks = ids.map(loadTask);
    const picked = new Set();
    for (const item of spec.split(",")) {
        if (item === "all") ids.forEach((id) => picked.add(id));
        else if (KINDS[item]) tasks.filter((t) => t.kind === item).forEach((t) => picked.add(t.id));
        else if (ids.includes(item)) picked.add(item);
        else fail(`no task or kind ${item}`);
    }
    return tasks.filter((t) => picked.has(t.id));
}

// Expands "ablations" into one minus:<section> arm per section of the skill that the task uses.
function expandArms(spec, task) {
    return spec.split(",").flatMap((arm) => {
        if (arm !== "ablations") return [arm];
        return units(skillText(KINDS[task.kind].skill)).units.map((u) => `minus:${u.slug}`);
    });
}

function parseArgs(argv) {
    const opts = { _: [] };
    for (let i = 0; i < argv.length; i++) {
        if (!argv[i].startsWith("--")) opts._.push(argv[i]);
        else if (argv[i] === "--dry-run") opts["dry-run"] = true;
        else opts[argv[i].slice(2)] = argv[++i];
    }
    return opts;
}

// Runs one prompt through Claude Code with no settings, plugins, hooks, tools or CLAUDE.md.
// --bare would read ANTHROPIC_API_KEY alone, so the run keeps the login of the account and switches off the rest.
function callClaude(systemFile, prompt, cwd) {
    const args = [
        "-p",
        "--safe-mode",
        "--setting-sources",
        "",
        "--tools",
        "",
        "--no-session-persistence",
        "--model",
        MODEL,
        "--output-format",
        "json",
        "--system-prompt-file",
        systemFile,
        prompt,
    ];
    return new Promise((resolve) => {
        const child = spawn("claude", args, { cwd, stdio: ["ignore", "pipe", "pipe"], timeout: CALL_TIMEOUT_MS });
        let stdout = "";
        let stderr = "";
        child.stdout.on("data", (d) => (stdout += d));
        child.stderr.on("data", (d) => (stderr += d));
        child.on("close", (code) => resolve({ code, stdout, stderr }));
    });
}

// Answers why a call result cannot count, or null when it can.
function invalid(stdout) {
    let json;
    try {
        json = JSON.parse(stdout);
    } catch {
        return "output is no JSON";
    }
    if (json.is_error) return `error: ${String(json.result).slice(0, 200)}`;
    if (!String(json.result ?? "").trim()) return "empty result";
    const models = Object.keys(json.modelUsage ?? {});
    if (models.length === 0 || models.some((m) => m !== MODEL)) return `model ${models.join(",")}`;
    return null;
}

async function pool(jobs, size, work) {
    let next = 0;
    const runners = Array.from({ length: Math.min(size, jobs.length) }, async () => {
        while (next < jobs.length) await work(jobs[next++]);
    });
    await Promise.all(runners);
}

// Sends each job through callClaude until it returns a valid result, logging every attempt.
async function callUntilValid(out, label, systemPrompt, prompt, dest, check = () => null) {
    const promptDir = path.join(out, "prompts");
    fs.mkdirSync(promptDir, { recursive: true });
    const systemFile = path.join(promptDir, `${createHash("sha256").update(systemPrompt).digest("hex").slice(0, 16)}.txt`);
    if (!fs.existsSync(systemFile)) fs.writeFileSync(systemFile, systemPrompt);
    const cwd = path.join(out, "cwd");
    fs.mkdirSync(cwd, { recursive: true });
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        const started = Date.now();
        const { stdout, stderr } = await callClaude(systemFile, prompt, cwd);
        const reason = invalid(stdout) ?? check(stdout);
        const cost = reason ? "" : JSON.parse(stdout).total_cost_usd;
        fs.appendFileSync(
            path.join(out, "calls.log"),
            `${new Date().toISOString()}\t${label}\t${attempt}\t${reason ?? "ok"}\t${cost}\t${Date.now() - started}\n`,
        );
        if (!reason) {
            fs.mkdirSync(path.dirname(dest), { recursive: true });
            fs.writeFileSync(dest, stdout);
            return true;
        }
        if (stderr.trim()) fs.appendFileSync(path.join(out, "calls.log"), `\t${stderr.trim().slice(0, 300)}\n`);
    }
    return false;
}

async function run(opts) {
    if (!opts.out || !opts.arms || !opts.tasks || !opts.reps) fail("run needs --out, --arms, --tasks and --reps");
    const out = path.resolve(opts.out);
    const jobs = [];
    for (const task of selectTasks(opts.tasks))
        for (const arm of expandArms(opts.arms, task))
            for (let rep = 1; rep <= Number(opts.reps); rep++) {
                const dest = path.join(out, "raw", armDir(arm), `${task.id}.${rep}.json`);
                if (!fs.existsSync(dest)) jobs.push({ task, arm, rep, dest });
            }
    if (opts["dry-run"] !== undefined) {
        console.log(`${jobs.length} calls`);
        return;
    }
    console.log(`${jobs.length} calls to make`);
    let done = 0;
    let failed = 0;
    await pool(jobs, Number(opts.jobs ?? DEFAULT_JOBS), async ({ task, arm, rep, dest }) => {
        const ok = await callUntilValid(out, `${arm}\t${task.id}\t${rep}`, systemPrompt(arm, task.kind), task.prompt, dest);
        if (!ok) failed++;
        done++;
        if (done % 10 === 0 || done === jobs.length) console.log(`${done}/${jobs.length} done, ${failed} failed`);
    });
}

// Returns the output text, an outer code fence around the whole reply removed.
function outputText(json) {
    let text = String(json.result).trim();
    const m = text.match(/^(```|~~~)[^\n]*\n([\s\S]*?)\n\1\s*$/);
    if (m) text = m[2];
    return `${text}\n`;
}

// Returns the prose that a reader reads: the comments of a source file, the text outside code fences elsewhere.
function proseLines(text, kind) {
    const lines = text.split("\n");
    const out = [];
    if (kind === "comments") {
        let block = null;
        for (const line of lines) {
            const t = line.trim();
            if (block) {
                const end = t.indexOf(block);
                out.push(t.slice(0, end < 0 ? undefined : end).replace(/^\*+\s?/, ""));
                if (end >= 0) block = null;
                continue;
            }
            const doc = t.match(/^(?:[rRbBuU]?)("""|''')(.*)$/);
            if (doc) {
                const rest = doc[2];
                const end = rest.indexOf(doc[1]);
                out.push(end < 0 ? rest : rest.slice(0, end));
                if (end < 0) block = doc[1];
                continue;
            }
            if (t.startsWith("/*")) {
                const rest = t.replace(/^\/\*+\s?/, "");
                const end = rest.indexOf("*/");
                out.push(end < 0 ? rest : rest.slice(0, end));
                if (end < 0) block = "*/";
                continue;
            }
            const trailing = line.match(/(?:^|\s)(?:\/\/+|#+)\s?(.*)$/);
            if (trailing) out.push(trailing[1]);
        }
    } else {
        let fence = false;
        for (const line of lines) {
            if (/^\s*(```|~~~)/.test(line)) {
                fence = !fence;
                continue;
            }
            if (!fence) out.push(line.replace(/^\s*(#+|[-*+]|\d+[.)]|>)\s+/, ""));
        }
    }
    return out.map((l) => l.trim()).filter((l) => /[\p{L}\p{N}]/u.test(l));
}

// Articles drop out of the terse caveman voice first, so their rate shows that voice leaking into prose.
const ARTICLE = /^(the|a|an|der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines)$/i;

function textStats(lines) {
    const tokens = lines.flatMap((l) => l.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)));
    const words = tokens.length;
    const articles = tokens.filter((w) => ARTICLE.test(w)).length;
    const lengths = lines
        .flatMap((l) => l.split(/(?<=[.!?])\s+/))
        .map((s) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length)
        .filter((n) => n > 0);
    const mean = lengths.reduce((a, b) => a + b, 0) / (lengths.length || 1);
    const sd = Math.sqrt(lengths.reduce((a, n) => a + (n - mean) ** 2, 0) / (lengths.length || 1));
    return { words, articles, lines: lines.length, sentences: lengths.length, meanLen: mean, cv: mean ? sd / mean : 0 };
}

function styleCheck(file, as) {
    const args = [STYLE_CHECK, ...(as ? ["--as", as] : []), file];
    const res = spawnSync("bash", args, { encoding: "utf8" });
    if (res.status === 2) fail(`style-check failed on ${file}: ${res.stderr}`);
    const hits = [];
    for (const line of res.stdout.split("\n")) {
        const m = line.match(/^\S+:\d+:\d+ (\S+): .* \[(fix|read): (.+)\]$/);
        if (m) hits.push({ id: m[1], cls: m[2], rule: m[3] });
    }
    return hits;
}

// Scores every raw output under --out into scores.json: style-check hits, words and sentence lengths.
function score(opts) {
    if (!opts.out) fail("score needs --out");
    const out = path.resolve(opts.out);
    const tasks = Object.fromEntries(allTaskIds().map((id) => [id, loadTask(id)]));
    const records = [];
    const rawDir = path.join(out, "raw");
    for (const dir of fs.readdirSync(rawDir).sort()) {
        for (const file of fs.readdirSync(path.join(rawDir, dir)).sort()) {
            const m = file.match(/^(.+)\.(\d+)\.json$/);
            const task = tasks[m[1]];
            const json = JSON.parse(read(path.join(rawDir, dir, file)));
            const text = outputText(json);
            const textFile = path.join(out, "text", dir, `${task.id}.${m[2]}.${task.ext}`);
            fs.mkdirSync(path.dirname(textFile), { recursive: true });
            fs.writeFileSync(textFile, text);
            const hits = styleCheck(textFile, KINDS[task.kind].as);
            const byId = {};
            const byRule = {};
            for (const h of hits) {
                byId[h.id] = (byId[h.id] ?? 0) + 1;
                byRule[h.rule] = (byRule[h.rule] ?? 0) + 1;
            }
            records.push({
                arm: dir.replace(/^minus-/, "minus:"),
                task: task.id,
                kind: task.kind,
                rep: Number(m[2]),
                fix: hits.filter((h) => h.cls === "fix").length,
                read: hits.filter((h) => h.cls === "read").length,
                byId,
                byRule,
                ...textStats(proseLines(text, task.kind)),
                cost: json.total_cost_usd,
            });
        }
    }
    fs.writeFileSync(path.join(out, "scores.json"), JSON.stringify(records, null, 1));
    console.log(`${records.length} outputs scored`);
}

// Picks the order of a pair from a hash of its key, so that a rerun shows the judge the same order.
const fullFirst = (key) => createHash("sha256").update(key).digest()[0] % 2 === 0;

function judgePrompt(rule, request, pairs) {
    const blocks = pairs.map(
        (p, i) => `Pair ${i + 1}\n<text id="A">\n${p.a.trim()}\n</text>\n<text id="B">\n${p.b.trim()}\n</text>`,
    );
    return [
        "Each pair below holds two texts that answer the same request. Compare the two texts of each pair against one writing rule.",
        `The rule:\n<rule>\n${rule}\n</rule>`,
        `The request that every text answers:\n<request>\n${request}\n</request>`,
        ...blocks,
        'For each pair, decide which text follows the rule better. Answer "same" when both follow it equally well or when the rule does not apply to them. Judge this rule alone, never the overall quality, the length or the content of the texts.',
        "Reply with one line per pair in the form `1: A`, `2: same`, and nothing else.",
    ].join("\n\n");
}

function parseVerdicts(result, count) {
    const verdicts = [];
    for (const line of String(result).split("\n")) {
        const m = line.match(/^\W*(\d+)\W*[:.)-]\s*\W*(A|B|same)\b/i);
        if (m) verdicts[Number(m[1]) - 1] = m[2].length === 1 ? m[2].toUpperCase() : "same";
    }
    for (let i = 0; i < count; i++) if (!verdicts[i]) return null;
    return verdicts.slice(0, count);
}

// Shift between the two full-skill reps that a control pair compares.
const CONTROL_REP_SHIFT = 3;

// Asks a blind judge, per ablated section and task, which output of each rep pair follows the removed section better.
// With --control <sections>, it also pairs full rep r with full rep r + 3 on the same rule, to show how often the judge picks a winner between two samples of one arm.
async function judge(opts) {
    if (!opts.out) fail("judge needs --out");
    const out = path.resolve(opts.out);
    const rawDir = path.join(out, "raw");
    const tasks = Object.fromEntries(allTaskIds().map((id) => [id, loadTask(id)]));
    const reps = (dir, id) =>
        fs.existsSync(path.join(rawDir, dir))
            ? fs
                  .readdirSync(path.join(rawDir, dir))
                  .map((f) => f.match(/^(.+)\.(\d+)\.json$/))
                  .filter((m) => m && m[1] === id)
                  .map((m) => Number(m[2]))
            : [];
    const jobs = [];
    for (const dir of fs.readdirSync(rawDir).filter((d) => d.startsWith("minus-"))) {
        const arm = dir.replace(/^minus-/, "minus:");
        for (const id of Object.keys(tasks)) {
            const full = new Set(reps("full", id));
            const common = reps(dir, id)
                .filter((r) => full.has(r))
                .sort((a, b) => a - b);
            if (common.length === 0) continue;
            const dest = path.join(out, "judge", dir, `${id}.json`);
            if (!fs.existsSync(dest)) jobs.push({ arm, name: arm.slice(6), task: tasks[id], common, other: (r) => [dir, r], dest });
        }
    }
    for (const name of opts.control ? opts.control.split(",") : []) {
        const dir = `control-${name}`;
        for (const id of Object.keys(tasks)) {
            const skill = KINDS[tasks[id].kind].skill;
            if (!units(skillText(skill)).units.some((u) => (GROUPS[name] ?? [name]).includes(u.slug))) continue;
            const full = new Set(reps("full", id));
            const common = [...full].filter((r) => r <= CONTROL_REP_SHIFT && full.has(r + CONTROL_REP_SHIFT)).sort((a, b) => a - b);
            if (common.length === 0) continue;
            const dest = path.join(out, "judge", dir, `${id}.json`);
            if (!fs.existsSync(dest))
                jobs.push({ arm: `control:${name}`, name, task: tasks[id], common, other: (r) => ["full", r + CONTROL_REP_SHIFT], dest });
        }
    }
    if (opts["dry-run"] !== undefined) {
        console.log(`${jobs.length} judge calls`);
        return;
    }
    console.log(`${jobs.length} judge calls to make`);
    let done = 0;
    await pool(jobs, Number(opts.jobs ?? DEFAULT_JOBS), async ({ arm, name, task, common, other, dest }) => {
        const rule = removedUnits(KINDS[task.kind].skill, name).text;
        const textOf = (d, r) => outputText(JSON.parse(read(path.join(rawDir, d, `${task.id}.${r}.json`))));
        const pairs = common.map((rep) => {
            const first = fullFirst(`${arm}/${task.id}/${rep}`);
            const full = textOf("full", rep);
            const abl = textOf(...other(rep));
            return { rep, a: first ? full : abl, b: first ? abl : full, aIs: first ? "full" : "minus" };
        });
        const tmp = `${dest}.call`;
        const ok = await callUntilValid(
            out,
            `judge\t${arm}\t${task.id}`,
            "",
            judgePrompt(rule, task.prompt, pairs),
            tmp,
            (stdout) => (parseVerdicts(JSON.parse(stdout).result, pairs.length) ? null : "verdict lines missing"),
        );
        if (ok) {
            const call = JSON.parse(read(tmp));
            const verdicts = parseVerdicts(call.result, pairs.length);
            const result = pairs.map((p, i) => ({
                rep: p.rep,
                aIs: p.aIs,
                verdict: verdicts[i],
                winner: verdicts[i] === "same" ? "same" : (verdicts[i] === "A") === (p.aIs === "full") ? "full" : "minus",
            }));
            fs.mkdirSync(path.dirname(dest), { recursive: true });
            fs.writeFileSync(dest, JSON.stringify({ arm, task: task.id, result, raw: call.result, cost: call.total_cost_usd }, null, 1));
            fs.rmSync(tmp);
        }
        done++;
        if (done % 10 === 0 || done === jobs.length) console.log(`${done}/${jobs.length} judged`);
    });
}

// Aggregates the records of one arm over a task set, one value per rep that every task in the set has.
function repSeries(records, arm, taskIds, metric) {
    const mine = records.filter((r) => r.arm === arm && taskIds.includes(r.task));
    const repSets = taskIds.map((id) => new Set(mine.filter((r) => r.task === id).map((r) => r.rep)));
    if (repSets.length === 0 || repSets.some((s) => s.size === 0)) return [];
    const common = [...repSets[0]].filter((rep) => repSets.every((s) => s.has(rep))).sort((a, b) => a - b);
    return common.map((rep) => metric(mine.filter((r) => r.rep === rep)));
}

const sum = (rs, f) => rs.reduce((a, r) => a + f(r), 0);
const per100Lines = (f) => (rs) => (100 * sum(rs, f)) / Math.max(1, sum(rs, (r) => r.lines));
const per1000Words = (f) => (rs) => (1000 * sum(rs, f)) / Math.max(1, sum(rs, (r) => r.words));
const meanOf = (f) => (rs) => sum(rs, f) / rs.length;
const stats = (xs) => ({
    mean: xs.reduce((a, b) => a + b, 0) / xs.length,
    min: Math.min(...xs),
    max: Math.max(...xs),
    n: xs.length,
});
const fmt = (s, d = 1) => (s.n ? `${s.mean.toFixed(d)} (${s.min.toFixed(d)}–${s.max.toFixed(d)})` : "n/a");
const apart = (a, b) => a.n > 0 && b.n > 0 && (a.min > b.max || a.max < b.min);

// The checks whose rule column names a section: the section title itself, or the rules that responding borrows.
function checksOf(skill, unit) {
    if (unit.group) return [...new Set(unit.group.flatMap((u) => checksOf(skill, u)))];
    const borrowed = BORROWED_RULES[`${skill}/${unit.slug}`];
    if (borrowed) return borrowed;
    const list = spawnSync("bash", [STYLE_CHECK, "--list"], { encoding: "utf8" }).stdout;
    const rules = new Set(list.split("\n").map((l) => l.slice(46).trim()));
    return rules.has(unit.title) ? [unit.title] : [];
}

function report(opts) {
    if (!opts.out) fail("report needs --out");
    const out = path.resolve(opts.out);
    const records = JSON.parse(read(path.join(out, "scores.json")));
    const judgeDir = path.join(out, "judge");
    const judged = fs.existsSync(judgeDir)
        ? fs.readdirSync(judgeDir).flatMap((d) =>
              fs
                  .readdirSync(path.join(judgeDir, d))
                  .filter((f) => f.endsWith(".json"))
                  .map((f) => JSON.parse(read(path.join(judgeDir, d, f)))),
          )
        : [];
    const lines = [];
    const tasksOf = (arm) => [...new Set(records.filter((r) => r.arm === arm).map((r) => r.task))].sort();

    lines.push("## Arms", "");
    lines.push("Each cell: mean over reps (lowest–highest rep). Hits count per 100 lines of prose; words and sentence lengths count per output.", "");
    lines.push("| Skill | Arm | Tasks | Reps | Fix hits /100 lines | Read hits /100 lines | Words | Words per sentence | Sentence length variation | Articles /100 words |");
    lines.push("|---|---|---|---|---|---|---|---|---|---|");
    for (const skill of ["writing-style", "responding"]) {
        const skillTasks = [...new Set(records.filter((r) => KINDS[r.kind].skill === skill).map((r) => r.task))];
        const arms = ["full", "none", "caveman"].filter((arm) => tasksOf(arm).some((id) => skillTasks.includes(id)));
        const ids = arms.map(tasksOf).reduce((a, b) => a.filter((id) => b.includes(id)), skillTasks);
        if (ids.length === 0) continue;
        for (const arm of arms) {
            const s = (m) => stats(repSeries(records, arm, ids, m));
            const fixS = s(per100Lines((r) => r.fix));
            lines.push(
                `| ${skill} | ${arm} | ${ids.length} | ${fixS.n} | ${fmt(fixS)} | ${fmt(s(per100Lines((r) => r.read)))} | ${fmt(s(meanOf((r) => r.words)), 0)} | ${fmt(s(meanOf((r) => r.meanLen)))} | ${fmt(s(meanOf((r) => r.cv)), 2)} | ${fmt(s((rs) => (100 * sum(rs, (r) => r.articles)) / Math.max(1, sum(rs, (r) => r.words))))} |`,
            );
        }
    }

    lines.push("", "## Hits per check", "");
    lines.push("Mean hits per output, writing-style tasks that all three arms ran.", "");
    const common = ["full", "none", "caveman"].map(tasksOf).reduce((a, b) => a.filter((id) => b.includes(id)));
    const ids = [...new Set(records.flatMap((r) => Object.keys(r.byId)))].sort();
    lines.push("| Check | full | none | caveman |", "|---|---|---|---|");
    for (const id of ids) {
        const cells = ["full", "none", "caveman"].map((arm) =>
            fmt(stats(repSeries(records, arm, common, meanOf((r) => r.byId[id] ?? 0))), 2),
        );
        lines.push(`| ${id} | ${cells.join(" | ")} |`);
    }

    lines.push("", "## Sections", "");
    lines.push(
        "Checker: hits of the checks that name the section, per 1000 words, with the arm missing the section beside the full skill on the same tasks.",
        "All checks: hits of every check, per 1000 words, on the same tasks.",
        "Judge: pairs where the full skill follows the section better, the arm without it follows it better, or neither.",
        "A difference counts once the lowest and highest rep of the two arms do not overlap (checker) or every rep leans the same way (judge).",
        "",
    );
    lines.push("| Skill | Section | Checks | Full | Without | All checks full | All checks without | Judge full/without/same | Verdict |");
    lines.push("|---|---|---|---|---|---|---|---|---|");
    const verdicts = [];
    for (const skill of ["writing-style", "responding"]) {
        const skillUnits = units(skillText(skill)).units;
        const groups = Object.entries(GROUPS)
            .map(([name, slugs]) => ({ slug: name, group: skillUnits.filter((u) => slugs.includes(u.slug)) }))
            .filter((g) => g.group.length > 0)
            .map((g) => ({ ...g, title: `group ${g.slug} (${g.group.length} sections)` }));
        for (const unit of [...skillUnits, ...groups]) {
            const arm = `minus:${unit.slug}`;
            const ids = tasksOf(arm).filter((id) => KINDS[loadTask(id).kind].skill === skill);
            if (ids.length === 0) continue;
            const armReps = new Set(records.filter((r) => r.arm === arm).map((r) => r.rep));
            const fullRecords = records.filter((r) => r.arm !== "full" || armReps.has(r.rep));
            const checks = checksOf(skill, unit);
            const own = (r) => checks.reduce((a, c) => a + (r.byRule[c] ?? 0), 0);
            const fullOwn = stats(repSeries(fullRecords, "full", ids, per1000Words(own)));
            const ablOwn = stats(repSeries(records, arm, ids, per1000Words(own)));
            const total = (r) => r.fix + r.read;
            const fullTot = stats(repSeries(fullRecords, "full", ids, per1000Words(total)));
            const ablTot = stats(repSeries(records, arm, ids, per1000Words(total)));
            const jr = judged.filter((j) => j.arm === arm && ids.includes(j.task)).flatMap((j) => j.result);
            const count = (w) => jr.filter((x) => x.winner === w).length;
            const repsJudged = [...new Set(jr.map((x) => x.rep))];
            const nets = repsJudged.map((rep) =>
                jr.filter((x) => x.rep === rep).reduce((a, x) => a + (x.winner === "full" ? 1 : x.winner === "minus" ? -1 : 0), 0),
            );
            const judgeWorks = nets.length >= 3 && nets.every((n) => n > 0);
            const judgeBackfires = nets.length >= 3 && nets.every((n) => n < 0);
            const checkerWorks = checks.length > 0 && apart(ablOwn, fullOwn) && ablOwn.mean > fullOwn.mean;
            const checkerBackfires = checks.length > 0 && apart(ablOwn, fullOwn) && ablOwn.mean < fullOwn.mean;
            const totalWorks = apart(ablTot, fullTot) && ablTot.mean > fullTot.mean;
            const totalBackfires = apart(ablTot, fullTot) && ablTot.mean < fullTot.mean;
            const works = [checkerWorks && "checker", totalWorks && "all checks", judgeWorks && "judge"].filter(Boolean);
            const backfires = [checkerBackfires && "checker", totalBackfires && "all checks", judgeBackfires && "judge"].filter(Boolean);
            const verdict =
                works.length && backfires.length
                    ? `mixed (works: ${works.join(", ")}; backfires: ${backfires.join(", ")})`
                    : works.length
                      ? `works (${works.join(", ")})`
                      : backfires.length
                        ? `backfires (${backfires.join(", ")})`
                        : "no measurable difference";
            verdicts.push({ skill, section: unit.title, verdict });
            lines.push(
                `| ${skill} | ${unit.title} | ${checks.length ? checks.join("; ") : "none"} | ${checks.length ? fmt(fullOwn) : "–"} | ${checks.length ? fmt(ablOwn) : "–"} | ${fmt(fullTot)} | ${fmt(ablTot)} | ${jr.length ? `${count("full")}/${count("minus")}/${count("same")}` : "not judged"} | ${verdict} |`,
            );
        }
    }
    fs.writeFileSync(path.join(out, "verdicts.json"), JSON.stringify(verdicts, null, 1));

    const control = judged.filter((j) => j.arm.startsWith("control:"));
    if (control.length) {
        lines.push("", "## Judge control", "");
        lines.push(
            `Each pair holds two full-skill outputs of one task, rep r against rep r + ${CONTROL_REP_SHIFT}, judged on the rule of the section.`,
            "First/second/same: pairs where the judge picked rep r, rep r + 3 or neither.",
            "A lean counts as it would for an ablation: every rep leaning one way.",
            "",
        );
        lines.push("| Section | Tasks | First/second/same | Calls with one winner for every pair | Would read as a difference |", "|---|---|---|---|---|");
        for (const name of [...new Set(control.map((j) => j.arm.slice(8)))]) {
            const js = control.filter((j) => j.arm === `control:${name}`);
            const jr = js.flatMap((j) => j.result);
            const c = (w) => jr.filter((x) => x.winner === w).length;
            const nets = [...new Set(jr.map((x) => x.rep))].map((rep) =>
                jr.filter((x) => x.rep === rep).reduce((a, x) => a + (x.winner === "full" ? 1 : x.winner === "minus" ? -1 : 0), 0),
            );
            const lean = nets.length >= 3 && (nets.every((n) => n > 0) || nets.every((n) => n < 0));
            const sweeps = js.filter((j) => j.result.every((x) => x.winner === j.result[0].winner && x.winner !== "same")).length;
            lines.push(`| ${name} | ${js.length} | ${c("full")}/${c("minus")}/${c("same")} | ${sweeps} of ${js.length} | ${lean ? "yes" : "no"} |`);
        }
    }
    const calls = read(path.join(out, "calls.log"))
        .split("\n")
        .filter((l) => /^\d{4}-/.test(l));
    lines.push("", `Calls: ${calls.length}, of which ${calls.filter((l) => l.split("\t").at(-3) !== "ok").length} failed and got retried.`);
    console.log(lines.join("\n"));
}

function sections() {
    for (const skill of ["writing-style", "responding"])
        for (const u of units(skillText(skill)).units) console.log(`${skill}\tminus:${u.slug}\t${u.title}`);
}

const [command, ...rest] = process.argv.slice(2);
const opts = parseArgs(rest);
switch (command) {
    case "sections":
        sections();
        break;
    case "prompt":
        if (!opts.arm || !opts.kind) fail("prompt needs --arm and --kind");
        process.stdout.write(systemPrompt(opts.arm, opts.kind));
        break;
    case "run":
        await run(opts);
        break;
    case "score":
        score(opts);
        break;
    case "judge":
        await judge(opts);
        break;
    case "report":
        report(opts);
        break;
    default:
        fail("usage: node eval/eval.mjs sections | prompt --arm A --kind K | run | score | judge | report");
}
