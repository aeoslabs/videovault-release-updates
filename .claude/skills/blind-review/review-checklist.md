# Review checklist (for the blind reviewer)

Ported from garrytan/gstack `review/checklist.md` and `review/references/blocker-gate.md` (MIT, commit be20e6f), licence in `LICENSE-gstack` next to this file. Cut: every gstack binary call, the Codex "outside voice", approval-class receipts, Rails and Python examples (rewritten for our stack), and the "completeness" push that clashes with ponytail. This file is a list of places to look; FIELD_CONDITIONS.md stays the main lens.

## First line: PR type

Write `PR type: <type>` first: docs-only, CI/infra (`.github/**`, Dockerfiles, compose, stack.yml), scripts/tooling (`*.sh`, `*.ps1`, Makefiles, lint config), application (everything else, including skill Markdown and prompts), or mixed. On a non-application diff always run Gate integrity, Shell injection and CI pipeline, and name the other categories as not applicable in one line.

## Pass 1: critical

**SQL and data safety.** String-built SQL instead of drizzle's `sql` template parameters. Check-then-set that should be one atomic `UPDATE ... WHERE old_status = ...`. Direct writes that skip the router's validation. N+1 queries in a loop or a tRPC list.

**Races.** Read-check-write without a unique index or a caught duplicate-key error. find-or-create without a unique index. Two BullMQ workers, two Connect copies or two boxes acting on the same row, file or key.

**AI output trust boundary.** Model-produced values (paths, emails, URLs, names, JSON) written to the DB, the filesystem or a mail without shape checks. Model-produced URLs fetched without an allowlist (SSRF to the NAS or TrueNAS API). Model output stored and later fed back as instructions.

**Shell injection.** `exec`, `child_process` with `shell: true`, `ssh` or `docker exec` command strings built from user, file or model input; use argument arrays. Odd file names (spaces, quotes, trailing space, U+F028) reaching a shell.

**Enum and value completeness.** A new enum value, status, flag name or accepted file type: read (not just grep) every consumer that switches on, filters by or displays it, including the worker, Central, Connect and reports outside the diff. A loosened validator breaks unchanged consumers.

**Gate integrity.** A gate is anything that would have failed this change: a test, assertion, timeout, threshold, lint rule, type check, CI job, the design-check baseline. Read every hunk that removes, skips, disables or relaxes one, and ask: does this silence the failure it was added for, or is it justified by a measurement in this diff? Gate findings always go to the author or VV to decide; never auto-fix them. A test that cannot fail (asserts its own setup, mirrors the code) is a finding too.

## Pass 2: informational

- **Column and field names** in drizzle queries against the real schema; a wrong name can return empty silently.
- **Time windows**: "today" keys in IST vs UTC, hourly vs daily buckets for the same data.
- **Timing-dependent tests**: wall-clock bounds or fixed sleeps then assert; raising a bound or adding a retry to pass a flake is a Gate integrity finding.
- **Type coercion at boundaries**: numbers that become strings through JSON, env or query params before a compare or a hash.
- **CI pipeline**: actions pinned to a tag or SHA, scripts in strict mode, nothing moved onto paid GitHub-hosted runners, no accidental `[build]`.
- **Repo conventions**: a new tool that repeats an existing one, a script the runners' OS cannot run.

## Sideways sweep (every finding)

- **Siblings.** Grep the same pattern at every other entry point (routes, tRPC procedures, workers, cron, Connect IPC); rate on the worst one and list them as one finding.
- **Always critical:** data loss, a skipped trust boundary (auth, client isolation, a share or review link check, redaction), uncapped spend (a paid call or retry with no cap).
- **A new cache in front of a guarded call:** name every check a hit skips (auth, quota, flag, freshness).
- **A changed function with a twin:** web app and Connect, server and worker, bash and TS copies left unchanged.

## Blocker gate

A finding is blocking only when all four hold:

1. Exact `path:line` for the bug and for each affected caller or consumer.
2. The line quoted verbatim from disk; drop the finding if the line does not say what you thought.
3. A concrete reachable input or sequence, traced step by step to the failure.
4. Callers, validators, types and middleware read to confirm nothing already prevents it.

A verified concrete bug stays blocking even when tests cannot run. Never blocking: speculative "what if a future caller", style or naming, null checks a type guard already covers, duplicate root causes (merge them into one finding with all anchors).

## Do not flag

Harmless redundancy; "add a comment explaining this threshold"; assertions that already cover the behavior; consistency-only rewrites; regex edge cases the input can never reach; missing error handling where the caller or framework already owns it; "function too long" for a switch, config or test table; hardcoded values in test fixtures; `Math.random()` outside security code. Zero findings is a valid result.
