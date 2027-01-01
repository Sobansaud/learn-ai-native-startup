# Founder Bottleneck Map (`venture/docs/operations/bottleneck-map.md`)

| Workflow / Decision | Frequency | Stalls if Founder Away 1 Week? | Automated / Delegated To |
| --- | --- | --- | --- |
| Support triage (close status & rule FAQs) | Daily | Yes — unanswered shop questions | **Internal Worker 1: `support_triage`** (`src/ops/internal-workers.ts`) |
| Pilot & monthly renewal follow-ups | Weekly | Yes — late renewals | **Internal Worker 2: `renewal_tracker`** (`src/ops/internal-workers.ts`) |
| Weekly metrics summary | Mondays | Yes — blind week | `reports/weekly-brief.ts` Cron |
| SEV-0 / SEV-1 escalations & enterprise contracts | Rare | Routed to on-call role within SLA | `bug-triage.md` + `founder` role |
