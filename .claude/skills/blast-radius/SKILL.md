---
name: blast-radius
description: Use on a diff that touches anything another repo, another NAS box or another process reads (Redis key, BullMQ queue, socket path, DB column, Central heartbeat payload, Connect or extension wire format, feature flag), or when asked "what could this break". Finds the breakage grep cannot see and proves the one fact the change is safe because of by running code.
---

> **VideoVault notes (read first).** Adapted from cursor/plugins pstack `blast-radius` (MIT, commit 728c59d), licence in `LICENSE` next to this file. Cursor parts removed: the multi-model `arena` step (use the `deep` route, or `blind-review` for a wide change) and the `unslop` step. We have 4 apps and about 11 NAS boxes that deploy on their own schedule, so the dangerous breakage is old and new code running side by side. Prove the safety fact with a test or script that runs locally (`pnpm test` or `pnpm test:local`), never against a NAS; a live check on a box goes through `ssh-nas`, read-only. A rename or split of a queue, socket path, Redis key, config key or DB column also follows `TOPOLOGY_MIGRATION_SAFETY_PATTERN.md`. Our CLAUDE.md wins on any conflict.

# Blast radius

Find what a change breaks somewhere else, before it ships. Listing the callers is not the job: grep does that in a second. The job is the breakage grep won't show you.

## Don't trust your own writeup

A writeup that sounds right reads as convincing whether or not it's true. Find the one or two facts the whole change depends on and prove them by running code.

For each fact, get it as far down this list as is cheap, and say where it stopped:

1. You said so. Worthless on its own.
2. You pointed at the line: a real `file:line`, or the library's own source.
3. You showed the bad case can't happen: you walked the failure step by step and it doesn't reach.
4. You ran it: a script or test that calls the real code and fails loud if you're wrong.
5. You reproduced it in the running app (RnD dev, or the released build per field-ready step 6).

Step 4 is usually one small script that imports the same library the app ships and calls the exact function you're worried about.

## Steps

1. **Read the change.** The diff, the symbols it adds, changes and deletes, and what it now does differently, including the part the diff doesn't spell out.
2. **Find the one fact it's safe because of.** Most risky-looking changes are safe because of one fact, like "this call only drops already-dead cache entries". If it holds, most risky cases clear at once. Spend your time here.
3. **Look where grep stops.** Read the source of the library you call at its pinned version. Work out when things run (job retries, worker restart, unmount, a Connect update mid-operation). Follow what a symbol search misses, in our system:
   - Redis keys, BullMQ queue and job names, Unix socket paths shared by containers
   - Drizzle columns and enum values read by workers, Central or reports
   - the Central Observatory heartbeat and telemetry payloads, and Central feature flags
   - Connect, the Premiere and other extensions, and the browser extension talking to the server (old app builds stay in the field for weeks)
   - stack.yml env vars and bind mounts, SMB audit events, cron and boot scripts on the boxes
4. **Be honest about each risk.** Give it a real chance and a real cost. Keep the risks you confirmed; list the ones you checked and cleared separately. Cite a real `file:line`; a search that finds nothing is still an answer; never invent a caller or an API.
5. **Prove the one fact.** Write a script or test that runs the real code, run it, and paste what happened.

## What to hand back

- **What it does.** What changed, including the part that isn't obvious.
- **The one fact it's safe because of.** State it, the step you got it to, and the proof. If you couldn't prove it, write unproven.
- **Risks.** Each names how it breaks, the `file:line`, how likely and how bad, and how to check.
- **Cleared.** What you checked and why it's fine.
- **Before you merge.** The cheapest test or repro that catches the real bug, including the script you wrote. This goes into the PR's Engineering notes.
