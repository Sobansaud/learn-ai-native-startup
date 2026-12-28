/**
 * Cloudflare Worker configuration for Step 05 toolkit (`ledger-desk-toolkit`).
 * compatibilityDate set to 2026-12-28 (UTC).
 */
export default {
  name: "ledger-desk-toolkit",
  compatibilityDate: "2026-12-28",
  main: "src/index.ts",
  exports: {
    CompanyCounter: {
      type: "durableObject",
      storage: "sqlite",
    },
  },
};
