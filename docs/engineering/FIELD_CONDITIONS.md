# Field conditions

What the real world does to our software, across the whole product. Steps 1, 3 and 6 of `FIELD_READY.md` use this list: pick the rows that apply, walk the code with each one in the dry run, and break the real path the same way at a breakpoint.

Every row comes from a real incident. A new field issue adds a row in the same PR as its fix. IDs never change or get reused; the CI check reads them.

"Applies to": C = Connect, S = server (web app, API, workers on a box), W = web app in a browser, X = editor extensions, CO = Central.

## Network and remote

| ID | Condition | Applies to | Came from | Cheapest way to check |
|---|---|---|---|---|
| FC-NET-1 | Editor at home: 1 to 10 Mbps, high latency | C, X, W | Soham, slow drive, 10 to 12 Nov 2026 | Dry run with a read that takes minutes; breakpoint holding the read (`pauseMs`) |
| FC-NET-2 | The other side stops answering mid-operation | C, S, X | Mac froze with Connect closed, 12 Nov 2026 | Breakpoint in the call, kill the other process while paused |
| FC-NET-3 | First answer takes longer than our timeout | C, S | "Operation timed out" on Connect 1.3.289 | Read the timeout's source; hold a breakpoint past it |
| FC-NET-4 | A box is flaky or offline (router DNS, Tailscale, power) | S, C, CO | POD1 flaky link; LF2 router DNS, 10 Nov 2026 | Dry run every call to the box with "no answer"; check what the user sees |
| FC-NET-5 | Cloudflare tunnel or Worker in the path changes or drops requests | S, W | Review link downloads, LF2, 10 Nov 2026 | Read the Worker code; dry run with a cut or replayed request |
| FC-NET-6 | macOS Local Network privacy is off for our app, so office addresses are refused at once and we look remote | C | Office check said Working remotely in the office, hq#546, Nov 2026 | Turn Local Network off for the dev build in System Settings and read the error code and its time at the connect call |
| FC-NET-7 | Central Observatory is down or answers 5xx for hours, while the VideoVault Server is fine (every access pass comes from Central) | C, S, CO | Supabase quota restriction, all grants 500, 27 Aug 2026 (hq#139) | Breakpoint on the Central call and throw `Request timeout` or `API error 500`; check what still works on the saved answer and what the person reads |
| FC-NET-8 | Editor away from the office: the server's office address (LAN IP, NAS name) does not answer ping, while the server works over its public address | C | Connect said "losing 100% of data" at home, Schbang build, 29 Nov 2026 | Run the background check with every office address unreachable; a value that could not be measured must stay "not measured", never 0 or 100 |
| FC-NET-9 | The server's main uplink keeps its link light, but the switch or router behind it stops passing traffic (power cut, switch lost its config), so only a second port can reach the router | S | Schbang offline about 2 hours after an office power cut, 4 Dec 2026 (hq#892) | Read what the bond and the healer treat as "up" (carrier is not a path); dry run with carrier 1, gateway silent and the backup port answering ARP |

## Processes and deploys

| ID | Condition | Applies to | Came from | Cheapest way to check |
|---|---|---|---|---|
| FC-PROC-1 | The process quits, crashes or updates mid-work | C, S | Drive hang when Connect quit, 12 Nov 2026 | Breakpoint mid-work, kill the paused process, restart, read the state |
| FC-PROC-2 | A deploy lands while jobs or sockets are in flight | S | Stale socket bind-mount; in-flight BullMQ job lost after a queue split | Read `TOPOLOGY_MIGRATION_SAFETY_PATTERN.md`; dry run old and new code side by side |
| FC-PROC-3 | TrueNAS middleware is slow, locked or restarting (large smb.db WAL) | S | LF1 backup stuck since 18 Oct 2026 on a TrueNAS lock | Dry run every middleware call with "hangs" and "errors"; read the middleware docs |
| FC-PROC-4 | A customer file is broken or unusual and a tool we run on it (ffmpeg, ffprobe) waits forever | S | Footage search decode slot held for good by one bad file, hq#693, Nov 2026 | Swap the tool for a wrapper that sleeps forever on one file; the job must skip that file with its reason and finish, with no child left behind |
| FC-PROC-5 | A project is big (tens of thousands of faces, hundreds of transcripts), so one search, people list or index build is seconds of CPU in the one process that also serves videos and stills | S | Seek in Connect hung 20 s, then 504; grouping 45,600 faces held footage search for about 20 s, AEOS, 29 Nov 2026 (hq#769) | Time the work at the real project size with an event-loop timer running (longest gap between 10 ms ticks); any gap over 100 ms means a range request waits that long |
| FC-PROC-6 | Several processes in one container each fit the memory limit, but together they pass it; work we never counted (ffmpeg next to the model processes) is what tips it, and the kernel kills one | S | Footage search killed for memory 3 times, Schbang 8 GB limit, 29 to 30 Nov 2026 (hq#806) | Add up the measured peak of every process that may run at once (ps anon-rss at the worst moment), including helpers like ffmpeg, and compare with the limit the budget uses |
| FC-PROC-7 | The box boots without a network route, so TrueNAS refuses to start Docker and never tries again: no website, Tailscale or Cloudflare until a person acts | S | Schbang, 4 Dec 2026: `Unable to determine default interface` at 16:43, Docker up only at 17:54 (hq#892) | Read middleware `docker/state_management.py` (start only on system ready, daily check never starts); dry run boot with no route, then the route coming back |

## Disk and data

| ID | Condition | Applies to | Came from | Cheapest way to check |
|---|---|---|---|---|
| FC-DISK-1 | Disk nearly full, or smaller than we assumed | C, S | 191 GB cache reserve on a disk with 98 GB free, 10 Nov 2026; POD1 pool 98% full | Set the free-space variable at a breakpoint (`do`) |
| FC-DISK-2 | External disk unplugged or read-only | C | Cache on "Veer (W+M)" | Breakpoint before the write, detach a disk image, resume |
| FC-DISK-3 | Partial files that look complete (sparse cache) | C | Premiere black frames, 12 Nov 2026 | Read the dependency's docs; assertion that nothing reads the cache folder |
| FC-DISK-4 | A pool is degraded or has no redundancy | S | POD1 raidz1 degraded; Hustle stripe with no redundancy | Read `zpool status` handling; dry run with a pool in DEGRADED |
| FC-DISK-5 | A file we write is complete but its codec does not open in the editor's app (AV1 or VP9 in an MP4) | S, W, C | TeenBandar 4K YouTube B-Roll in AV1 would not open in Premiere or QuickTime, 14 Nov 2026 | ffprobe the output in the debug run; default choices pick a codec Premiere and QuickTime open (H.264), anything else is labelled |
| FC-DISK-6 | A cloud copy outlives what it was made for: the link's date changed after the upload, or the link never expires | S, CO | 323 GB of originals on 29 expired LF2 review links never removed; YAAS R2 bill, 20 Nov 2026 | Dry run every path that changes the owner's date (expire, extend, reactivate, reuse) and check the copy's date; report-only sweep for what is already stuck |
| FC-DISK-7 | An app saves by writing a temp file and renaming it over the original (After Effects, Premiere, Office), seconds after writing it, onto a file our layer may not delete (a server file under the drive's read-only union) | C, X | After Effects "Could not rename the file ... .29532.29536.aep", Schbang streaming drive, 3 Dec 2026 (hq#863) | Run the save sequence against the real layer with the rename both inside and after any write-back or debounce window (here 5 s); the save must land and the original must stay untouched |
| FC-DISK-8 | A source site serves picture and sound as separate streams whose type we did not expect (Pinterest HLS: video only, audio as mp4 not m4a), so a picked quality downloads without sound | S, W, C | Youngun Pinterest B-Roll saved with no audio, 9 Dec 2026 | ffprobe the output for an audio stream in the debug run; `yt-dlp -F` the real link and simulate the format string; every "+audio" option comes before a bare format id |

## Names and input

| ID | Condition | Applies to | Came from | Cheapest way to check |
|---|---|---|---|---|
| FC-NAME-1 | Mac names ending in a space or a dot (U+F028, U+F029 over SMB) | C, S, X | "Raw Footage ", 12 Nov 2026 (also 4 failed drive prefetches on LF2: the drive returned the typed path that did not exist, Connect #121); 5 Predictions, 15 Oct 2026 | Find the shared path boundary; dry run with that name through every caller; a path that is not there must fail at the boundary, never be handed on |
| FC-NAME-2 | Other odd names: Unicode NFD, emoji, long paths, Windows reserved names | C, S, X | Push refusals, Oct 2026 | Same, with each name |
| FC-NAME-3 | A folder the user points us at was renamed or deleted | S, C | Remote Sync tasks on renamed folders, Hustle and POD1 | Dry run with the path gone; what the user sees and what recovers it |
| FC-NAME-4 | The same folder name exists in several projects ("2026", "December", "Assets"), so a path matched by folder name alone picks the wrong project | S, W, C | Youngun B-Roll: "2026" picked in Amazon Music BAU saved into Pitch project work's own "2026", 10 Dec 2026 | Dry run with two projects that share a folder name, the wrong one first in the database; the exact workspace and project in the path must win, and the result must equal the folder picked |
| FC-AI-1 | The user's own Claude or Codex calls our tools | C, S | Make Offline failed from Claude, 12 Nov 2026 | Dry run with the input a model really types (plain spaces, partial paths) |

## Accounts and access

| ID | Condition | Applies to | Came from | Cheapest way to check |
|---|---|---|---|---|
| FC-AUTH-1 | A sign-in or token expired (Google Drive, session, R2 key) | S, C, CO | LF2 "open_ai_backup" Drive sign-in expired, 31 Oct 2026 | Breakpoint before the call, set the token to an expired one (`do`) |
| FC-AUTH-2 | The user lacks permission on a folder or project | S, C, W | Project folder everyone-access lock, 6 Nov 2026 | Dry run as a member without access |
| FC-AUTH-3 | The person never connected an optional account (Google Drive for Remote) and the route chosen for this action does not need it | C | 150 MB drop into AEOS refused in the office for an account without Drive, ys-mac-mini, 29 Nov 2026 (hq#464, Connect #256) | Sign in with an account that has no Drive and run the action in the office and away; ask for the account only on the route that uses it |

## Releases and rollout

| ID | Condition | Applies to | Came from | Cheapest way to check |
|---|---|---|---|---|
| FC-REL-1 | Two releases within hours; old app with new server, or new app with old server | C, S, X | Update stuck on the first download; 15 Connect releases in 3 days | Read electron-updater's source for the pending download; dry run each version pair |
| FC-ROLL-1 | A feature reaches only some boxes or branches | S, C | LF2 missing direct transfer, 10 Nov 2026 | Check every client stack.yml and every `client/*` branch in the brief |
| FC-CONF-1 | A limit is wrong for one customer and needs a new build to change | C, S | Read timeout, 1.3.290 was a build to change one number | Limit comes from Central config; change it there in the debug run |

## Screens

| ID | Condition | Applies to | Came from | Cheapest way to check |
|---|---|---|---|---|
| FC-UI-1 | What the user sees outside our app: Finder sidebar, Explorer, notifications | C | "localhost" in Finder | Read how the OS names it (docs) before building |
| FC-UI-2 | Phone width, dark mode, long names | W, C | Agentic editor double scrollbars, 27 Oct 2026; phone-width ask, 6 Nov 2026 | Design system check and the screenshot set it asks for |
| FC-PLAT-1 | Mac and Windows both | C, X | Every Connect issue | Dry run each OS branch of the code; say which OS the debug run used |

## Costs on customer accounts

| ID | Condition | Applies to | Came from | Cheapest way to check |
|---|---|---|---|---|
| FC-COST-1 | A feature stores or serves data in the customer's own cloud account (R2, Drive), so the bill and its budget alert reach the customer, not us | S, W, CO | YAAS Cloudflare $10 budget alert, R2 review originals that never expire, 20 Nov 2026 | Work out the monthly cost at a busy customer's real volume from the provider's price page; check Central's Cloudflare cost page shows the account and its source before release |

## State the server cannot see

| ID | Condition | Applies to | Came from | Cheapest way to check |
|---|---|---|---|---|
| FC-LOCAL-1 | A "who else has X" answer is built from server records, but the person can change the real thing on their own computer without the server hearing (remove a copy, stop tracking it) | S, C | Second Make Offline warning (hq#17), 29 Nov 2026: Connect's remove and stop tracking are local only | Read what the other side tells the server; word the answer as what was done, not what is true now; make it a heads-up that fails open, never a lock |

## Adding a row

- ID: `FC-<AREA>-<n>`, next free number in the area. A new area is fine when none fits.
- Condition: what the world did, not what our code did wrong.
- Came from: the incident, with a date.
- Cheapest way to check: docs or source first, then the dry run, then a breakpoint. Only then a test.
