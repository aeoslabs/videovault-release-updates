# videovault-release-updates: agent instructions

<!-- hq-common-rules:start. Written by videovault-hq engineering/tools/sync.mjs from engineering/agents/COMMON.md. Do not edit here. -->
## Rules for every VideoVault repo

These rules are the same in all 8 repos. They come from one file in `aeoslabs/videovault-hq` (`engineering/agents/COMMON.md`), which `engineering/tools/sync.mjs` writes into every repo's `AGENTS.md`. Never edit this block in an app: change hq and run the sync. The repo's own rules follow below it.

- **One rules file.** `AGENTS.md` is the only rules file in each repo. `CLAUDE.md` holds one line, `@AGENTS.md`, so Claude Code, Codex and every other agent read exactly the same rules (VV, 16 Dec 2026).
- **Working rules.** `WORKING_RULES.md` in hq applies to every thread and session: brief, one goal, answer first, close the loop. `CLAUDE_CAPABILITIES.md` in hq says what a cloud thread, ys-mac-mini and RnD can each reach. Read both before planning.
- **Field-ready before code.** Every change follows `docs/engineering/FIELD_READY.md` (skill `field-ready`): read how each outside piece behaves from its docs or source, dry run the code by hand, ask VV the product questions before code, build it debuggable, step through the real path in a debugger, tests last, one release when VV asks. Debug tools stay in dev builds; customers never get them. `docs/engineering/` and `.claude/skills/` in an app are copies from hq `engineering/`: never edit them there, change hq and run `node engineering/tools/sync.mjs <repo>`.
- **Use the engineering skills by name** when their moment comes, not only when asked (VV, 11 Dec and 16 Dec 2026): `field-ready` before building, `risk-gate` when a change is planned and before merge, `blast-radius` on any diff another repo, box or process reads, `engineering-principles` for data shapes, retries and shared state, `benchmark-checklist` before reporting a measured number, `blind-review` before merging a release PR, `pr` for PR bodies, `writing-for-agents` when editing skills or this file, `chain-check` at the start of each batch, `change-digest` weekly, `handoff` on a goal change or past about 150 replies.
- **Design system.** UI, message and component work follows hq `design-system/` (copied into apps as `docs/design-system/`); read its `AGENT_RULES.md` first. Change it only in hq.
- **Secrets.** Never paste a secret in chat or commit one. If one is pasted or leaks, contain it: remove it, restrict where it reached, and tell VV. Never rotate, revoke or regenerate any key, token or password unless VV himself asks for it, in his own words (VV, 16 Dec 2026).
- **No em dashes** (U+2014) anywhere an agent writes: replies, docs, commits, PR bodies, code comments. Use a period, comma, colon, semicolon or parentheses.
<!-- hq-common-rules:end -->
