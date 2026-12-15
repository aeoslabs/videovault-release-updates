---
name: engineering-principles
description: Design rules for field-ready steps 3 and 5. Use when choosing data shapes or types, writing anything that retries or restarts (jobs, boot scripts, deploys), letting two actors write the same state, validating input from outside, writing or judging a test, or when two fixes built on one idea have both failed.
---

> **VideoVault notes (read first).** Eight principles adapted from cursor/plugins pstack (MIT, commit 728c59d), licence in `LICENSE` next to this file, merged into one skill so they cost one description instead of eight. Left out on purpose: the ones ponytail, systematic-debugging and verification-before-completion already own, and two that clash with our fleet (`migrate-callers-then-delete-legacy-apis`, `outcome-oriented-execution`): boxes deploy on their own schedule, so an old queue, socket path, Redis key, config key or DB column is never deleted in the release that adds the new one (`TOPOLOGY_MIGRATION_SAFETY_PATTERN.md`). Our CLAUDE.md wins on any conflict.

# Engineering principles

| When | Principle |
|---|---|
| Two fixes sharing one idea failed the same check | 1. Attack the premise |
| Work is more than a couple of obvious edits | 2. Build the lever |
| Anything that can run twice, crash, retry or restart | 3. Make operations idempotent |
| Two actors may write the same file, key, row or branch | 4. Separate before serializing |
| Choosing types, data shapes, state | 5. Model the domain |
| Data crosses into our code | 6. Boundary and type discipline |
| Writing, changing or keeping a test | 7. Test behavior, not implementation |
| A guard, retry or catch is the proposed fix | 8. A guard is a fix only for a legitimate state |

## 1. Attack the premise

Write down the one sentence every failed fix assumed. Before the next fix, find an observation that would come out differently if it were false, and make it; look at how the failures are distributed, not only how large they are. If the evidence contradicts the premise, look for what the failures share that it did not predict.

## 2. Build the lever

When the work isn't trivial, build the tool that does or proves it (a script, codemod or rerunnable check) instead of doing it by hand. Do the first unit by hand, then build the tool and prove it by rerunning it on that unit; make it safe to rerun. Build the smallest script that does the job, never a framework. Commit it when the work outlives the session.

## 3. Make operations idempotent

Every state-changing step converges to the right state however many times it runs and wherever the last run stopped. Read the current state, compare it to the goal, apply only the difference. Anything a run leaves behind (a lock, a temp file, a half-written row, a claimed BullMQ job) must be recognizable as stale by the next run. Write to a temporary path and rename into place. The test: what happens if this runs twice, or crashed at every possible point? This covers BullMQ retries, boot and cron scripts, deploys that stop halfway, and Connect saves cut by a route switch or power cut.

## 4. Separate before serializing shared state

When concurrent actors might write the same thing, first ask whether they publish independent facts. Default to giving each actor its own file, key, row or branch, and merge where the state is read. Only when one shared target is a real invariant, serialize structurally (one writer, a lock, compare-and-swap, sequential phases). Instructions are not concurrency control.

## 5. Model the domain

Get the data shape right before writing logic: define core types early and trace every access pattern. Encode the domain in a structure (a state machine, a discriminated union, a map or registry) instead of scattered booleans and if/else chains, so invalid states cannot be represented. Keep boring code when the shape is clear, local and unlikely to grow. The sign you skipped this: a second boolean that must stay in sync with the first.

## 6. Boundary and type discipline

Validate, narrow types and handle errors where data crosses a boundary (tRPC input, REST routes, env and stack.yml config, TrueNAS and Central responses, SMB audit events, files from editors). Parse it into a typed model there (zod, drizzle types); inside, trust the types. Derive types from the authoritative schema instead of hand-writing a parallel one. Brand primitives that mean different things (a dataset path and a share path are both strings). Keep business logic in pure functions; the shell that calls them stays thin.

## 7. Test behavior, not implementation

A test claims what callers can observe: return values, errors, state they can read back, effects on outside systems. Judge it against two imagined edits. Break the behavior: if it still passes, it proves nothing (loose assertion, expected value computed by the code under test). Change the internals and keep every observable result: if it fails, it is pinned to the implementation. Keep tests that catch the first and survive the second. Derive expected values from the requirement; assert the error type callers branch on, not the message.

## 8. A guard is a fix only for a legitimate state

Trace the symptom to the first place the system went wrong and fix it there. A guard, retry or swallowed error is a fix only when the state it handles is legitimate (a real network drop, a real power cut); otherwise it hides the bug.
