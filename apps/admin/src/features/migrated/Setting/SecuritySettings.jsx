import React, { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import {
  fetchAccessControl,
  fetchAuditEvents,
  fetchAuthSettings,
  fetchChangePasswordLink,
  fetchLoginSecurity,
  fetchPasswordPolicy,
  fetchSessionPolicy,
  fetchSessions,
  logoutSessions,
  requireTwoFactor,
  disableTwoFactor,
  updateAccessControl,
  updateAuthSettings,
} from "../../../services/security-settings.service";
import { authSettingsSchema, accessControlSchema } from "../../../validation/security-settings";

function SecuritySettings() {
  const [activeTab, setActiveTab] = useState("Authentication");
  const [loading, setLoading] = useState(false);
  const [authSettings, setAuthSettings] = useState({
    passwordExpiryEnabled: false,
    passwordExpiryDays: 90,
    passwordHistoryEnabled: false,
    passwordHistoryCount: 5,
    loginNotificationsEnabled: false,
    sessionTimeoutMinutes: 30,
  });
  const [policy, setPolicy] = useState({ passwordStrength: "Medium" });
  const [passwordPolicyDetail, setPasswordPolicyDetail] = useState({});
  const [loginSecurity, setLoginSecurity] = useState({});
  const [sessionPolicy, setSessionPolicy] = useState({ sso: null, agency: null });
  const [twoFactor, setTwoFactor] = useState({ enabled: false, accountUrl: "" });
  const [accountLinks, setAccountLinks] = useState({ security: "", password: "", otp: "" });
  const [showDisable2fa, setShowDisable2fa] = useState(false);

  const [accessControl, setAccessControl] = useState({
    roles: [],
    permissions: [],
    rolePermissions: [],
    userRoles: [],
  });
  const [roleForm, setRoleForm] = useState({ name: "", description: "" });
  const [permissionForm, setPermissionForm] = useState({ module: "", action: "" });
  const [rolePermissionForm, setRolePermissionForm] = useState({ roleName: "", module: "", action: "" });
  const [userRoleForm, setUserRoleForm] = useState({ userId: "", roleName: "" });

  const [sessions, setSessions] = useState([]);
  const [sessionUserId, setSessionUserId] = useState("");
  const [auditEvents, setAuditEvents] = useState([]);
  const [auditFilters, setAuditFilters] = useState({ type: "", startDate: "", endDate: "" });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchAuthSettings();
        setAuthSettings(data.settings);
        setPolicy(data.policy);
        setTwoFactor(data.twoFactor);
        setAccountLinks(data.accountLinks);
        const [policyDetail, loginSecurityData, sessionPolicyData] = await Promise.all([
          fetchPasswordPolicy(),
          fetchLoginSecurity(),
          fetchSessionPolicy(),
        ]);
        setPasswordPolicyDetail(policyDetail || {});
        setLoginSecurity(loginSecurityData || {});
        setSessionPolicy(sessionPolicyData || { sso: null, agency: null });
      } catch (error) {
        toast.error("Unable to load security settings");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  useEffect(() => {
    const loadTab = async () => {
      if (activeTab === "Access Control") {
        try {
          const data = await fetchAccessControl();
          setAccessControl(data);
        } catch (error) {
          toast.error("Unable to load access control");
        }
      }
      if (activeTab === "Active Sessions") {
        try {
          const data = await fetchSessions(sessionUserId || undefined);
          setSessions(data.sessions || []);
        } catch (error) {
          toast.error("Unable to load sessions");
        }
      }
      if (activeTab === "Security Audit") {
        try {
          const data = await fetchAuditEvents();
          setAuditEvents(data.events || []);
        } catch (error) {
          toast.error("Unable to load audit log");
        }
      }
    };

    loadTab();
  }, [activeTab, sessionUserId]);

  const handleSaveAuth = async () => {
    const parsed = authSettingsSchema.safeParse(authSettings);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Invalid settings");
      return;
    }
    setLoading(true);
    try {
      const data = await updateAuthSettings(parsed.data);
      setPolicy(data.policy || policy);
      toast.success("Authentication settings saved");
    } catch (error) {
      toast.error("Unable to save authentication settings");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAccessControl = async () => {
    const parsed = accessControlSchema.safeParse(accessControl);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Invalid access control data");
      return;
    }
    setLoading(true);
    try {
      const data = await updateAccessControl(parsed.data);
      setAccessControl(data);
      toast.success("Access control updated");
    } catch (error) {
      toast.error("Unable to update access control");
    } finally {
      setLoading(false);
    }
  };

  const handleRequire2fa = async () => {
    setLoading(true);
    try {
      const data = await requireTwoFactor();
      if (data?.url) {
        window.open(data.url, "_blank");
      }
      toast.success("2FA setup opened");
    } catch (error) {
      toast.error("Unable to start 2FA setup");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenChangePassword = async () => {
    setLoading(true);
    try {
      const data = await fetchChangePasswordLink();
      if (data?.url) {
        window.open(data.url, "_blank");
      }
    } catch (error) {
      toast.error("Unable to open change password link");
    } finally {
      setLoading(false);
    }
  };

  const handleDisable2fa = async () => {
    setLoading(true);
    try {
      await disableTwoFactor();
      setTwoFactor((prev) => ({ ...prev, enabled: false }));
      toast.success("Two-factor authentication disabled");
    } catch (error) {
      toast.error("Unable to disable 2FA");
    } finally {
      setLoading(false);
      setShowDisable2fa(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Security Settings</h3>
        <span className="rounded-full font-medium inline-flex items-center bg-green-100 text-green-800 px-2 py-1 text-xs">
          Security Score: 85/100
        </span>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6 overflow-x-auto">
            {["Authentication", "Access Control", "Active Sessions", "Security Audit"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                  activeTab === tab
                    ? "border-orange-500 text-orange-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <span>{tab}</span>
              </button>
            ))}
          </nav>
        </div>
        {activeTab === "Authentication" && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
                <h4 className="font-medium text-gray-900">Password Security</h4>
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Current Password</label>
                    <p className="text-xs text-gray-500">Manage your password in Keycloak</p>
                  </div>
                  <button
                    type="button"
                    className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-2 py-1 text-xs"
                    onClick={handleOpenChangePassword}
                  >
                    Change Password
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Password Strength</label>
                    <p className="text-xs text-gray-500">Based on realm policy</p>
                  </div>
                  <span className="rounded-full font-medium inline-flex items-center bg-green-100 text-green-800 px-2 py-1 text-xs">
                    {policy.passwordStrength || "Medium"}
                  </span>
                </div>
                <div className="text-xs text-gray-500 space-y-1">
                  <p>Minimum Length: {passwordPolicyDetail.minLength || "-"}</p>
                  <p>Require Digits: {passwordPolicyDetail.requireDigits ? "Yes" : "No"}</p>
                  <p>Require Uppercase: {passwordPolicyDetail.requireUppercase ? "Yes" : "No"}</p>
                  <p>Require Lowercase: {passwordPolicyDetail.requireLowercase ? "Yes" : "No"}</p>
                  <p>Require Special: {passwordPolicyDetail.requireSpecial ? "Yes" : "No"}</p>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Password Expiry</label>
                    <p className="text-xs text-gray-500">Force password change every N days</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      className="sr-only peer"
                      type="checkbox"
                      checked={authSettings.passwordExpiryEnabled}
                      onChange={(e) => setAuthSettings({ ...authSettings, passwordExpiryEnabled: e.target.checked })}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                  </label>
                </div>
                <input
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  type="number"
                  disabled={!authSettings.passwordExpiryEnabled}
                  value={authSettings.passwordExpiryDays}
                  onChange={(e) => setAuthSettings({ ...authSettings, passwordExpiryDays: Number(e.target.value) })}
                />
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Password History</label>
                    <p className="text-xs text-gray-500">Prevent reuse of previous passwords</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      className="sr-only peer"
                      type="checkbox"
                      checked={authSettings.passwordHistoryEnabled}
                      onChange={(e) => setAuthSettings({ ...authSettings, passwordHistoryEnabled: e.target.checked })}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                  </label>
                </div>
                <input
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  type="number"
                  disabled={!authSettings.passwordHistoryEnabled}
                  value={authSettings.passwordHistoryCount}
                  onChange={(e) => setAuthSettings({ ...authSettings, passwordHistoryCount: Number(e.target.value) })}
                />
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
                <h4 className="font-medium text-gray-900">Two-Factor Authentication</h4>
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">2FA Status</label>
                    <p className="text-xs text-gray-500">Managed by Keycloak</p>
                  </div>
                  <span className="rounded-full font-medium inline-flex items-center bg-green-100 text-green-800 px-2 py-1 text-xs">
                    {twoFactor.enabled ? "Enabled" : "Disabled"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Authenticator App</label>
                    <p className="text-xs text-gray-500">Configure Google Authenticator</p>
                  </div>
                  <button
                    type="button"
                    className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-2 py-1 text-xs"
                    onClick={handleRequire2fa}
                    disabled={loading}
                  >
                    Reconfigure
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Enable 2FA</label>
                    <p className="text-xs text-gray-500">Require OTP for login</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      className="sr-only peer"
                      type="checkbox"
                      checked={twoFactor.enabled}
                      onChange={() => {
                        if (twoFactor.enabled) {
                          setShowDisable2fa(true);
                        } else {
                          handleRequire2fa();
                        }
                      }}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Backup Codes</label>
                    <p className="text-xs text-gray-500">Not supported yet</p>
                  </div>
                  <button type="button" className="font-medium rounded-lg border border-gray-300 text-gray-400 px-2 py-1 text-xs" disabled>
                    Not supported
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">SMS Backup</label>
                    <p className="text-xs text-gray-500">Future enhancement</p>
                  </div>
                  <button type="button" className="font-medium rounded-lg border border-gray-300 text-gray-400 px-2 py-1 text-xs" disabled>
                    Not supported
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
              <h4 className="font-medium text-gray-900">Login Security</h4>
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium text-gray-700">Login Notifications</label>
                  <p className="text-xs text-gray-500">Email notifications for new logins</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    className="sr-only peer"
                    type="checkbox"
                    checked={authSettings.loginNotificationsEnabled}
                    onChange={(e) => setAuthSettings({ ...authSettings, loginNotificationsEnabled: e.target.checked })}
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                </label>
              </div>
              <div className="text-xs text-gray-500 space-y-1">
                <p>Brute Force Protection: {loginSecurity.bruteForceProtected ? "Enabled" : "Disabled"}</p>
                <p>Failure Factor: {loginSecurity.failureFactor ?? "-"}</p>
                <p>Wait Increment (sec): {loginSecurity.waitIncrementSeconds ?? "-"}</p>
                <p>Max Failure Wait (sec): {loginSecurity.maxFailureWaitSeconds ?? "-"}</p>
                <p>Quick Login Check (ms): {loginSecurity.quickLoginCheckMilliSeconds ?? "-"}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Session Timeout (minutes)</label>
                <input
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  type="number"
                  value={authSettings.sessionTimeoutMinutes}
                  onChange={(e) => setAuthSettings({ ...authSettings, sessionTimeoutMinutes: Number(e.target.value) })}
                />
                {sessionPolicy?.sso && (
                  <div className="mt-2 text-xs text-gray-500 space-y-1">
                    <p>Keycloak SSO Idle Timeout: {sessionPolicy.sso.ssoSessionIdleTimeout ?? "-"}</p>
                    <p>Keycloak SSO Max Lifespan: {sessionPolicy.sso.ssoSessionMaxLifespan ?? "-"}</p>
                    <p>Access Token Lifespan: {sessionPolicy.sso.accessTokenLifespan ?? "-"}</p>
                  </div>
                )}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  className="font-medium rounded-lg bg-orange-600 text-white px-3 py-2 text-sm"
                  onClick={handleSaveAuth}
                  disabled={loading}
                >
                  Save Authentication Settings
                </button>
              </div>
            </div>
          </div>
        )}
        {activeTab === "Access Control" && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-3">
                <h4 className="font-medium text-gray-900">Roles</h4>
                <div className="grid grid-cols-1 gap-2">
                  <input className="w-full px-3 py-2 border rounded-lg" placeholder="Role name" value={roleForm.name} onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })} />
                  <input className="w-full px-3 py-2 border rounded-lg" placeholder="Description" value={roleForm.description} onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })} />
                  <button
                    type="button"
                    className="px-3 py-2 rounded-lg bg-orange-500 text-white text-sm"
                    onClick={() => {
                      if (!roleForm.name) {
                        toast.error("Role name is required");
                        return;
                      }
                      setAccessControl((prev) => ({
                        ...prev,
                        roles: [...prev.roles, { name: roleForm.name, description: roleForm.description }],
                      }));
                      setRoleForm({ name: "", description: "" });
                    }}
                  >
                    Add Role
                  </button>
                </div>
                <ul className="text-sm text-gray-600 space-y-1">
                  {accessControl.roles.map((role, idx) => (
                    <li key={`${role.name}-${idx}`} className="flex items-center justify-between">
                      <span>{role.name}</span>
                      <button
                        type="button"
                        className="text-xs text-red-500"
                        onClick={() =>
                          setAccessControl((prev) => ({
                            ...prev,
                            roles: prev.roles.filter((r) => r.name !== role.name),
                          }))
                        }
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-3">
                <h4 className="font-medium text-gray-900">Permissions</h4>
                <div className="grid grid-cols-1 gap-2">
                  <input className="w-full px-3 py-2 border rounded-lg" placeholder="Module" value={permissionForm.module} onChange={(e) => setPermissionForm({ ...permissionForm, module: e.target.value })} />
                  <input className="w-full px-3 py-2 border rounded-lg" placeholder="Action" value={permissionForm.action} onChange={(e) => setPermissionForm({ ...permissionForm, action: e.target.value })} />
                  <button
                    type="button"
                    className="px-3 py-2 rounded-lg bg-orange-500 text-white text-sm"
                    onClick={() => {
                      if (!permissionForm.module || !permissionForm.action) {
                        toast.error("Module and action are required");
                        return;
                      }
                      setAccessControl((prev) => ({
                        ...prev,
                        permissions: [...prev.permissions, { module: permissionForm.module, action: permissionForm.action }],
                      }));
                      setPermissionForm({ module: "", action: "" });
                    }}
                  >
                    Add Permission
                  </button>
                </div>
                <ul className="text-sm text-gray-600 space-y-1">
                  {accessControl.permissions.map((permission, idx) => (
                    <li key={`${permission.module}-${permission.action}-${idx}`} className="flex items-center justify-between">
                      <span>{permission.module}:{permission.action}</span>
                      <button
                        type="button"
                        className="text-xs text-red-500"
                        onClick={() =>
                          setAccessControl((prev) => ({
                            ...prev,
                            permissions: prev.permissions.filter(
                              (p) => !(p.module === permission.module && p.action === permission.action)
                            ),
                          }))
                        }
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-3">
                <h4 className="font-medium text-gray-900">Role Permissions</h4>
                <div className="grid grid-cols-1 gap-2">
                  <input className="w-full px-3 py-2 border rounded-lg" placeholder="Role name" value={rolePermissionForm.roleName} onChange={(e) => setRolePermissionForm({ ...rolePermissionForm, roleName: e.target.value })} />
                  <input className="w-full px-3 py-2 border rounded-lg" placeholder="Module" value={rolePermissionForm.module} onChange={(e) => setRolePermissionForm({ ...rolePermissionForm, module: e.target.value })} />
                  <input className="w-full px-3 py-2 border rounded-lg" placeholder="Action" value={rolePermissionForm.action} onChange={(e) => setRolePermissionForm({ ...rolePermissionForm, action: e.target.value })} />
                  <button
                    type="button"
                    className="px-3 py-2 rounded-lg bg-orange-500 text-white text-sm"
                    onClick={() => {
                      if (!rolePermissionForm.roleName || !rolePermissionForm.module || !rolePermissionForm.action) {
                        toast.error("All fields are required");
                        return;
                      }
                      setAccessControl((prev) => ({
                        ...prev,
                        rolePermissions: [
                          ...prev.rolePermissions,
                          {
                            roleName: rolePermissionForm.roleName,
                            module: rolePermissionForm.module,
                            action: rolePermissionForm.action,
                          },
                        ],
                      }));
                      setRolePermissionForm({ roleName: "", module: "", action: "" });
                    }}
                  >
                    Add Mapping
                  </button>
                </div>
                <ul className="text-sm text-gray-600 space-y-1">
                  {accessControl.rolePermissions.map((mapping, idx) => (
                    <li key={`${mapping.roleName}-${mapping.module}-${mapping.action}-${idx}`} className="flex items-center justify-between">
                      <span>{mapping.roleName} ? {mapping.module}:{mapping.action}</span>
                      <button
                        type="button"
                        className="text-xs text-red-500"
                        onClick={() =>
                          setAccessControl((prev) => ({
                            ...prev,
                            rolePermissions: prev.rolePermissions.filter(
                              (item) => !(item.roleName === mapping.roleName && item.module === mapping.module && item.action === mapping.action)
                            ),
                          }))
                        }
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-3">
                <h4 className="font-medium text-gray-900">User Roles</h4>
                <div className="grid grid-cols-1 gap-2">
                  <input className="w-full px-3 py-2 border rounded-lg" placeholder="User ID" value={userRoleForm.userId} onChange={(e) => setUserRoleForm({ ...userRoleForm, userId: e.target.value })} />
                  <input className="w-full px-3 py-2 border rounded-lg" placeholder="Role name" value={userRoleForm.roleName} onChange={(e) => setUserRoleForm({ ...userRoleForm, roleName: e.target.value })} />
                  <button
                    type="button"
                    className="px-3 py-2 rounded-lg bg-orange-500 text-white text-sm"
                    onClick={() => {
                      if (!userRoleForm.userId || !userRoleForm.roleName) {
                        toast.error("User ID and role are required");
                        return;
                      }
                      setAccessControl((prev) => ({
                        ...prev,
                        userRoles: [...prev.userRoles, { userId: userRoleForm.userId, roleName: userRoleForm.roleName }],
                      }));
                      setUserRoleForm({ userId: "", roleName: "" });
                    }}
                  >
                    Assign Role
                  </button>
                </div>
                <ul className="text-sm text-gray-600 space-y-1">
                  {accessControl.userRoles.map((assignment, idx) => (
                    <li key={`${assignment.userId}-${assignment.roleName}-${idx}`} className="flex items-center justify-between">
                      <span>{assignment.userId} ? {assignment.roleName}</span>
                      <button
                        type="button"
                        className="text-xs text-red-500"
                        onClick={() =>
                          setAccessControl((prev) => ({
                            ...prev,
                            userRoles: prev.userRoles.filter(
                              (item) => !(item.userId === assignment.userId && item.roleName === assignment.roleName)
                            ),
                          }))
                        }
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                className="font-medium rounded-lg bg-orange-600 text-white px-3 py-2 text-sm"
                onClick={handleSaveAccessControl}
                disabled={loading}
              >
                Save Access Control
              </button>
            </div>
          </div>
        )}
        {activeTab === "Active Sessions" && (
          <div className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <input
                className="w-full px-3 py-2 border rounded-lg"
                placeholder="User ID (optional)"
                value={sessionUserId}
                onChange={(e) => setSessionUserId(e.target.value)}
              />
              <button
                type="button"
                className="px-3 py-2 rounded-lg border border-gray-300 text-sm"
                onClick={async () => {
                  const data = await fetchSessions(sessionUserId || undefined);
                  setSessions(data.sessions || []);
                }}
              >
                Refresh
              </button>
              <button
                type="button"
                className="px-3 py-2 rounded-lg bg-red-500 text-white text-sm"
                onClick={async () => {
                  await logoutSessions({ userId: sessionUserId || undefined, all: true });
                  toast.success("Sessions revoked");
                }}
              >
                Logout All
              </button>
            </div>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-left">
                  <tr>
                    <th className="px-4 py-2">Session</th>
                    <th className="px-4 py-2">IP</th>
                    <th className="px-4 py-2">Last Access</th>
                    <th className="px-4 py-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.map((session) => (
                    <tr key={session.id} className="border-t">
                      <td className="px-4 py-2">{session.id}</td>
                      <td className="px-4 py-2">{session.ipAddress || "-"}</td>
                      <td className="px-4 py-2">
                        {session.lastAccess ? new Date(session.lastAccess * 1000).toLocaleString() : "-"}
                      </td>
                      <td className="px-4 py-2 text-right">
                        <button
                          type="button"
                          className="text-xs text-red-600"
                          onClick={async () => {
                            await logoutSessions({ sessionId: session.id });
                            setSessions((prev) => prev.filter((item) => item.id !== session.id));
                          }}
                        >
                          Logout
                        </button>
                      </td>
                    </tr>
                  ))}
                  {!sessions.length && (
                    <tr>
                      <td className="px-4 py-4 text-gray-500" colSpan={4}>
                        No active sessions
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "Security Audit" && (
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
              <input
                className="px-3 py-2 border rounded-lg"
                placeholder="Type"
                value={auditFilters.type}
                onChange={(e) => setAuditFilters({ ...auditFilters, type: e.target.value })}
              />
              <input
                className="px-3 py-2 border rounded-lg"
                type="date"
                value={auditFilters.startDate}
                onChange={(e) => setAuditFilters({ ...auditFilters, startDate: e.target.value })}
              />
              <input
                className="px-3 py-2 border rounded-lg"
                type="date"
                value={auditFilters.endDate}
                onChange={(e) => setAuditFilters({ ...auditFilters, endDate: e.target.value })}
              />
              <button
                type="button"
                className="px-3 py-2 rounded-lg bg-orange-600 text-white text-sm"
                onClick={async () => {
                  const data = await fetchAuditEvents({
                    type: auditFilters.type || undefined,
                    startDate: auditFilters.startDate || undefined,
                    endDate: auditFilters.endDate || undefined,
                  });
                  setAuditEvents(data.events || []);
                }}
              >
                Filter
              </button>
            </div>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-left">
                  <tr>
                    <th className="px-4 py-2">Type</th>
                    <th className="px-4 py-2">Date</th>
                    <th className="px-4 py-2">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {auditEvents.map((event) => (
                    <tr key={event.id} className="border-t">
                      <td className="px-4 py-2">{event.type}</td>
                      <td className="px-4 py-2">{new Date(event.createdAt).toLocaleString()}</td>
                      <td className="px-4 py-2 text-xs text-gray-500">{event.metadata ? JSON.stringify(event.metadata) : "-"}</td>
                    </tr>
                  ))}
                  {!auditEvents.length && (
                    <tr>
                      <td className="px-4 py-4 text-gray-500" colSpan={3}>
                        No audit events
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
      {showDisable2fa && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Disable two-factor authentication?</h2>
            <p className="text-sm text-gray-600">
              This will remove your existing OTP setup. You’ll need to re-enroll to enable it again.
            </p>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700"
                onClick={() => setShowDisable2fa(false)}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="button"
                className="px-4 py-2 rounded-lg bg-red-600 text-white"
                onClick={handleDisable2fa}
                disabled={loading}
              >
                Disable 2FA
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SecuritySettings;
