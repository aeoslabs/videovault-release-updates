# Our software factory

Based on "Software factories, light and dark" by Addy Osmani (addyosmani.com/blog/software-factories), mapped to how VideoVault runs. Read it with [FIELD_READY.md](FIELD_READY.md); it does not replace it.

## The words

- **Loop:** one agent doing one job: gather context, act, check, repeat until done. For us: one thread working one PR.
- **Harness:** what surrounds the loop: CLAUDE.md, skills, `ssh-nas` guards, hooks, CI, memory. It decides what "done" means.
- **Factory:** many loops pulling from one queue (the hq Engg board), drained through checks and a review gate into the fleet, with Central alerts feeding new work back into the queue.
- **Lit, not dark:** machines verify what is cheap to verify; VV judges where a mistake is expensive, and judges early (a short plan), not late (a big diff).

## The chain every change walks

| # | Link | Check that says it is done |
|---|---|---|
| 1 | Plan | field-ready brief; tier from `risk-gate`; lights-on plan answered by VV |
| 2 | Build | one boundary per PR, field-ready steps 2 to 6 |
| 3 | Checks | CI green (tests, design check, field-check, scans) |
| 4 | Review | `blind-review` for releases and every lights-on PR |
| 5 | Merge | on green, by the thread |
| 6 | Deploy | the 8 PM batch pins `main-<sha>` in the box's stack.yml |
| 7 | Verify | the change seen working on the box, measured |
| 8 | Close | hq issue closed with the outcome |

`chain-check` lists everything stuck between two links. Run it at the start of each batch and in the open-loops thread.

## What we hold to

1. **Verification is the limit, not code.** More PRs only help if they can be checked. Prefer adding a check (a test, a field condition, a guard) over adding a feature to an unchecked area.
2. **Spend VV's attention by risk.** `risk-gate` sorts every change. Lights-off rides on green. Lights-on gets a plan first, a blind review, and the top lines of the batch message.
3. **Short loops.** One PR, one boundary, its own check. Past about 20 steps or 400 lines, split.
4. **Architecture is the cheap guard.** Types, test seams, clear boundaries and the fix at the shared boundary (field-ready step 5) catch agent mistakes before review does.
5. **Pay down comprehension debt weekly.** `change-digest` every Friday: what changed, why, what to watch, and what nobody has walked through yet.

## Not yet installed (needs VV's call)

- Lights-off PRs deploying without a typed batch go. That changes automode rules, which only VV merges.
- A nightly unattended clean-up loop (one small PR lowering the design-check baseline). Costs runner time each night.
