import { appConfig } from "../../../config";

export const getAccountSecurityUrl = () =>
  `${appConfig.keycloakAdmin.baseUrl}/realms/${appConfig.keycloakAdmin.realm}/account/#/security`;

export const getAccountPasswordUrl = () =>
  `${appConfig.keycloakAdmin.baseUrl}/realms/${appConfig.keycloakAdmin.realm}/account/#/security/password`;

export const getAccountOtpUrl = () =>
  `${appConfig.keycloakAdmin.baseUrl}/realms/${appConfig.keycloakAdmin.realm}/account/#/security/otp`;
