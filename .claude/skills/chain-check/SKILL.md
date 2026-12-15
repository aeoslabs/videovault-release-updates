---
name: chain-check
description: Use at the start of the daily batch, in the open-loops thread, and whenever asked what is stuck. Lists work stuck between the links of the change chain (draft, red checks, unreviewed, green but unmerged, boxes behind main, merged but the hq issue still open) across all 8 repos. Read-only.
---

# Chain check

Every change walks one fixed chain (`docs/engineering/FACTORY.md`, in hq `engineering/FACTORY.md`):

plan → build → checks → review → merge → deploy → verify on the box → close the issue

Work rarely fails inside a link. It stalls between them: a green PR nobody merged, a merged fix no box runs, an issue left open after the work shipped. This check finds those.

## Run

```
node .claude/skills/chain-check/chain-check.mjs stuck
```

(in hq: `node engineering/skills/chain-check/chain-check.mjs stuck`). Needs `gh` signed in. Read-only; about 2 to 4 minutes for all 8 repos. `--json` for machine output.

What each section means and what to do:

| Stuck at | Means | Do |
|---|---|---|
| build | draft for 7+ days | finish it or close it with a reason |
| checks | checks red | fix, or close a stale Dependabot bump |
| review | open 7+ days, no green checks | review, or close with a reason |
| merge | green, quiet a day or more | merge on green (lights-off), or name the go it waits for (lights-on, see risk-gate) |
| deploy | a box's pin is 2+ days behind video-vault main | the 8 PM batch carries it, or say why the box is held |
| close | hq issue still open after its PRs merged 2+ days ago | verify on the box, then close it, or comment what is left |

## Rules

- Report the counts per link first, then only the rows someone must act on today. VV reads short pointers.
- Never close an issue just because the check lists it: verify on the box first (link 7). Several PRs may serve one issue that still has work left.
- Never merge a lights-on PR because it shows as green here.
