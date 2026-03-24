import type { SystemSettings } from './settings.types';
import { adminApi } from '../../api/adminApi';
import { getSettingsDraft, setSettingsDraft } from './settings.storage';

const DEFAULT_SYSTEM_SETTINGS: SystemSettings = {
  defaultDashboardView: 'overview',
  itemsPerPage: 25,
  autoSaveForms: true,
  showTooltips: true,
  analyticsTracking: false,
  errorReporting: true,
  sessionTimeoutMinutes: 30,
  rememberLogin: true,
  enableAnimations: true,
  preloadData: true,
};

const SETTINGS_KEY = 'system-settings';

type GeneralSettingsPayload = {
  defaultDashboardView: string;
  itemsPerPage: number;
  autoSaveForms: boolean;
  showTooltips: boolean;
  analyticsTracking: boolean;
  errorReporting: boolean;
  rememberLogin: boolean;
  enableAnimations: boolean;
  preloadData: boolean;
};

type SessionPolicyPayload = {
  agency?: {
    sessionTimeoutMinutes: number;
  } | null;
};

const toGeneralInput = (settings: SystemSettings) => ({
  defaultDashboardView: settings.defaultDashboardView,
  itemsPerPage: settings.itemsPerPage,
  autoSaveForms: settings.autoSaveForms,
  showTooltips: settings.showTooltips,
  analyticsTracking: settings.analyticsTracking,
  errorReporting: settings.errorReporting,
  rememberLogin: settings.rememberLogin,
  enableAnimations: settings.enableAnimations,
  preloadData: settings.preloadData,
});

const toSystemSettings = (general: GeneralSettingsPayload, sessionTimeoutMinutes: number): SystemSettings => ({
  ...general,
  sessionTimeoutMinutes,
});

const resolveSessionTimeout = (policy?: SessionPolicyPayload | null) =>
  policy?.agency?.sessionTimeoutMinutes ?? DEFAULT_SYSTEM_SETTINGS.sessionTimeoutMinutes;

export const settingsApi = {
  async getSystemSettings() {
    try {
      const [generalData, sessionPolicyData] = await Promise.all([
        adminApi.query<{ generalSettings: GeneralSettingsPayload }>('GeneralSettings'),
        adminApi.query<{ sessionPolicy: SessionPolicyPayload }>('SessionPolicy'),
      ]);
      const general = generalData.generalSettings ?? (generalData as any);
      const sessionTimeoutMinutes = resolveSessionTimeout(sessionPolicyData.sessionPolicy ?? (sessionPolicyData as any));
      const settings = toSystemSettings(general, sessionTimeoutMinutes);
      await setSettingsDraft(SETTINGS_KEY, settings);
      return settings;
    } catch {
      const stored = await getSettingsDraft<SystemSettings>(SETTINGS_KEY);
      return stored ?? DEFAULT_SYSTEM_SETTINGS;
    }
  },
  async saveSystemSettings(next: SystemSettings) {
    const generalInput = toGeneralInput(next);
    const [generalResult] = await Promise.all([
      adminApi.mutate<{ updateGeneralSettings: GeneralSettingsPayload }>('UpdateGeneralSettings', {
        input: generalInput,
      }),
      adminApi.mutate('UpdateSessionPolicy', {
        input: { sessionTimeoutMinutes: next.sessionTimeoutMinutes },
      }),
    ]);
    const general = generalResult.updateGeneralSettings ?? (generalResult as any);
    const settings = toSystemSettings(general, next.sessionTimeoutMinutes);
    await setSettingsDraft(SETTINGS_KEY, settings);
    return settings;
  },
  async resetSystemSettings() {
    const [generalResult] = await Promise.all([
      adminApi.mutate<{ resetGeneralSettings: GeneralSettingsPayload }>('ResetGeneralSettings'),
      adminApi.mutate('UpdateSessionPolicy', {
        input: { sessionTimeoutMinutes: DEFAULT_SYSTEM_SETTINGS.sessionTimeoutMinutes },
      }),
    ]);
    const general = generalResult.resetGeneralSettings ?? (generalResult as any);
    const settings = toSystemSettings(general, DEFAULT_SYSTEM_SETTINGS.sessionTimeoutMinutes);
    await setSettingsDraft(SETTINGS_KEY, settings);
    return settings;
  },
};
