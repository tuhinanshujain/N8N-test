import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { SettingsTab, SettingsTabId } from '../settings.types';

const SettingsGeneralPanel = React.lazy(() => import('../components/SettingsGeneralPanel'));
const OrganizationSettings = React.lazy(() => import('../components/OrganizationSettings'));
const UserManagement = React.lazy(() => import('../components/UserManagement'));
const RoleManagement = React.lazy(() => import('../components/RoleManagement'));
const MasterSettings = React.lazy(() => import('../components/MasterSettings'));
const NotificationSettings = React.lazy(() => import('../components/NotificationSettings'));
const SecuritySettings = React.lazy(() => import('../components/SecuritySettings'));
const AppearanceSettings = React.lazy(() => import('../components/AppearanceSettings'));
const IntegrationsSettings = React.lazy(() => import('../components/IntegrationsSettings'));
const BackupRestore = React.lazy(() => import('../components/BackupRestore'));

const TABS: Array<SettingsTab & { icon: string }> = [
  { id: 'general', label: 'General', icon: 'ri-settings-line' },
  { id: 'organization-settings', label: 'Organization Settings', icon: 'ri-building-4-line' },
  { id: 'user-management', label: 'User Management', icon: 'ri-user-settings-line' },
  { id: 'role-management', label: 'Role Management', icon: 'ri-shield-user-line' },
  { id: 'master-settings', label: 'Master Settings', icon: 'ri-database-2-line' },
  { id: 'integrations', label: 'Integrations', icon: 'ri-link' },
  { id: 'notification-settings', label: 'Notification Settings', icon: 'ri-notification-3-line' },
  { id: 'security-settings', label: 'Security Settings', icon: 'ri-shield-check-line' },
  { id: 'appearance', label: 'Appearance', icon: 'ri-palette-line' },
  { id: 'backup-restore', label: 'Backup & Restore', icon: 'ri-database-line' },
];

const SettingsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<SettingsTabId>('general');

  useEffect(() => {
    const tab = searchParams.get('tab');
    const validTab = TABS.some((item) => item.id === tab);
    if (tab && validTab) {
      setActiveTab(tab as SettingsTabId);
    }
  }, [searchParams]);

  useEffect(() => {
    const current = searchParams.get('tab');
    if (current !== activeTab) {
      const next = new URLSearchParams(searchParams);
      next.set('tab', activeTab);
      setSearchParams(next, { replace: true });
    }
  }, [activeTab, searchParams, setSearchParams]);

  const panel = useMemo(() => {
    switch (activeTab) {
      case 'general':
        return <SettingsGeneralPanel />;
      case 'organization-settings':
        return <OrganizationSettings />;
      case 'user-management':
        return <UserManagement />;
      case 'role-management':
        return <RoleManagement />;
      case 'master-settings':
        return <MasterSettings />;
      case 'integrations':
        return <IntegrationsSettings />;
      case 'notification-settings':
        return <NotificationSettings />;
      case 'security-settings':
        return <SecuritySettings />;
      case 'appearance':
        return <AppearanceSettings />;
      case 'backup-restore':
        return <BackupRestore />;
      default:
        return <SettingsGeneralPanel />;
    }
  }, [activeTab]);

  return (
    <div className="p-6 h-full flex flex-col overflow-hidden">
      <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-6 shrink-0">
        <div className="flex items-center space-x-2"><a className="text-gray-900 font-medium hover:text-orange-600" href="#" data-discover="true">Home</a><i className="ri-arrow-right-s-line"></i></div>
        <div className="flex items-center space-x-2"><span className="text-gray-900 font-medium">Settings</span></div>
      </nav>

      <div className="flex items-center justify-between mb-8 shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600 mt-1">Manage your application preferences and configurations</p>
        </div>
        <div className="flex items-center space-x-3">
          <button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm">
            <i className="ri-refresh-line mr-2"></i>Reset to Defaults
          </button>
          <button type="button" disabled className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-2 text-sm opacity-50 cursor-not-allowed">
            <i className="ri-save-line mr-2"></i>Save Changes
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 flex flex-col min-h-0 flex-1">
        <div className="border-b border-gray-200 shrink-0">
          <nav className="flex space-x-8 px-6 overflow-x-auto">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                onClick={() => setActiveTab(tab.id)}
                type="button"
              >
                <i className={tab.icon}></i>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
        <div className="p-6 overflow-y-auto min-h-0 flex-1">
          <Suspense fallback={<div className="text-sm text-gray-500">Loading settings...</div>}>{panel}</Suspense>
        </div>
      </div>

      <footer className="bg-white border-t border-gray-200 px-6 py-4 mt-8 rounded-lg shrink-0">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Settings Version: <span className="font-mono">v2.1.0</span> - Last Updated: <span className="font-mono">2025-01-07 14:30</span>
          </div>
          <div className="flex items-center space-x-4">
            <button className="text-sm text-gray-600 hover:text-gray-700 font-medium whitespace-nowrap">Reset All Settings</button>
            <span className="text-gray-300">|</span>
            <button className="text-sm text-orange-600 hover:text-orange-700 font-medium whitespace-nowrap" disabled>Apply Changes</button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default SettingsPage;
