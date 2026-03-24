import { adminApi } from "../api/adminApi";

export type AuthSettingsResponse = {
  settings: {
    passwordExpiryEnabled: boolean;
    passwordExpiryDays: number;
    passwordHistoryEnabled: boolean;
    passwordHistoryCount: number;
    loginNotificationsEnabled: boolean;
    sessionTimeoutMinutes: number;
  };
  policy: {
    passwordStrength: "Weak" | "Medium" | "Strong";
    expiryEnabled: boolean;
    expiryDays?: number;
    historyEnabled: boolean;
    historyCount?: number;
  };
  twoFactor: {
    enabled: boolean;
    accountUrl: string;
  };
  accountLinks: {
    security: string;
    password: string;
    otp: string;
  };
};

export type AccessControlResponse = {
  roles: Array<{ name: string; description?: string }>;
  permissions: Array<{ key: string; name: string; module?: string; description?: string }>;
  rolePermissions: Array<{ roleName: string; permissionKey: string }>;
  userRoles: Array<{ userId: string; roleName: string }>;
};

export type RbacPermission = {
  key: string;
  name: string;
  module?: string | null;
  description?: string | null;
};

export type RbacRoleListItem = {
  id: string;
  name: string;
  description?: string | null;
  isSystem: boolean;
  permissionsCount: number;
  createdAt: string;
  updatedAt: string;
};

export type RbacRoleDetail = {
  id: string;
  name: string;
  description?: string | null;
  isSystem: boolean;
  permissionKeys?: string[];
  permissions: RbacPermission[];
};

export type RbacUserListItem = {
  userId: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  phone?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  gender?: string | null;
  status: "ACTIVE" | "INVITED" | "DISABLED";
  roles: Array<{ id: string; name: string }>;
  branchId?: string | null;
  branchName?: string | null;
  branchIds: string[];
  branchNames: string[];
  updatedAt: string;
};

export type SessionResponse = {
  sessions: Array<{ id: string; ipAddress?: string; start?: number; lastAccess?: number }>;
};

export type AuditResponse = {
  events: Array<{ id: string; type: string; createdAt: string; metadata?: any }>;
};

export type PasswordPolicyResponse = {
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

export type LoginSecurityResponse = {
  bruteForceProtected?: boolean;
  failureFactor?: number;
  maxFailureWaitSeconds?: number;
  minimumQuickLoginWaitSeconds?: number;
  waitIncrementSeconds?: number;
  quickLoginCheckMilliSeconds?: number;
  maxDeltaTimeSeconds?: number;
  permanentLockout?: boolean;
};

export type SessionPolicyResponse = {
  sso?: {
    ssoSessionIdleTimeout?: number;
    ssoSessionMaxLifespan?: number;
    ssoSessionIdleTimeoutRememberMe?: number;
    ssoSessionMaxLifespanRememberMe?: number;
    accessTokenLifespan?: number;
    accessTokenLifespanForImplicitFlow?: number;
    clientSessionIdleTimeout?: number;
    clientSessionMaxLifespan?: number;
  } | null;
  agency?: {
    sessionTimeoutMinutes: number;
  } | null;
};

export const fetchAuthSettings = async () => {
  const data = await adminApi.query<{ securityAuth: AuthSettingsResponse }>("SecurityAuth");
  return data.securityAuth ?? (data as any);
};

export const updateAuthSettings = async (payload: AuthSettingsResponse["settings"]) => {
  const data = await adminApi.mutate<{ updateSecurityAuth: AuthSettingsResponse }>("UpdateSecurityAuth", { input: payload });
  return data.updateSecurityAuth ?? (data as any);
};

export const requireTwoFactor = async () => {
  const data = await adminApi.mutate<{ securityRequireTwoFactor: any }>("SecurityRequireTwoFactor");
  return data.securityRequireTwoFactor ?? data;
};

export const disableTwoFactor = async () => {
  const data = await adminApi.mutate<{ securityDisableTwoFactor: any }>("SecurityDisableTwoFactor");
  return data.securityDisableTwoFactor ?? data;
};

export const fetchAccessControl = async () => {
  const data = await adminApi.query<{ securityAccessControl: AccessControlResponse }>("SecurityAccessControl");
  return data.securityAccessControl ?? (data as any);
};

export const updateAccessControl = async (payload: AccessControlResponse) => {
  const data = await adminApi.mutate<{ updateSecurityAccessControl: AccessControlResponse }>("UpdateSecurityAccessControl", {
    input: payload,
  });
  return data.updateSecurityAccessControl ?? (data as any);
};

export const fetchSessions = async (userId?: string) => {
  const data = await adminApi.query<{ securitySessions: SessionResponse }>("SecuritySessions", { userId });
  return data.securitySessions ?? (data as any);
};

export const logoutSessions = async (payload: { sessionId?: string; userId?: string; all?: boolean }) => {
  const data = await adminApi.mutate<{ securityLogoutSessions: any }>("SecurityLogoutSessions", { input: payload });
  return data.securityLogoutSessions ?? data;
};

export const fetchAuditEvents = async (filters?: { type?: string; startDate?: string; endDate?: string }) => {
  const data = await adminApi.query<{ securityAudit: AuditResponse }>("SecurityAudit", filters);
  return data.securityAudit ?? (data as any);
};

export const fetchPasswordPolicy = async () => {
  const data = await adminApi.query<{ passwordPolicy: PasswordPolicyResponse }>("PasswordPolicy");
  return data.passwordPolicy ?? (data as any);
};

export const updatePasswordPolicy = async (payload: Partial<PasswordPolicyResponse>) => {
  const data = await adminApi.mutate<{ updatePasswordPolicy: PasswordPolicyResponse }>("UpdatePasswordPolicy", {
    input: payload,
  });
  return data.updatePasswordPolicy ?? (data as any);
};

export const fetchLoginSecurity = async () => {
  const data = await adminApi.query<{ loginSecurity: LoginSecurityResponse }>("LoginSecurity");
  return data.loginSecurity ?? (data as any);
};

export const fetchSessionPolicy = async () => {
  const data = await adminApi.query<{ sessionPolicy: SessionPolicyResponse }>("SessionPolicy");
  return data.sessionPolicy ?? (data as any);
};

export const updateSessionPolicy = async (payload: { sessionTimeoutMinutes: number }) => {
  const data = await adminApi.mutate<{ updateSessionPolicy: SessionPolicyResponse }>("UpdateSessionPolicy", {
    input: payload,
  });
  return data.updateSessionPolicy ?? (data as any);
};

export const updateLoginNotifications = async (payload: { enabled: boolean }) => {
  const data = await adminApi.mutate<{ updateLoginNotifications: any }>("UpdateLoginNotifications", { input: payload });
  return data.updateLoginNotifications ?? data;
};

export const fetchChangePasswordLink = async () => {
  const data = await adminApi.mutate<{ changePasswordLink: { url: string } }>("ChangePasswordLink");
  return data.changePasswordLink ?? (data as any);
};

export const fetchRbacPermissions = async () => {
  const data = await adminApi.query<{ permissions: { permissions: RbacPermission[] } }>("Permissions", { module: "settings" });
  return data.permissions?.permissions ?? (data as any);
};

export type PermissionMatrixResponse = {
  module: string;
  actions: string[];
  sections: Array<{
    sectionKey: string;
    label: string;
    allowedActions: string[];
    permissionKeys: Record<string, string>;
  }>;
};

export const fetchRbacPermissionMatrix = async (module: string) => {
  const data = await adminApi.query<{ settingsPermissionMatrix: PermissionMatrixResponse }>("SettingsPermissionMatrix", {
    module,
  });
  return (data.settingsPermissionMatrix ?? (data as any)) as PermissionMatrixResponse;
};

export const fetchRbacRoles = async () => {
  const data = await adminApi.query<{ roles: Array<Omit<RbacRoleListItem, "permissionsCount"> & { permissionKeys: string[] }> }>(
    "Roles"
  );

  return data.roles.map((role) => ({
    id: role.id,
    name: role.name,
    description: role.description ?? null,
    isSystem: role.isSystem,
    permissionsCount: role.permissionKeys?.length || 0,
    createdAt: role.createdAt,
    updatedAt: role.updatedAt,
  }));
};

export const fetchRbacRole = async (roleId: string) => {
  const data = await adminApi.query<{
    role: { id: string; name: string; description?: string | null; isSystem: boolean; permissionKeys: string[] };
  }>("GetRoleForEdit", { id: roleId });

  return {
    id: data.role.id,
    name: data.role.name,
    description: data.role.description ?? null,
    isSystem: data.role.isSystem,
    permissionKeys: data.role.permissionKeys,
    permissions: [],
  };
};

export const createRbacRole = async (payload: { name: string; description?: string; permissionKeys?: string[] }) => {
  const data = await adminApi.mutate<{ createRole: any }>("CreateRole", { input: payload });
  const created = data.createRole;
  return {
    id: created.id,
    name: created.name,
    description: created.description ?? null,
    isSystem: created.isSystem,
    permissionsCount: created.permissionKeys?.length || 0,
    createdAt: created.createdAt,
    updatedAt: created.updatedAt,
  } as RbacRoleListItem;
};

export const updateRbacRole = async (roleId: string, payload: { name?: string; description?: string }) => {
  const data = await adminApi.mutate<{ updateRole: any }>("UpdateRole", { roleId, input: payload });
  return data.updateRole ?? (data as any);
};

export const setRbacRolePermissions = async (roleId: string, permissionKeys: string[]) => {
  const data = await adminApi.mutate<{ setRolePermissions: { id: string; name: string; permissionKeys: string[]; updatedAt: string } }>(
    "SetRolePermissions",
    { roleId, permissionKeys }
  );
  return data.setRolePermissions ?? data;
};

export const deleteRbacRole = async (roleId: string) => {
  const data = await adminApi.mutate<{ deleteRole: boolean }>("DeleteRole", { roleId });
  return data.deleteRole ?? data;
};

export const fetchRbacUsers = async (filters?: { search?: string; status?: string }) => {
  const data = await adminApi.query<{ rbacUsers: RbacUserListItem[] }>("RbacUsers", {
    search: filters?.search,
    status: filters?.status,
  });
  return data.rbacUsers ?? data;
};

export type Branch = {
  id: string;
  name: string;
  code: string;
  responsiblePerson?: string | null;
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  isActive: boolean;
};

export type BranchActivityInput = {
  route?: string;
  meta?: Record<string, unknown>;
};

export const fetchBranches = async () => {
  const data = await adminApi.query<{ branches: Branch[] }>("Branches");
  return data.branches ?? (data as any);
};

export const fetchMyBranches = async () => {
  const data = await adminApi.query<{ myBranches: Branch[] }>("MyBranches");
  return data.myBranches ?? (data as any);
};

export const fetchActiveBranch = async () => {
  const data = await adminApi.query<{ activeBranch: Branch | null }>("ActiveBranch");
  return data.activeBranch ?? null;
};

export const setActiveBranch = async (branchId: string) => {
  const data = await adminApi.mutate<{ setActiveBranch: Branch }>("SetActiveBranch", { branchId });
  return data.setActiveBranch ?? (data as any);
};

export const updateBranchLastActivity = async (input: BranchActivityInput) => {
  const data = await adminApi.mutate<{ updateBranchLastActivity: boolean }>("UpdateBranchLastActivity", { input });
  return data.updateBranchLastActivity ?? false;
};

export const createRbacUser = async (payload: {
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  addressLine1?: string;
  addressLine2?: string;
  gender?: string;
  branchIds?: string[];
  roleIds?: string[];
}) => {
  const data = await adminApi.mutate<{ createRbacUser: RbacUserListItem }>("CreateRbacUser", { input: payload });
  return data.createRbacUser ?? (data as any);
};

export const updateRbacUser = async (
  userId: string,
  payload: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    addressLine1?: string;
    addressLine2?: string;
    gender?: string;
    branchIds?: string[];
    status?: "ACTIVE" | "INVITED" | "DISABLED";
  }
) => {
  const data = await adminApi.mutate<{ updateRbacUser: RbacUserListItem }>("UpdateRbacUser", { userId, input: payload });
  return data.updateRbacUser ?? (data as any);
};

export const setRbacUserRoles = async (userId: string, roleIds: string[]) => {
  const data = await adminApi.mutate<{ assignUserRoles: boolean }>("AssignUserRoles", { userId, roleIds });
  return data.assignUserRoles ?? data;
};
