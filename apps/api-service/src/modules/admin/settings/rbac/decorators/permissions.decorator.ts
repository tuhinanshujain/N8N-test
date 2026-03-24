import { SetMetadata } from "@nestjs/common";

export const PERMISSION_KEY = "permissions";

export const Permissions = (...permissionKeys: string[]) =>
  SetMetadata(PERMISSION_KEY, permissionKeys);
