# Alert routing: which Central alerts Claude fixes, and which need VV

Every alert Central Observatory emails is also handed to Claude on RnD. Claude triages it, fixes the cause where the group allows, and writes a note back on the alert. The note shows on Central's Notifications page (Claude column), in the clear email for queue alerts, and in one short follow-up email for everything else.

The groups live in code, in one place: `central-observatory/lib/alert-agent.ts` (tested in `tests/alert-agent.test.ts`). This table mirrors it. Change both together.

## Groups

| Group | What Claude does | Limits |
|---|---|---|
| Auto-fix | Finds the cause, then fixes it on that one box with safe, reversible steps. | Never reboot, never rotate a key, never change project folder access, never delete customer data. |
| Investigate and PR | Finds the root cause. A code bug gets a PR with a test, merged on green. A box-only problem is fixed if safe. | Builds (`[build]`) and fleet rollouts still need VV's go. |
| VV only, triage | Gathers the facts VV needs. Changes nothing. | Facts only. Never anonymises names. |
| VV only, no session | Nothing. The email is enough, or it needs a person and repeats daily. | |

## Alert kinds

| Alert (kind in `notification_log`) | Group | Playbook in short |
|---|---|---|
| Queue: jobs waiting too long (`queue_health`, oldest_waiting) | Auto-fix | Worker down or hung, worker not subscribed, or a dead queue. Restart the one worker if its logs show it hung; clear a dead queue after checking no code uses it. |
| Queue: backlog growing (`queue_health`, backlog_growing) | Auto-fix | Same as above. Real load: write it down, change nothing. |
| Queue: escrow outbox not delivering (`queue_health`, escrow_stuck) | Auto-fix | Find why the outbox cannot reach Central; fix a known config drift; confirm it drains. |
| Queue: jobs failing (`queue_health`, failed_growing) | Investigate and PR | Read failed jobs and worker logs. Retry or clean failed jobs only after the cause is fixed. |
| AI Studio custom app crashing (`custom_app_crash`) | Investigate and PR | Runtime logs on the box. Code bug: PR. Missing dependency or setting: fix if safe. |
| Memory pressure (`memory_pressure`) | Investigate and PR | Which process grew and why. Our leak: PR. Hardware or sizing: note for VV. |
| SMB audit dataset full or filling (`audit_quota_critical`, `audit_quota_fill_warning`) | Investigate and PR | Why the trim and archive fell behind. Never delete audit data outside the retention policy. |
| Security events (`security_events`) | VV only, triage | Who, from where, which accounts, known staff or not. |
| Malware detected (`malware_detected`) | VV only, triage | Which files, project, who wrote them. Never delete or quarantine. |
| Server stopped reporting (`silent_box`) | VV only, triage | Reachable over the tailnet? Health agent running? Restart a stopped health agent timer if that is the only cause. |
| Central database: unexpected login, decoy credential (`db_unexpected_login`, `db_decoy_credential`) | VV only, triage | Source, time, what else it did. |
| Pool capacity (`pool_capacity`) | VV only, no session | Cleanup or disks: a person decides. Repeats daily. |
| Tailscale key expiry and renewed (`tailscale_key_expiry`, `tailscale_key_renewed`) | VV only, no session | VV renews in the Tailscale admin. |
| Cloudflare cost (`cloudflare_cost`) | VV only, no session | Budget decision. |
| Daily database attack digest, Cloudflare edge probe (`db_attack_daily`, `cf_edge_probe`) | VV only, no session | Information. |
| Queue back to normal (clear rows) | No new session | The opening alert's session owns it; the clear email carries its note. |

A kind not in the table gets no session until it is added to `lib/alert-agent.ts`.

## How it runs

| Step | Where |
|---|---|
| Central logs the alert with the email text | `notification_log.details` |
| RnD polls Central every minute (outbound HTTPS, own key `ALERT_AGENT_API_KEY`) and claims alerts | `video-vault/.agent/skills/alert-agent/alert_agent.py` |
| Central enforces the limits at claim time | 2 running, 6 per hour, alerts under 12 hours old, one session per open alert (same kind on the same box within 24 hours counts as one), 3 hour timeout |
| RnD starts one Remote Control session per alert, named `Alert: <box> <what>` | Shows in VV's Claude app session list |
| The session writes its note: outcome (fixed, PR opened, needs VV, nothing to do), what it saw and did, PR link, what VV must do | `alert_agent.py note` |
| Central shows the note and counts outcomes for 30 days | Notifications page |
