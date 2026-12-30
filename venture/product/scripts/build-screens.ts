import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildReviewScreenPayload } from "../src/screens/review-app.ts";

/**
 * Step 22: `build:screens` script bundling the self-contained `ui://` resource HTML.
 */
function main() {
  const outDir = resolve("dist/screens");
  mkdirSync(outDir, { recursive: true });
  const res = buildReviewScreenPayload(
    { userId: "build", companyId: "sample", role: "owner", verifiedAt: "2026-12-30T00:00:00Z" },
    "2026-12",
    [
      {
        id: "q1",
        date: "2026-12-12",
        supplier: "Metro Flour Supply",
        amountMinor: -42500,
        currency: "USD",
        suggestedCode: "5100",
        reason: "Core baking ingredient (KSoR 01@1.0.0)",
      },
    ],
  );
  writeFileSync(resolve(outDir, "review-screen.html"), res.html, "utf8");
  console.log(`Built ui://ledger-desk/review-screen.html (${res.payloadBytes} payload bytes)`);
}

main();
