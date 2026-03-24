import { Injectable, UnauthorizedException } from "@nestjs/common";
import { appConfig } from "../../../config";

@Injectable()
export class KeycloakPasswordService {
  private async requestToken(params: Record<string, string>, errorCode: string) {
    const tokenUrl = `${appConfig.keycloakAdmin.baseUrl}/realms/${appConfig.keycloakAdmin.realm}/protocol/openid-connect/token`;
    const body = new URLSearchParams(params);

    if (appConfig.keycloakAdmin.publicClientSecret) {
      body.set("client_secret", appConfig.keycloakAdmin.publicClientSecret);
    }

    const response = await fetch(tokenUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
    });

    if (!response.ok) {
      let detailText = "";
      let detailJson: any = null;
      const raw = await response.text();
      try {
        detailJson = JSON.parse(raw);
      } catch {
        detailText = raw;
      }

      console.error(
        "[KeycloakPasswordService] Token request failed",
        response.status,
        detailJson || detailText || "(no response body)"
      );

      throw new UnauthorizedException({
        code: errorCode,
        status: response.status,
        error: detailJson?.error,
        error_description: detailJson?.error_description || detailText,
      });
    }

    return response.json();
  }

  async login(email: string, password: string, totp?: string) {
    const payload: Record<string, string> = {
      grant_type: "password",
      client_id: appConfig.keycloakAdmin.publicClientId,
      username: email,
      password,
    };

    if (totp) {
      payload.totp = totp;
    }

    return this.requestToken(payload, "KEYCLOAK_LOGIN_FAILED");
  }

  async refresh(refreshToken: string) {
    return this.requestToken(
      {
        grant_type: "refresh_token",
        client_id: appConfig.keycloakAdmin.publicClientId,
        refresh_token: refreshToken,
      },
      "KEYCLOAK_REFRESH_FAILED"
    );
  }
}
