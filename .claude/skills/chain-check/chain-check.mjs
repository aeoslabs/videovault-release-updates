#!/usr/bin/env node
// Finds work stuck between the links of our change chain (FACTORY.md):
// plan -> build -> checks -> review -> merge -> deploy -> verify on the box -> close the issue.
// Read-only. Needs `gh` signed in (gh api, REST only). No dependencies.
//
//   node chain-check.mjs stuck            open PRs green but unmerged, old PRs, merged PRs whose hq issue is open, boxes behind main
//   node chain-check.mjs merged [days]    merged PRs in the last N days (default 7), grouped by repo, for the weekly digest
//   add --json for machine output

import { execFileSync } from "node:child_process";

const OWNER = "aeoslabs";
const REPOS = [
  "video-vault", "VideoVault-Desktop-App", "VideoVault-Central-Observatory", "videovault-extensions",
  "videovault-oauth-broker", "videovault-release-updates", "videovault-apfs", "videovault-hq",
];
const DAY = 86400000;
const args = process.argv.slice(2);
const json = args.includes("--json");
const mode = args.find((a) => !a.startsWith("--")) || "stuck";

function gh(path) {
  try {
    return JSON.parse(execFileSync("gh", ["api", "-H", "Accept: application/vnd.github+json", path], { encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "pipe"] }));
  } catch (e) {
    const msg = String(e.stderr || e.message).split("\n")[0];
    console.error(`gh api ${path}: ${msg}`);
    return null;
  }
}
function pages(path, max = 5) {
  const out = [];
  for (let p = 1; p <= max; p++) {
    const sep = path.includes("?") ? "&" : "?";
    const page = gh(`${path}${sep}per_page=100&page=${p}`);
    if (!Array.isArray(page)) break;
    out.push(...page);
    if (page.length < 100) break;
  }
  return out;
}
const age = (iso) => Math.floor((Date.now() - Date.parse(iso)) / DAY);

function checksState(repo, sha) {
  const runs = gh(`repos/${OWNER}/${repo}/commits/${sha}/check-runs?per_page=100`);
  const list = runs?.check_runs || [];
  if (!list.length) return "none";
  if (list.some((r) => r.status !== "completed")) return "running";
  return list.every((r) => ["success", "skipped", "neutral"].includes(r.conclusion)) ? "green" : "red";
}

function hqRefs(text) {
  const refs = new Set();
  for (const m of (text || "").matchAll(/(?:videovault-hq#|hq #|hq#)(\d+)/gi)) refs.add(Number(m[1]));
  return [...refs];
}

if (mode === "merged") {
  const days = Number(args.find((a) => /^\d+$/.test(a)) || 7);
  const since = Date.now() - days * DAY;
  const result = {};
  for (const repo of REPOS) {
    const closed = pages(`repos/${OWNER}/${repo}/pulls?state=closed&sort=updated&direction=desc`, 3);
    const merged = closed.filter((p) => p.merged_at && Date.parse(p.merged_at) >= since);
    result[repo] = merged.map((p) => ({
      number: p.number, title: p.title, merged_at: p.merged_at, base: p.base.ref,
      has_notes: /### 3\. Dry run/.test(p.body || "") && !/### 3\. Dry run[\s\S]{0,200}?### 4/.test((p.body || "").replace(/<!--[\s\S]*?-->/g, "").replace(/\|[\s|:-]*\|/g, "")),
      hq: hqRefs(`${p.title}\n${p.body}`),
      first_line: (p.body || "").replace(/<!--[\s\S]*?-->/g, "").split("\n").map((l) => l.trim()).find((l) => l && !l.startsWith("_Requested") && !l.startsWith("#")) || "",
    }));
  }
  if (json) console.log(JSON.stringify(result, null, 2));
  else for (const [repo, prs] of Object.entries(result)) {
    if (!prs.length) continue;
    console.log(`\n${repo} (${prs.length} merged in ${days} days)`);
    for (const p of prs) console.log(`  #${p.number} ${p.title}${p.has_notes ? "" : "  [no dry-run notes]"}`);
  }
  process.exit(0);
}

if (mode !== "stuck") {
  console.error("Usage: node chain-check.mjs stuck|merged [days] [--json]");
  process.exit(2);
}

const findings = [];
const add = (link, item, why) => findings.push({ link, item, why });

// Links 3 to 5: checks, review, merge.
const hqOpen = new Map();
for (const repo of REPOS) {
  for (const p of pages(`repos/${OWNER}/${repo}/pulls?state=open`, 3)) {
    const d = age(p.created_at);
    const item = `${repo}#${p.number} ${p.title}`;
    if (p.draft) { if (d >= 7) add("build", item, `draft for ${d} days`); continue; }
    const state = checksState(repo, p.head.sha);
    if (state === "green" && age(p.updated_at) >= 1) add("merge", item, `green, not merged, quiet ${age(p.updated_at)} days`);
    else if (state === "red") add("checks", item, `checks red, open ${d} days`);
    else if (d >= 7) add("review", item, `open ${d} days (checks ${state})`);
  }
}

// Link 8: merged in the last 14 days but the hq issue it names is still open.
const since = Date.now() - 14 * DAY;
const closeBy = new Map();
for (const repo of REPOS) {
  const closed = pages(`repos/${OWNER}/${repo}/pulls?state=closed&sort=updated&direction=desc`, 2);
  for (const p of closed.filter((x) => x.merged_at && Date.parse(x.merged_at) >= since)) {
    for (const n of hqRefs(`${p.title}\n${p.body}`)) {
      if (!hqOpen.has(n)) hqOpen.set(n, gh(`repos/${OWNER}/videovault-hq/issues/${n}`));
      const issue = hqOpen.get(n);
      if (issue && issue.state === "open" && age(p.merged_at) >= 2) {
        const row = closeBy.get(n) || { title: issue.title, prs: [], newest: Infinity };
        row.prs.push(`${repo}#${p.number}`);
        row.newest = Math.min(row.newest, age(p.merged_at));
        closeBy.set(n, row);
      }
    }
  }
}
for (const [n, r] of [...closeBy].sort((a, b) => b[1].newest - a[1].newest))
  add("close", `hq #${n} ${r.title}`, `${r.prs.length} merged PR(s), last ${r.newest} days ago, issue open: close it or say what is left`);

// Links 6 and 7: server boxes behind video-vault main (pins in each box's stack.yml).
const tree = gh(`repos/${OWNER}/video-vault/git/trees/main?recursive=1`);
const stacks = (tree?.tree || []).map((t) => t.path).filter((p) => /DIFFERENT CLIENT DEPLOYMENTS\/.+\/stack\.yml$/.test(p));
for (const path of stacks) {
  const file = gh(`repos/${OWNER}/video-vault/contents/${encodeURI(path)}?ref=main`);
  if (!file?.content) continue;
  const text = Buffer.from(file.content, "base64").toString("utf8");
  const pins = [...new Set([...text.matchAll(/videovault\/videovault[\w-]*:main-([0-9a-f]{7,40})/g)].map((m) => m[1]))];
  const box = path.split("/").slice(-2, -1)[0];
  if (!pins.length) continue;
  for (const sha of pins) {
    const cmp = gh(`repos/${OWNER}/video-vault/compare/${sha}...main`);
    if (!cmp) continue;
    const behind = cmp.ahead_by;
    const oldest = cmp.commits?.[0]?.commit?.committer?.date;
    if (behind > 0 && oldest && age(oldest) >= 2) add("deploy", `${box} on main-${sha}`, `${behind} commits on main not on this box, oldest ${age(oldest)} days`);
  }
}

if (json) console.log(JSON.stringify(findings, null, 2));
else {
  const order = ["build", "checks", "review", "merge", "deploy", "close"];
  if (!findings.length) console.log("Nothing stuck.");
  for (const link of order) {
    const rows = findings.filter((f) => f.link === link);
    if (!rows.length) continue;
    console.log(`\nStuck at ${link} (${rows.length})`);
    for (const r of rows) console.log(`  ${r.item}: ${r.why}`);
  }
}
