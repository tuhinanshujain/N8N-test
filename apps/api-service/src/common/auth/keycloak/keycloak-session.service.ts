import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { appConfig } from "../../../config";

@Injectable()
export class KeycloakSessionService {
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

  async listUserSessions(userId: string) {
    const token = await this.getAdminToken();
    const url = `${appConfig.keycloakAdmin.baseUrl}/admin/realms/${appConfig.keycloakAdmin.realm}/users/${userId}/sessions`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new InternalServerErrorException(
        `Unable to load sessions (status ${response.status})${detail ? `: ${detail}` : ""}`
      );
    }

    return response.json();
  }

  async logoutUserSessions(userId: string) {
    const token = await this.getAdminToken();
    const url = `${appConfig.keycloakAdmin.baseUrl}/admin/realms/${appConfig.keycloakAdmin.realm}/users/${userId}/logout`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new InternalServerErrorException(
        `Unable to logout sessions (status ${response.status})${detail ? `: ${detail}` : ""}`
      );
    }

    return { success: true };
  }

  async logoutSession(sessionId: string) {
    const token = await this.getAdminToken();
    const url = `${appConfig.keycloakAdmin.baseUrl}/admin/realms/${appConfig.keycloakAdmin.realm}/sessions/${sessionId}`;
    const response = await fetch(url, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new InternalServerErrorException(
        `Unable to logout session (status ${response.status})${detail ? `: ${detail}` : ""}`
      );
    }

    return { success: true };
  }

  async getUserOtpStatus(userId: string) {
    const token = await this.getAdminToken();
    const url = `${appConfig.keycloakAdmin.baseUrl}/admin/realms/${appConfig.keycloakAdmin.realm}/users/${userId}/credentials`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      return { enabled: false };
    }

    const data = await response.json();
    const enabled = Array.isArray(data) && data.some((item) => item?.type === "otp");
    return { enabled };
  }

  async requireTotp(userId: string) {
    const token = await this.getAdminToken();
    const url = `${appConfig.keycloakAdmin.baseUrl}/admin/realms/${appConfig.keycloakAdmin.realm}/users/${userId}`;
    const response = await fetch(url, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ requiredActions: ["CONFIGURE_TOTP"] }),
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new InternalServerErrorException(
        `Unable to set required action (status ${response.status})${detail ? `: ${detail}` : ""}`
      );
    }

    return { success: true };
  }

  async removeTotp(userId: string) {
    const token = await this.getAdminToken();
    const url = `${appConfig.keycloakAdmin.baseUrl}/admin/realms/${appConfig.keycloakAdmin.realm}/users/${userId}/credentials`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new InternalServerErrorException(
        `Unable to load credentials (status ${response.status})${detail ? `: ${detail}` : ""}`
      );
    }

    const credentials = await response.json();
    const otpCredentials = Array.isArray(credentials)
      ? credentials.filter((item) => item?.type === "otp" && item?.id)
      : [];

    for (const credential of otpCredentials) {
      const deleteUrl = `${appConfig.keycloakAdmin.baseUrl}/admin/realms/${appConfig.keycloakAdmin.realm}/users/${userId}/credentials/${credential.id}`;
      const deleteResponse = await fetch(deleteUrl, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!deleteResponse.ok) {
        const detail = await deleteResponse.text();
        throw new InternalServerErrorException(
          `Unable to delete OTP credential (status ${deleteResponse.status})${detail ? `: ${detail}` : ""}`
        );
      }
    }

    return { success: true };
  }
}
