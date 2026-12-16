# Engineering: field-ready

How we build features so they work in the field the first time. Start with [FIELD_READY.md](FIELD_READY.md).

| File | What it is |
|---|---|
| `skills/icm-architect/` | From rindig/icm-architect (MIT, 8bc2f56), added 14 Dec 2026 (hq #986): folder workspaces for agents with a check per step, and docs built from sources with every quote checked. `viz.py` left out (loads code from a CDN); never Restructure a repo without VV's go (CLAUDE.md as a pointer to AGENTS.md is now the rule everywhere, VV 16 Dec 2026) |
| [FIELD_READY.md](FIELD_READY.md) | The 7 steps, the 15-release run that led to them, how to debug each part, VV's decisions |
| [FIELD_CONDITIONS.md](FIELD_CONDITIONS.md) | What the real world does to the whole product (Connect, server, web, extensions, Central), one row per real incident |
| [FACTORY.md](FACTORY.md) | The change chain (plan to closed issue), lights-off and lights-on changes, short loops, comprehension debt |
| [agents/COMMON.md](agents/COMMON.md) | The rules every repo shares. `tools/sync.mjs` writes them into each app's `AGENTS.md` between markers; each app's `CLAUDE.md` is the one line `@AGENTS.md` (VV, 16 Dec 2026). `sync.mjs --check` fails when a repo drifts |
| [PR_NOTES.md](PR_NOTES.md) | The "Engineering notes" section every app's PR template carries |
| `skills/field-ready/` | Our skill: walks the 7 steps and asks VV the product questions |
| `skills/premortem/` | From parcadei/Continuous-Claude-v3 (MIT, d07ff4b): verified risks, used at the end of the dry run |
| `skills/brainstorming/` | From obra/superpowers (MIT, 22f0b46): the brief and the questions, steps 1 and 4 |
| `skills/verification-before-completion/` | From obra/superpowers: no "done" without fresh evidence, steps 6 and 7 |
| `skills/systematic-debugging/` | From obra/superpowers: root cause first, for every field issue |
| `skills/risk-gate/` | Our skill: sorts each change into lights-off (merge on green) or lights-on (plan to VV first, blind review, top of the batch) |
| `skills/chain-check/` | Our skill + script: lists work stuck between links of the chain across all 8 repos, read-only |
| `skills/change-digest/` | Our skill: weekly one-page "what changed and why" per area |
| `skills/blast-radius/` | From cursor/plugins pstack (MIT, 728c59d): what a diff breaks beyond grep, one safety fact proved by running code |
| `skills/benchmark-checklist/` | From pstack: vet a measured number (limiter, tuning, errors, repeats) before reporting it |
| `skills/engineering-principles/` | 8 pstack principles merged into one skill: idempotency, shared state, domain model, boundaries, tests, premise |
| `skills/why/` | From pstack, typed only: why code is this way, from commits, PRs, issues and RCAs |
| `skills/test-value-audit/` | Ported from garrytan/gstack test-audit (MIT, be20e6f), typed only: retire low-value tests in approved batches |
| `skills/blind-review/review-checklist.md` | Ported from gstack review: where the blind reviewer looks and the blocker gate |
| `skills/pr/`, `skills/writing-for-agents/`, `skills/codebase-design/` | From mattpocock/skills (MIT, de544d8): PR body shape, writing skills and CLAUDE.md, deep-module vocabulary |
| `skills/handoff/`, `skills/retro/`, `skills/to-questionnaire/`, `skills/wait-what/` | From mattpocock/skills, typed only: handoff note, session retro, questionnaire for someone else, re-explain plainly |
| `tools/breakpoints.mjs` | Breakpoints for agents: attach to `--inspect`, print values, set state, hold a pause; one line per hit |
| `tools/field-check.mjs` | The CI check. Warns on missing notes, never fails |
| `tools/sync.mjs` | Copies all of this into an app |

The third-party skills are installed as named skills only, with no hooks, the same way ponytail was. Each starts with a "VideoVault notes" block saying how it differs here; brainstorming's description was narrowed so it does not fire on every task. Their licences sit next to each SKILL.md.

To update an app after changing anything here:

```
node engineering/tools/sync.mjs ../VideoVault-Desktop-App
node engineering/tools/sync.mjs ../video-vault
```

`--check` tells you whether an app is behind. A nightly job, "Harness drift check" in `videovault-tech/vv-builds` (19:00 IST), runs `--check` for engineering and the design system on all 7 apps. On drift it comments on the open hq issue labelled `harness-drift` (or opens one) and the run goes red (VV, 16 Dec 2026). Fix drift in hq, then sync; never in the app.

## Third-party packs reviewed 10 Dec 2026 (hq #973)

What was taken is in the table above. What was left out, and why:

- **garrytan/gstack**: not installed as a whole. Its setup adds global hooks to `~/.claude/settings.json`, checks GitHub for updates at every skill start, sends code to Codex for "outside voice" reviews by default, asks for telemetry, needs Bun, and its `/ship` and `/land-and-deploy` push, open PRs and deploy, which clashes with one deployer. Every gstack skill calls its own binaries, so only two plain-text methods were ported. office-hours, autoplan, plan reviews, spec, retro and context-save duplicate field-ready, brainstorming, addyosmani's skills or our handoff notes. careful/guard/freeze are hooks; if VV wants a destructive-command guard, it should be `permissions.deny` rules in a PR he merges.
- **cursor/plugins pstack**: poteto-mode and its playbooks are an always-on mode with their own model routing, merges and force-pushes; setup-pstack writes `~/.claude/rules`; arena, swarm, interrogate and no-prose rely on other vendors' models; make-bot-ui runs `curl | sudo sh`; benny posts to Slack. Duplicates skipped: architect, how, tdd, figure-it-out, in-your-own-words, sharpen, recall, unslop, technical-writing, and 16 principles that ponytail, systematic-debugging, verification-before-completion and WORKING_RULES already cover. Two principles clash with mixed-version fleets and were dropped.
- **mattpocock/skills**: code-review (would shadow the built-in /code-review), tdd, diagnosing-bugs, research, grill-me/grilling/grill-with-docs, to-spec and domain-modeling duplicate what we have. implement, implement-spec, triage, wayfinder, to-tickets and setup-matt-pocock-skills assume their own tracker labels and flow instead of the hq board. wizard writes secrets and hands people commands. git-guardrails and setup-pre-commit install hooks. misc/ and in-progress/ are frozen or unfinished.

The vendored skills keep their upstream text below a "VideoVault notes" block, with no hooks and no scripts that run on their own. Typed-only skills (`disable-model-invocation`) cost no context until someone types their name.
