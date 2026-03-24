import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-hot-toast';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchAuditEvents,
  fetchAuthSettings,
  fetchChangePasswordLink,
  fetchSessionPolicy,
  fetchSessions,
  disableTwoFactor,
  requireTwoFactor,
  updateAuthSettings,
  logoutSessions,
} from '../../../services/security-settings.service';
import { authSettingsSchema } from '../../../validation/security-settings';
import { VirtualList } from './VirtualList';

type SecurityTab = 'Authentication' | 'Active Sessions' | 'Security Audit';

const SecuritySettings: React.FC = React.memo(() => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<SecurityTab>('Authentication');
  const [sessionUserId, setSessionUserId] = useState('');
  const [showDisable2fa, setShowDisable2fa] = useState(false);

  const authQuery = useQuery({
    queryKey: ['settings', 'security', 'auth'],
    queryFn: fetchAuthSettings,
    staleTime: 1000 * 60,
  });

  const sessionPolicyQuery = useQuery({
    queryKey: ['settings', 'security', 'session-policy'],
    queryFn: fetchSessionPolicy,
    staleTime: 1000 * 60,
  });

  const sessionsQuery = useQuery({
    queryKey: ['settings', 'security', 'sessions', sessionUserId],
    queryFn: () => fetchSessions(sessionUserId || undefined),
    enabled: activeTab === 'Active Sessions',
  });

  const auditQuery = useQuery({
    queryKey: ['settings', 'security', 'audit'],
    queryFn: () => fetchAuditEvents(),
    enabled: activeTab === 'Security Audit',
  });

  const [authSettings, setAuthSettings] = useState({
    passwordExpiryEnabled: false,
    passwordExpiryDays: 90,
    passwordHistoryEnabled: false,
    passwordHistoryCount: 5,
    loginNotificationsEnabled: false,
    sessionTimeoutMinutes: 30,
  });


  useEffect(() => {
    if (authQuery.data?.settings) {
      setAuthSettings(authQuery.data.settings);
    }
  }, [authQuery.data]);

  const updateAuthMutation = useMutation({
    mutationFn: updateAuthSettings,
    onSuccess: () => {
      toast.success('Authentication settings saved');
      queryClient.invalidateQueries({ queryKey: ['settings', 'security', 'auth'] });
    },
    onError: () => toast.error('Unable to save authentication settings'),
  });

  const require2faMutation = useMutation({
    mutationFn: requireTwoFactor,
    onSuccess: (data) => {
      if (data?.url) {
        window.open(data.url, '_blank');
      }
      toast.success('2FA setup opened');
      queryClient.invalidateQueries({ queryKey: ['settings', 'security', 'auth'] });
    },
    onError: () => toast.error('Unable to start 2FA setup'),
  });

  const disable2faMutation = useMutation({
    mutationFn: disableTwoFactor,
    onSuccess: () => {
      toast.success('Two-factor authentication disabled');
      queryClient.invalidateQueries({ queryKey: ['settings', 'security', 'auth'] });
      setShowDisable2fa(false);
    },
    onError: () => toast.error('Unable to disable 2FA'),
  });

  const handleSaveAuth = () => {
    const parsed = authSettingsSchema.safeParse(authSettings);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || 'Invalid settings');
      return;
    }
    updateAuthMutation.mutate(parsed.data);
  };

  const handleOpenChangePassword = async () => {
    try {
      const data = await fetchChangePasswordLink();
      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch {
      toast.error('Unable to open change password link');
    }
  };

  const securityScore = useMemo(() => {
    let score = 70;
    if (authSettings.loginNotificationsEnabled) score += 5;
    if (authSettings.passwordExpiryEnabled) score += 10;
    if (authQuery.data?.twoFactor?.enabled) score += 15;
    return Math.min(score, 100);
  }, [authSettings, authQuery.data?.twoFactor?.enabled]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Security Settings</h3>
        <span className="rounded-full font-medium inline-flex items-center bg-green-100 text-green-800 px-2 py-1 text-xs">
          Security Score: {securityScore}/100
        </span>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6 overflow-x-auto">
            {(['Authentication', 'Active Sessions', 'Security Audit'] as SecurityTab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                  activeTab === tab
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span>{tab}</span>
              </button>
            ))}
          </nav>
        </div>
        {activeTab === 'Authentication' && (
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
                    className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-2 py-1 text-xs"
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
                    {authQuery.data?.policy?.passwordStrength || 'Medium'}
                  </span>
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
                      onChange={(event) => setAuthSettings({ ...authSettings, passwordExpiryEnabled: event.target.checked })}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                  </label>
                </div>
                <input
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  type="number"
                  disabled={!authSettings.passwordExpiryEnabled}
                  value={authSettings.passwordExpiryDays}
                  onChange={(event) => setAuthSettings({ ...authSettings, passwordExpiryDays: Number(event.target.value) })}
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
                      onChange={(event) => setAuthSettings({ ...authSettings, passwordHistoryEnabled: event.target.checked })}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                  </label>
                </div>
                <input
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  type="number"
                  disabled={!authSettings.passwordHistoryEnabled}
                  value={authSettings.passwordHistoryCount}
                  onChange={(event) => setAuthSettings({ ...authSettings, passwordHistoryCount: Number(event.target.value) })}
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
                    {authQuery.data?.twoFactor?.enabled ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Authenticator App</label>
                    <p className="text-xs text-gray-500">Configure Google Authenticator</p>
                  </div>
                  <button
                    type="button"
                    className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-2 py-1 text-xs"
                    onClick={() => require2faMutation.mutate()}
                    disabled={require2faMutation.isPending}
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
                      checked={authQuery.data?.twoFactor?.enabled ?? false}
                      onChange={() => {
                        if (authQuery.data?.twoFactor?.enabled) {
                          setShowDisable2fa(true);
                        } else {
                          require2faMutation.mutate();
                        }
                      }}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                  </label>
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
                    onChange={(event) => setAuthSettings({ ...authSettings, loginNotificationsEnabled: event.target.checked })}
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                </label>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Session Timeout (minutes)</label>
                <input
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  type="number"
                  value={authSettings.sessionTimeoutMinutes}
                  onChange={(event) => setAuthSettings({ ...authSettings, sessionTimeoutMinutes: Number(event.target.value) })}
                />
                {sessionPolicyQuery.data?.sso && (
                  <div className="mt-2 text-xs text-gray-500 space-y-1">
                    <p>Keycloak SSO Idle Timeout: {sessionPolicyQuery.data.sso.ssoSessionIdleTimeout ?? '-'}</p>
                    <p>Keycloak SSO Max Lifespan: {sessionPolicyQuery.data.sso.ssoSessionMaxLifespan ?? '-'}</p>
                    <p>Access Token Lifespan: {sessionPolicyQuery.data.sso.accessTokenLifespan ?? '-'}</p>
                  </div>
                )}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  className="font-medium rounded-lg bg-orange-600 text-white px-3 py-2 text-sm"
                  onClick={handleSaveAuth}
                  disabled={updateAuthMutation.isPending}
                >
                  Save Authentication Settings
                </button>
              </div>
            </div>
          </div>
        )}
        {activeTab === 'Active Sessions' && (
          <div className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <input
                className="w-full px-3 py-2 border rounded-lg"
                placeholder="User ID (optional)"
                value={sessionUserId}
                onChange={(event) => setSessionUserId(event.target.value)}
              />
              <button
                type="button"
                className="px-3 py-2 rounded-lg border border-gray-300 text-sm"
                onClick={() => queryClient.invalidateQueries({ queryKey: ['settings', 'security', 'sessions', sessionUserId] })}
              >
                Refresh
              </button>
              <button
                type="button"
                className="px-3 py-2 rounded-lg bg-red-500 text-white text-sm"
                onClick={async () => {
                  await logoutSessions({ userId: sessionUserId || undefined, all: true });
                  toast.success('Sessions revoked');
                  queryClient.invalidateQueries({ queryKey: ['settings', 'security', 'sessions', sessionUserId] });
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
              </table>
              <VirtualList
                items={sessionsQuery.data?.sessions || []}
                rowHeight={56}
                height={240}
                renderRow={(session) => (
                  <table className="w-full text-sm">
                    <tbody>
                      <tr className="border-t">
                        <td className="px-4 py-2">{session.id}</td>
                        <td className="px-4 py-2">{session.ipAddress || '-'}</td>
                        <td className="px-4 py-2">
                          {session.lastAccess ? new Date(session.lastAccess * 1000).toLocaleString() : '-'}
                        </td>
                        <td className="px-4 py-2 text-right">
                          <button
                            type="button"
                            className="text-xs text-red-600"
                            onClick={async () => {
                              await logoutSessions({ sessionId: session.id });
                              queryClient.invalidateQueries({ queryKey: ['settings', 'security', 'sessions', sessionUserId] });
                            }}
                          >
                            Logout
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                )}
              />
            </div>
          </div>
        )}

        {activeTab === 'Security Audit' && (
          <div className="p-6 space-y-4">
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-left">
                  <tr>
                    <th className="px-4 py-2">Type</th>
                    <th className="px-4 py-2">Date</th>
                    <th className="px-4 py-2">Details</th>
                  </tr>
                </thead>
              </table>
              <VirtualList
                items={auditQuery.data?.events || []}
                rowHeight={64}
                height={280}
                renderRow={(event) => (
                  <table className="w-full text-sm">
                    <tbody>
                      <tr className="border-t">
                        <td className="px-4 py-2">{event.type}</td>
                        <td className="px-4 py-2">{new Date(event.createdAt).toLocaleString()}</td>
                        <td className="px-4 py-2 text-xs text-gray-500">{event.metadata ? JSON.stringify(event.metadata) : '-'}</td>
                      </tr>
                    </tbody>
                  </table>
                )}
              />
            </div>
          </div>
        )}
      </div>

      {showDisable2fa && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Disable two-factor authentication?</h2>
            <p className="text-sm text-gray-600">
              This will remove your existing OTP setup. You will need to re-enroll to enable it again.
            </p>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700"
                onClick={() => setShowDisable2fa(false)}
                disabled={disable2faMutation.isPending}
              >
                Cancel
              </button>
              <button
                type="button"
                className="px-4 py-2 rounded-lg bg-red-600 text-white"
                onClick={() => disable2faMutation.mutate()}
                disabled={disable2faMutation.isPending}
              >
                Disable 2FA
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

SecuritySettings.displayName = 'SecuritySettings';

export default SecuritySettings;
