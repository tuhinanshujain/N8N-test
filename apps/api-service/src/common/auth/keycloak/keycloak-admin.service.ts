import { ConflictException, Injectable, InternalServerErrorException } from "@nestjs/common";
import { appConfig } from "../../../config";

type RealmRepresentation = {
  ssoSessionIdleTimeout?: number;
  ssoSessionIdleTimeoutRememberMe?: number;
  clientSessionIdleTimeout?: number;
  ssoSessionMaxLifespan?: number;
  clientSessionMaxLifespan?: number;
  [key: string]: unknown;
};

const parseName = (fullName: string) => {
  const parts = fullName.trim().split(/\s+/);
  const firstName = parts.shift() || fullName;
  const lastName = parts.join(" ") || undefined;
  return { firstName, lastName };
};

@Injectable()
export class KeycloakAdminService {
  private accessToken?: string;
  private accessTokenExpiresAt?: number;

  private async getAdminToken() {
    const now = Date.now();
    if (this.accessToken && this.accessTokenExpiresAt && now < this.accessTokenExpiresAt) {
      return this.accessToken;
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
    this.accessToken = data.access_token;
    this.accessTokenExpiresAt = now + (data.expires_in ? Number(data.expires_in) * 1000 - 10000 : 60000);

    return this.accessToken;
  }

  private async getUserIdByUsername(email: string): Promise<string | undefined> {
    const token = await this.getAdminToken();
    const url = `${appConfig.keycloakAdmin.baseUrl}/admin/realms/${appConfig.keycloakAdmin.realm}/users?username=${encodeURIComponent(email)}`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      return undefined;
    }

    const users = await response.json();
    if (!Array.isArray(users) || users.length === 0) {
      return undefined;
    }
    return users[0].id;
  }

  async createUser(params: { fullName: string; email: string; password: string }) {
    const token = await this.getAdminToken();
    const { firstName, lastName } = parseName(params.fullName);

    const url = `${appConfig.keycloakAdmin.baseUrl}/admin/realms/${appConfig.keycloakAdmin.realm}/users`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        enabled: true,
        username: params.email,
        email: params.email,
        emailVerified: false,
        firstName,
        lastName,
      }),
    });

    if (response.status === 409) {
      throw new ConflictException("User already exists in Keycloak");
    }

    if (!response.ok) {
      throw new InternalServerErrorException("Unable to create Keycloak user");
    }

    let userId: string | undefined;
    const location = response.headers.get("location");
    if (location) {
      const segments = location.split("/");
      userId = segments[segments.length - 1];
    }

    if (!userId) {
      userId = await this.getUserIdByUsername(params.email);
    }

    if (!userId) {
      throw new InternalServerErrorException("Unable to resolve Keycloak user id");
    }

    await this.setPassword(userId, params.password);

    return { id: userId, email: params.email, fullName: params.fullName };
  }

  async sendVerifyEmail(userId: string) {
    const token = await this.getAdminToken();
    const url = `${appConfig.keycloakAdmin.baseUrl}/admin/realms/${appConfig.keycloakAdmin.realm}/users/${userId}/send-verify-email`;
    const response = await fetch(url, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new InternalServerErrorException(
        `Unable to send verification email (status ${response.status})${detail ? `: ${detail}` : ""}`
      );
    }
  }

  async findUsersByEmail(email: string): Promise<Array<{ id: string; email: string }>> {
    const token = await this.getAdminToken();
    const url = `${appConfig.keycloakAdmin.baseUrl}/admin/realms/${appConfig.keycloakAdmin.realm}/users?email=${encodeURIComponent(
      email
    )}`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      return [];
    }

    const users = await response.json();
    if (!Array.isArray(users)) {
      return [];
    }

    return users
      .filter((user) => user?.id && user?.email)
      .map((user) => ({ id: user.id, email: user.email }));
  }

  async findUserByEmailExact(email: string): Promise<{ id: string; email: string; emailVerified?: boolean } | null> {
    const token = await this.getAdminToken();
    const url = `${appConfig.keycloakAdmin.baseUrl}/admin/realms/${appConfig.keycloakAdmin.realm}/users?email=${encodeURIComponent(
      email
    )}&exact=true`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      return null;
    }

    const users = await response.json();
    if (!Array.isArray(users) || users.length === 0) {
      return null;
    }

    const user = users[0];
    return {
      id: user.id,
      email: user.email,
      emailVerified: user.emailVerified,
    };
  }

  async executeActionsEmail(userId: string, actions: string[], options?: { redirectUri?: string; clientId?: string }) {
    const token = await this.getAdminToken();
    const params = new URLSearchParams();
    if (options?.clientId) {
      params.set("client_id", options.clientId);
    }
    if (options?.redirectUri) {
      params.set("redirect_uri", options.redirectUri);
    }
    const url = `${appConfig.keycloakAdmin.baseUrl}/admin/realms/${appConfig.keycloakAdmin.realm}/users/${userId}/execute-actions-email${params.toString() ? `?${params.toString()}` : ""}`;
    const response = await fetch(url, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(actions),
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new InternalServerErrorException(
        `Unable to send actions email (status ${response.status})${detail ? `: ${detail}` : ""}`
      );
    }
  }

  async setUserEnabled(userId: string, enabled: boolean) {
    const token = await this.getAdminToken();
    const url = `${appConfig.keycloakAdmin.baseUrl}/admin/realms/${appConfig.keycloakAdmin.realm}/users/${userId}`;
    const response = await fetch(url, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ enabled }),
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new InternalServerErrorException(
        `Unable to update user status (status ${response.status})${detail ? `: ${detail}` : ""}`
      );
    }
  }

  private async setPassword(userId: string, password: string) {
    const token = await this.getAdminToken();
    const url = `${appConfig.keycloakAdmin.baseUrl}/admin/realms/${appConfig.keycloakAdmin.realm}/users/${userId}/reset-password`;
    const response = await fetch(url, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        type: "password",
        value: password,
        temporary: false,
      }),
    });

    if (!response.ok) {
      throw new InternalServerErrorException("Unable to set Keycloak user password");
    }
  }

  async getRealm(realm: string): Promise<RealmRepresentation> {
    const token = await this.getAdminToken();
    const url = `${appConfig.keycloakAdmin.baseUrl}/admin/realms/${realm}`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new InternalServerErrorException(
        `Unable to load Keycloak realm (status ${response.status})${detail ? `: ${detail}` : ""}`
      );
    }

    return response.json();
  }

  async updateRealm(realm: string, patch: Partial<RealmRepresentation>): Promise<void> {
    const token = await this.getAdminToken();
    const url = `${appConfig.keycloakAdmin.baseUrl}/admin/realms/${realm}`;
    const response = await fetch(url, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(patch),
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new InternalServerErrorException(
        `Unable to update Keycloak realm (status ${response.status})${detail ? `: ${detail}` : ""}`
      );
    }
  }
}
