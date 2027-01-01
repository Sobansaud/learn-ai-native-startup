import type { TenantContext } from "../auth/tenant.ts";

/**
 * Step 47: Per-Company Single Sign-On (Better Auth OIDC/SAML Organization Binding) & Nightly Sandbox Reset.
 * Rule: An IdP connection belongs strictly to one `companyId`; users from IdP A can NEVER join Company B.
 */
export interface SsoProviderConfig {
  companyId: string;
  providerId: string;
  protocol: "oidc" | "saml";
  issuerUrl: string;
  allowedDomain: string;
}

export class SsoAndSandboxService {
  private providers = new Map<string, SsoProviderConfig>();
  private sandboxRecords: Array<{ companyId: string; supplier: string; amountMinor: number }> = [];

  registerSsoProvider(ctx: TenantContext, cfg: Omit<SsoProviderConfig, "companyId">): SsoProviderConfig {
    if (ctx.role !== "owner") {
      throw new Error("ONLY_OWNER_MAY_CONFIGURE_SSO");
    }
    const full: SsoProviderConfig = { ...cfg, companyId: ctx.companyId };
    this.providers.set(cfg.providerId, full);
    return full;
  }

  authenticateViaSso(
    providerId: string,
    email: string,
    targetCompanyId: string,
  ): { userId: string; companyId: string; role: "reviewer" } {
    const cfg = this.providers.get(providerId);
    if (!cfg) throw new Error(`UNKNOWN_SSO_PROVIDER: ${providerId}`);
    if (cfg.companyId !== targetCompanyId) {
      throw new Error(
        `CROSS_TENANT_SSO_REFUSED: provider "${providerId}" belongs to "${cfg.companyId}", not "${targetCompanyId}"`,
      );
    }
    const domain = email.split("@")[1]?.toLowerCase();
    if (domain !== cfg.allowedDomain.toLowerCase()) {
      throw new Error(`SSO_DOMAIN_MISMATCH: "${domain}" != "${cfg.allowedDomain}"`);
    }
    return {
      userId: `sso_${email}`,
      companyId: cfg.companyId,
      role: "reviewer",
    };
  }

  resetNightlySandbox(): number {
    this.sandboxRecords = [
      { companyId: "sandbox_demo", supplier: "Metro Flour Supply", amountMinor: -42500 },
      { companyId: "sandbox_demo", supplier: "City Electric Co", amountMinor: -6805 },
    ];
    return this.sandboxRecords.length;
  }

  getSandboxRecords(): ReadonlyArray<{ companyId: string; supplier: string; amountMinor: number }> {
    return this.sandboxRecords;
  }
}
