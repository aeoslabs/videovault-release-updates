---
name: risk-gate
description: Use when a change is planned (before code) and again before merge, for every PR in any VideoVault repo. Sorts the change into lights-off (machines verify, merge on green) or lights-on (VV's judgment upstream, blind review, listed first at the batch), labels the PR and writes the tier in its Engineering notes.
---

# Risk gate: lights-off or lights-on

From "software factories" (Addy Osmani): give a change only as much autonomy as can be checked cheaply. Human review is the scarce step, so spend it where a mistake is expensive and put it before the code, not after.

This skill changes nothing about who may merge or deploy. Merge on green, build on go, the 8 PM batch and every rule in WORKING_RULES stay as they are. It decides where VV's attention goes.

## Step 1: pick the tier (at planning time)

**Lights-on** if the change touches any of these. One hit is enough.

- Sign-in, sessions, roles, permissions, who can see or change what
- Client isolation: anything that decides which customer sees which data, names, files or servers
- Deleting or expiring customer data: retention, cleanup, catalog heal, trash, drive deletes
- Money: billing, Cloudflare/AWS spend, paid build minutes
- Secrets, keys, tunnels, firewall, SMB/NFS/network settings on a box
- Drive save path (saves must land in the open file, FC rows for power cut and route switch)
- Database migrations that drop, rename or rewrite; queue, socket path, Redis key or config key renames
- Public contracts: the API Connect or extensions call, Central heartbeat payload, review link URLs
- A Connect release, or a change to Claude's own permission rules (automode rules)

**Lights-off** otherwise, typically:

- Docs, tests, copy drafts in the catalogue, design check fixes
- Code behind a Central flag that is off on every box
- Refactors whose behaviour is pinned by existing tests
- CI changes marked `[skip ci]`, lint and baseline cleanups, patch-level dependency bumps with green CI

When unsure, it is lights-on. To see what a diff really touches beyond the files it changes, run the `blast-radius` skill first.

## Step 2: what each tier needs

| | Lights-off | Lights-on |
|---|---|---|
| Before code | field-ready brief as usual | a plan of at most 10 lines in the field-ready step 4 batch to VV: what changes, blast radius (which boxes, which people), how to undo it |
| Checks | CI green | CI green, plus `blind-review` always (not only for releases) |
| Merge | on green, by the thread | on green, by the thread, after the plan was answered |
| At the batch | rides silently | listed first in the batch message, one line each: what and the undo |

## Step 3: mark it

1. First line of the PR's Engineering notes: `Tier: lights-off` or `Tier: lights-on (<which bullet>)`.
2. Label the PR: `gh api -X POST repos/aeoslabs/<repo>/issues/<n>/labels -f "labels[]=lights-on"` (or `lights-off`). The label is made on first use.
3. If the work grows into a lights-on bullet mid-way, change the tier and send the plan before going on.

## Keep loops short

One loop is one PR with its own check. Agents hold the thread for about 10 steps and lose it past about 20. If a change needs more than one boundary or more than about 400 changed lines, split it into PRs that each pass CI alone.
