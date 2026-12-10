---
name: handoff
description: Compact the current conversation into a handoff document for another agent to pick up.
argument-hint: "What will the next session be used for?"
disable-model-invocation: true
---

> **VideoVault notes (read first).** Vendored from mattpocock/skills (MIT, commit de544d8), licence in `LICENSE` next to this file. Only the SKILL.md and its sibling .md files were taken (no Codex `agents/` metadata, no scripts). Write the note into the repo, not the OS temp folder: in video-vault `VIDEOVAULT CONTEXT/AI WORKING SESSIONS/`, elsewhere the repo's session-notes folder, and link it from the issue on the aeoslabs/videovault-hq board. Write one when the goal changes or a thread passes about 150 replies (WORKING_RULES section 3). Under suggested skills, name our own first (field-ready, systematic-debugging, verification-before-completion). Our CLAUDE.md and WORKING_RULES.md win on any conflict.

Write a handoff document summarising the current conversation so a fresh agent can continue the work. Save to the temporary directory of the user's OS (`$TMPDIR`, else `/tmp`; `%TEMP%` on Windows) - not the current workspace.

Start the document with the date and time you wrote it, and tell the next agent that every claim was true then but may have moved on: check any state (branches, PRs, issues) before acting on it.

Include a "suggested skills" section in the document, naming which skills the next agent should call the Skill tool for.

Do not duplicate content already captured in other artifacts (specs, plans, ADRs, issues, commits, diffs). Reference them by path or URL instead.

Redact any sensitive information, such as API keys, passwords, or personally identifiable information.

If the user passed arguments, treat them as a description of what the next session will focus on and tailor the doc accordingly.
