---
name: change-digest
description: Use weekly (Friday) or when VV asks what changed. Writes a one-page "what changed and why" per area (server, Connect, Central, extensions, hq) from the PRs merged in the window, so the people who own the system still understand it. Read-only.
---

# Change digest

"Comprehension debt" is the gap between how much code we ship and how much of it a person understands. Tests can stay green while nobody knows why the system works. This digest pays a little of it back every week.

## Gather

```
node .claude/skills/chain-check/chain-check.mjs merged 7 --json
```

(in hq: `node engineering/skills/chain-check/chain-check.mjs merged 7 --json`). It lists merged PRs per repo with the hq issues they name and flags PRs whose dry-run section is empty. Skip `[skip ci]` stack pins and Dependabot bumps unless they changed behaviour.

## Write

One section per area, at most 6 pointers each, plain words:

- **What changed for people:** one line per change an editor, admin or customer would notice.
- **Why:** the incident or ask behind it, with the hq issue.
- **What to watch:** the boundary it touched and what would show it is wrong (a Central alert, a log line, a support message).
- **Not understood yet:** merged PRs with no dry-run notes, or lights-on PRs without a blind review. Name them; they are where the debt sits.

Keep the whole digest under one page. No customer names in anything that leaves the project.

## Deliver

Post it in the thread as short pointers. When a doc is wanted, write a Claude Doc. Nothing is sent outside the project.
