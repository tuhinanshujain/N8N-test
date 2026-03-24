import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { appConfig } from "../../../config";

type PolicySummary = {
  passwordPolicy: string;
  passwordStrength: "Weak" | "Medium" | "Strong";
  expiryEnabled: boolean;
  expiryDays?: number;
  historyEnabled: boolean;
  historyCount?: number;
  minLength?: number;
  requireDigits?: boolean;
  requireUppercase?: boolean;
  requireLowercase?: boolean;
  requireSpecial?: boolean;
};

type LoginSecuritySettings = {
  bruteForceProtected?: boolean;
  failureFactor?: number;
  maxFailureWaitSeconds?: number;
  minimumQuickLoginWaitSeconds?: number;
  waitIncrementSeconds?: number;
  quickLoginCheckMilliSeconds?: number;
  maxDeltaTimeSeconds?: number;
  permanentLockout?: boolean;
};

type SessionPolicy = {
  ssoSessionIdleTimeout?: number;
  ssoSessionMaxLifespan?: number;
  ssoSessionIdleTimeoutRememberMe?: number;
  ssoSessionMaxLifespanRememberMe?: number;
  accessTokenLifespan?: number;
  accessTokenLifespanForImplicitFlow?: number;
  clientSessionIdleTimeout?: number;
  clientSessionMaxLifespan?: number;
};

type PasswordPolicyUpdateInput = {
  passwordExpiryEnabled?: boolean;
  passwordExpiryDays?: number;
  passwordHistoryEnabled?: boolean;
  passwordHistoryCount?: number;
  minLength?: number;
  requireUppercase?: boolean;
  requireLowercase?: boolean;
  requireDigits?: boolean;
  requireSpecial?: boolean;
};

@Injectable()
export class KeycloakPolicyService {
  private adminToken?: string;
  private adminTokenExpiresAt?: number;

  private async getAdminToken() {
    const now = Date.now();
    if (this.adminToken && this.adminTokenExpiresAt && now < this.adminTokenExpiresAt) {
      return this.adminToken;
    }

    const tokenUrl = `${appConfig.keycloakAdmin.baseUrl}/realms/${appConfig.keycloakAdmin.realm}/protocol/openid-connect/token`;
    const body = new URLSearchParams({
      grant_type: "client_credentials",
      client_id: appConfig.keycloakAdmin.adminClientId,
      client_secret: appConfig.keycloakAdmin.adminClientSecret,
    });

    const response = await fetch(tokenUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new InternalServerErrorException(
        `Unable to authenticate with Keycloak admin (status ${response.status})${detail ? `: ${detail}` : ""}`
      );
    }

    const data = await response.json();
    this.adminToken = data.access_token;
    this.adminTokenExpiresAt = now + (data.expires_in ? Number(data.expires_in) * 1000 - 10000 : 60000);
    return this.adminToken;
  }

  private parsePolicy(passwordPolicy: string): PolicySummary {
    const expiryMatch = /expirePassword\((\d+)\)/.exec(passwordPolicy);
    const historyMatch = /passwordHistory\((\d+)\)/.exec(passwordPolicy);
    const lengthMatch = /length\((\d+)\)/.exec(passwordPolicy);
    const digitsMatch = /digits\((\d+)\)/.exec(passwordPolicy);
    const upperMatch = /upperCase\((\d+)\)/.exec(passwordPolicy);
    const lowerMatch = /lowerCase\((\d+)\)/.exec(passwordPolicy);
    const specialMatch = /specialChars\((\d+)\)/.exec(passwordPolicy);

    const length = lengthMatch ? Number(lengthMatch[1]) : 0;
    const digits = digitsMatch ? Number(digitsMatch[1]) : 0;
    const upper = upperMatch ? Number(upperMatch[1]) : 0;
    const lower = lowerMatch ? Number(lowerMatch[1]) : 0;
    const special = specialMatch ? Number(specialMatch[1]) : 0;

    let strength: "Weak" | "Medium" | "Strong" = "Weak";
    if (length >= 10 && digits >= 1 && upper >= 1 && special >= 1) {
      strength = "Strong";
    } else if (length >= 8) {
      strength = "Medium";
    }

    return {
      passwordPolicy,
      passwordStrength: strength,
      expiryEnabled: Boolean(expiryMatch),
      expiryDays: expiryMatch ? Number(expiryMatch[1]) : undefined,
      historyEnabled: Boolean(historyMatch),
      historyCount: historyMatch ? Number(historyMatch[1]) : undefined,
      minLength: length || undefined,
      requireDigits: digits > 0,
      requireUppercase: upper > 0,
      requireLowercase: lower > 0,
      requireSpecial: special > 0,
    };
  }

  private buildPolicyFromInput(basePolicy: string, input: PasswordPolicyUpdateInput) {
    const current = this.parsePolicy(basePolicy || "");
    const expiryEnabled = input.passwordExpiryEnabled ?? current.expiryEnabled;
    const expiryDays = input.passwordExpiryDays ?? current.expiryDays ?? 90;
    const historyEnabled = input.passwordHistoryEnabled ?? current.historyEnabled;
    const historyCount = input.passwordHistoryCount ?? current.historyCount ?? 5;
    const minLength = input.minLength ?? current.minLength ?? 0;
    const requireDigits = input.requireDigits ?? current.requireDigits ?? false;
    const requireUppercase = input.requireUppercase ?? current.requireUppercase ?? false;
    const requireLowercase = input.requireLowercase ?? current.requireLowercase ?? false;
    const requireSpecial = input.requireSpecial ?? current.requireSpecial ?? false;

    let policy = basePolicy || "";
    policy = policy.replace(/(^|\s*)expirePassword\(\d+\)/g, "").trim();
    policy = policy.replace(/(^|\s*)passwordHistory\(\d+\)/g, "").trim();
    policy = policy.replace(/(^|\s*)length\(\d+\)/g, "").trim();
    policy = policy.replace(/(^|\s*)digits\(\d+\)/g, "").trim();
    policy = policy.replace(/(^|\s*)upperCase\(\d+\)/g, "").trim();
    policy = policy.replace(/(^|\s*)lowerCase\(\d+\)/g, "").trim();
    policy = policy.replace(/(^|\s*)specialChars\(\d+\)/g, "").trim();

    const parts = policy ? policy.split(" and ").map((p) => p.trim()).filter(Boolean) : [];
    if (minLength > 0) {
      parts.push(`length(${minLength})`);
    }
    if (requireDigits) {
      parts.push("digits(1)");
    }
    if (requireUppercase) {
      parts.push("upperCase(1)");
    }
    if (requireLowercase) {
      parts.push("lowerCase(1)");
    }
    if (requireSpecial) {
      parts.push("specialChars(1)");
    }
    if (expiryEnabled) {
      parts.push(`expirePassword(${expiryDays})`);
    }
    if (historyEnabled) {
      parts.push(`passwordHistory(${historyCount})`);
    }
    return parts.join(" and ");
  }

  private async getRealmRepresentation() {
    const token = await this.getAdminToken();
    const url = `${appConfig.keycloakAdmin.baseUrl}/admin/realms/${appConfig.keycloakAdmin.realm}`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new InternalServerErrorException(
        `Unable to load Keycloak policy (status ${response.status})${detail ? `: ${detail}` : ""}`
      );
    }

    return response.json();
  }

  async getRealmPolicySummary(): Promise<PolicySummary> {
    const data = await this.getRealmRepresentation();
    return this.parsePolicy(data.passwordPolicy || "");
  }

  async updateRealmPolicy(expiryEnabled: boolean, expiryDays: number, historyEnabled: boolean, historyCount: number) {
    const token = await this.getAdminToken();
    const current = await this.getRealmPolicySummary();
    const newPolicy = this.buildPolicyFromInput(current.passwordPolicy, {
      passwordExpiryEnabled: expiryEnabled,
      passwordExpiryDays: expiryDays,
      passwordHistoryEnabled: historyEnabled,
      passwordHistoryCount: historyCount,
    });

    const url = `${appConfig.keycloakAdmin.baseUrl}/admin/realms/${appConfig.keycloakAdmin.realm}`;
    const response = await fetch(url, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ passwordPolicy: newPolicy }),
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new InternalServerErrorException(
        `Unable to update Keycloak policy (status ${response.status})${detail ? `: ${detail}` : ""}`
      );
    }

    return this.parsePolicy(newPolicy);
  }

  async getPasswordPolicyDetail(): Promise<PolicySummary> {
    return this.getRealmPolicySummary();
  }

  async updatePasswordPolicyDetail(input: PasswordPolicyUpdateInput) {
    const token = await this.getAdminToken();
    const current = await this.getRealmPolicySummary();
    const newPolicy = this.buildPolicyFromInput(current.passwordPolicy, input);

    const url = `${appConfig.keycloakAdmin.baseUrl}/admin/realms/${appConfig.keycloakAdmin.realm}`;
    const response = await fetch(url, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ passwordPolicy: newPolicy }),
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new InternalServerErrorException(
        `Unable to update Keycloak policy (status ${response.status})${detail ? `: ${detail}` : ""}`
      );
    }

    return this.parsePolicy(newPolicy);
  }

  async getLoginSecuritySettings(): Promise<LoginSecuritySettings> {
    const data = await this.getRealmRepresentation();
    return {
      bruteForceProtected: data.bruteForceProtected,
      failureFactor: data.failureFactor,
      maxFailureWaitSeconds: data.maxFailureWaitSeconds,
      minimumQuickLoginWaitSeconds: data.minimumQuickLoginWaitSeconds,
      waitIncrementSeconds: data.waitIncrementSeconds,
      quickLoginCheckMilliSeconds: data.quickLoginCheckMilliSeconds,
      maxDeltaTimeSeconds: data.maxDeltaTimeSeconds,
      permanentLockout: data.permanentLockout,
    };
  }

  async getSessionPolicy(): Promise<SessionPolicy> {
    const data = await this.getRealmRepresentation();
    return {
      ssoSessionIdleTimeout: data.ssoSessionIdleTimeout,
      ssoSessionMaxLifespan: data.ssoSessionMaxLifespan,
      ssoSessionIdleTimeoutRememberMe: data.ssoSessionIdleTimeoutRememberMe,
      ssoSessionMaxLifespanRememberMe: data.ssoSessionMaxLifespanRememberMe,
      accessTokenLifespan: data.accessTokenLifespan,
      accessTokenLifespanForImplicitFlow: data.accessTokenLifespanForImplicitFlow,
      clientSessionIdleTimeout: data.clientSessionIdleTimeout,
      clientSessionMaxLifespan: data.clientSessionMaxLifespan,
    };
  }
}
