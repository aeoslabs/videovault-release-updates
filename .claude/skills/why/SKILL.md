---
name: why
description: Answer why VideoVault code or a setting is the way it is, from the record (commits, PRs, board issues, RCAs), with citations.
disable-model-invocation: true
---

> **VideoVault notes (read first).** Adapted from cursor/plugins pstack `why` (MIT, commit 728c59d), licence in `LICENSE` next to this file. Run it before changing anything that has an RCA or a VV decision behind it. Our CLAUDE.md wins on any conflict.

# Why

Answer from the record, not the code. Read the commits and PR discussions that introduced the target and each later change (`git log -S`, `git log -L`, `gh api` for PR threads and review comments), the hq board issues they link, `engineering/FIELD_CONDITIONS.md` rows, and the RCAs and handoffs in `VIDEOVAULT CONTEXT/AI WORKING SESSIONS/`. Use other sources only if that trail is thin.

Cite what the authors wrote (PR number, commit, issue, file), mark your own inferences as inferred, and say what the record does not answer. Keep the answer to a few short pointers.
