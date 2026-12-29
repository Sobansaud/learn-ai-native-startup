# SPEC — Ledger Desk Monthly Cost Model (`model.ts`)

## Purpose

Compute the variable cost and **Contribution I** for keeping and closing **one month of books** for one independent retail shop (1–3 outlets). Every input carries a provenance label: `"measured"`, `"quoted"`, or `"guessed"`.

## Job Parts

1. **Categorize transactions** (model call — measured tokens from Step 06 Gemini live run).
2. **Match bank lines** (deterministic code — zero model tokens).
3. **Chase exceptions / owner questions** (model call — estimated tokens per unclear item).
4. **Prepare monthly close reports & plain-English summary** (model call).
5. **Cloud runtime** (Cloudflare Workers + Durable Objects + Neon serverless Postgres per active shop-month).
6. **Human accountant review** (`reviewMinutes × reviewerHourlyRateUsd / 60`).

## Required Tests

1. Total cost equals the exact sum of model cost + runtime cost + review cost.
2. A price below total cost produces negative Contribution I (`< 0`).
3. Changing `reviewMinutes` changes **only** `reviewCostUsd` and `totalCostUsd` / `contributionUsd` — never `modelCostUsd` or `runtimeCostUsd`.
4. Sensitivity runner outputs half (`0.5×`) and double (`2×`) impact for every key driver.
