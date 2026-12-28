# CLEANUP — Step 05 (`cloud-afternoon`)

Manual cleanup checklist after deploying and taking `step-05-the-cloud-in-an-afternoon/cloud.png`.

| Resource | Where to Create / Check | How to Delete Manually | Status |
| --- | --- | --- | --- |
| Cloudflare billing alert | Cloudflare Dashboard → Notifications → Billing usage alert (or `npx cf alerting policies create`) | Keep enabled for all later steps | Pending manual setup |
| Cloudflare Worker `ledger-desk-toolkit` | Cloudflare Dashboard → Workers & Pages | Delete `ledger-desk-toolkit` Worker after screenshot | Not deployed yet |
| Durable Object namespace `CompanyCounter` | Deleted automatically with `ledger-desk-toolkit` Worker | Verify in Workers → Durable Objects | Not deployed yet |
| Neon `notes` table & `ledger_worker` role | Neon Console → SQL Editor (dev branch) | Run `DROP TABLE IF EXISTS notes; DROP ROLE IF EXISTS ledger_worker;` (or delete the temporary branch) | Not deployed yet |
| Local `.dev.vars` | Never committed (git-ignored) | Rotate Neon password if ever leaked | Git-ignored |
