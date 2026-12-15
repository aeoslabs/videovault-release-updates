---
name: benchmark-checklist
description: Use before you report or act on a number you measured (a speedup, regression, throughput in mbps or gbps, latency, transfer time, or an AI model's accuracy). Names the limiter and rules out that the number measured something other than the work.
---

> **VideoVault notes (read first).** Adapted from cursor/plugins pstack `benchmark-checklist` and `principle-explain-the-number` (MIT, commit 728c59d), licence in `LICENSE` next to this file. Cursor playbook references removed. Measure on RnD or ys-mac-mini, or read-only on a client box through `ssh-nas`; never load-test a client server without VV's go. Speeds go in mbps or gbps. For AI models, published benchmark numbers come first and our own accuracy numbers are never shown to customers. In a PR body give one number with its run count, range and limiter. Our CLAUDE.md wins on any conflict.

# Benchmark checklist

Answer each question with evidence from a run, not a guess about the code.

For a quick ballpark VV asked for, one run is enough: still check questions 4 and 7, and say it is one run. A choice between options is never a ballpark.

## Before you run anything

- Write the claim you expect to make, in the words you would ship ("proxy share link starts in 1.2 s at p50 from home on Youngun"). Name the result that would change the decision, and the noise floor.
- Read the measurement script: what it times, counts and ignores.
- Check load (`uptime`, core count). If the machine is busy and you cannot stop it, interleave the sides so both see the same noise, and say so.

## The questions

1. **Why not double?** Name the limiter: the resource or code path that bounds the result, from a profile or counters taken during a run you do not report (CPU per process, `node --cpu-prof`, I/O wait, `zpool iostat`, NIC counters). Watch the load generator too. If a change did not move the number, the limiter explains why.
2. **Was it tuned?** Run every side the way production runs it: release builds, production flags and env, the same versions, data and cache state. If one side runs on defaults, you compared configurations, not implementations.
3. **Did it break limits?** Do the arithmetic: bytes per second against disk and link speed (a 1 gbps link moves at most about 110 MB/s), operations against cores. Removing a piece that takes 10% of the run can make it at most about 11% faster. A result past a limit measured a cache, a no-op or a bug.
4. **Did it error?** Count failures and non-success responses, and check outputs are correct, not just present. Rejections are fast; timeouts and retries are slow.
5. **Does it reproduce?** At least 5 runs per side, alternating A, B, A, B. Report median and range. A gap smaller than run-to-run spread is no measurable difference.
6. **Does it matter?** Next to any micro result, measure the path an editor waits on, with real file sizes and concurrency, and report the micro result as a share of the whole.
7. **Did it even happen?** Confirm the work ran inside the timed region: the request reached the server, the bytes were written, the result was used. Lazy code and timeouts produce numbers for work that never happened.

## Report

- Lead with the verdict: faster, slower, no measurable difference, or inconclusive.
- Give the number with its unit, run count, range and limiter: "p50 41 ms to 33 ms, median of 7 runs per side, range 32 to 35 ms after, bound by JSON parsing on one core."
- Call it inconclusive when you cannot name the limiter, a side ran untuned, or you could not check questions 4 and 7. Name the gap.
