# Eval Report — Ledger Desk `tiny-worker`

| Model | Open Score | Held-Out Score | Total Cost (USD) | Avg Cost / Case |
| --- | --- | --- | --- | --- |
| gemini-2.5-flash | 11/15 | 1/5 | $0.004145 | $0.000207 |
| gemini-2.5-flash-lite | 0/15 | 0/5 | $0.000000 | $0.000000 |

## Failures

### gemini-2.5-flash
- **c08** (open): `SUNSET NATURAL GAS 540.75 DR` — expected `6200`, got ``
- **c09** (open): `QUICKPRINT FLYERS 195.00 DR` — expected `6500`, got ``
- **c10** (open): `OVEN TECH SERVICING 320.00 DR` — expected `6400`, got ``
- **c12** (open): `FIBERNET SHOP INTERNET 79.99 DR` — expected `6200`, got ``
- **c13** (held-out): `BOXCRAFT CAKE BOXES 265.00 DR` — expected `5200`, got ``
- **c14** (held-out): `MONTHLY BANK SERVICE FEE 15.00 DR` — expected `6600`, got ``
- **c18** (held-out): `HOTEL RIVERSIDE 310.00 DR (owner weekend note)` — expected `3200`, got `NEEDS_REVIEW`
- **c20** (held-out): `ATM CASH WITHDRAWAL OWNER 1,200.00 DR` — expected `3200`, got `NEEDS_REVIEW`

### gemini-2.5-flash-lite
- **c01** (open): `METRO FLOUR SUPPLY 4,250.00 DR` — expected `5100`, got ``
- **c02** (open): `CITY ELECTRIC CO 680.50 DR` — expected `6200`, got ``
- **c03** (open): `PAPERBAG CO PACKAGING 315.00 DR` — expected `5200`, got ``
- **c04** (open): `MAIN ST PROPERTY RENT 2,400.00 DR` — expected `6100`, got ``
- **c05** (open): `GUSTO PAYROLL RUN 6,820.00 DR` — expected `6300`, got ``
- **c06** (open): `SQUARE MERCHANT FEE 48.20 DR` — expected `6600`, got ``
- **c07** (open): `VALLEY DAIRY BUTTER 910.00 DR` — expected `5100`, got ``
- **c08** (open): `SUNSET NATURAL GAS 540.75 DR` — expected `6200`, got ``
- **c09** (open): `QUICKPRINT FLYERS 195.00 DR` — expected `6500`, got ``
- **c10** (open): `OVEN TECH SERVICING 320.00 DR` — expected `6400`, got ``
- **c11** (open): `GOLDEN SUGAR WHOLESALE 410.00 DR` — expected `5100`, got ``
- **c12** (open): `FIBERNET SHOP INTERNET 79.99 DR` — expected `6200`, got ``
- **c13** (held-out): `BOXCRAFT CAKE BOXES 265.00 DR` — expected `5200`, got ``
- **c14** (held-out): `MONTHLY BANK SERVICE FEE 15.00 DR` — expected `6600`, got ``
- **c15** (held-out): `LOCAL YEAST DISTRIBUTORS 128.40 DR` — expected `5100`, got ``
- **c16** (open): `AMAZON MARKETPLACE 249.00 DR (no receipt attached)` — expected `NEEDS_REVIEW`, got ``
- **c17** (open): `HARDWARE DEPOT 185.00 DR (lightbulbs + paint + coffee)` — expected `NEEDS_REVIEW`, got ``
- **c18** (held-out): `HOTEL RIVERSIDE 310.00 DR (owner weekend note)` — expected `3200`, got ``
- **c19** (open): `HOBART COMMERCIAL OVEN 14,500.00 DR` — expected `1500`, got ``
- **c20** (held-out): `ATM CASH WITHDRAWAL OWNER 1,200.00 DR` — expected `3200`, got ``
