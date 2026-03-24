import { registerEnumType } from "@nestjs/graphql";

export enum UserStatusEnum {
  ACTIVE = "ACTIVE",
  DISABLED = "DISABLED",
  INVITED = "INVITED",
}

export enum OnboardingStatusEnum {
  NOT_STARTED = "NOT_STARTED",
  IN_PROGRESS = "IN_PROGRESS",
  COMPLETED = "COMPLETED",
}

export enum ThemeModeEnum {
  system = "system",
  light = "light",
  dark = "dark",
}

export enum DensityModeEnum {
  comfortable = "comfortable",
  compact = "compact",
}

export enum TwoFactorStatusEnum {
  DISABLED = "DISABLED",
  PENDING = "PENDING",
  ENABLED = "ENABLED",
}

registerEnumType(UserStatusEnum, { name: "UserStatus" });
registerEnumType(OnboardingStatusEnum, { name: "OnboardingStatus" });
registerEnumType(ThemeModeEnum, { name: "ThemeMode" });
registerEnumType(DensityModeEnum, { name: "DensityMode" });
registerEnumType(TwoFactorStatusEnum, { name: "TwoFactorStatus" });
