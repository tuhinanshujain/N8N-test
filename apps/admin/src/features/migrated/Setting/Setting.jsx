import React, { useState } from 'react'
import UserManagement from './UserManagement'
import RoleManagement from './RoleManagement'
import MasterSettings from './MasterSettings'
import SystemSettings from './SystemSettings'
import NotificationSettings from './NotificationSettings'
import SecuritySettings from './SecuritySettings'
import AppearanceSettings from './AppearanceSettings'
import LanguageRegionSettings from './LanguageRegionSettings'
import IntegrationsSettings from './IntegrationsSettings'
import AdvancedSettings from './AdvancedSettings'
import BackupRestore from './BackupRestore'

function Setting() {
  const [activeTab, setActiveTab] = useState('General')

  const tabButtonClass = (tab) => `flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${activeTab === tab ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`

  return (
    <div className="p-6">
      <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
        <div className="flex items-center space-x-2"><a className="text-gray-900 font-medium hover:text-orange-600" href="#" data-discover="true">Home</a><i className="ri-arrow-right-s-line"></i></div>
        <div className="flex items-center space-x-2"><span className="text-gray-900 font-medium">Settings</span></div>
      </nav>
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="text-2xl font-bold text-gray-900">Settings</h1><p className="text-gray-600 mt-1">Manage your application preferences and configurations</p></div>
        <div className="flex items-center space-x-3"><button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm  "><i className="ri-refresh-line mr-2"></i>Reset to Defaults</button><button type="button" disabled className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-2 text-sm  opacity-50 cursor-not-allowed"><i className="ri-save-line mr-2"></i>Save Changes</button></div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6 overflow-x-auto">
            <button className={tabButtonClass('General')} onClick={() => setActiveTab('General')}><i className="ri-settings-line"></i><span>General</span></button>
            <button className={tabButtonClass('User Management')} onClick={() => setActiveTab('User Management')}><i className="ri-user-settings-line"></i><span>User Management</span></button>
            <button className={tabButtonClass('Role Management')} onClick={() => setActiveTab('Role Management')}><i className="ri-shield-user-line"></i><span>Role Management</span></button>
            <button className={tabButtonClass('Master Settings')} onClick={() => setActiveTab('Master Settings')}><i className="ri-database-2-line"></i><span>Master Settings</span></button>
            <button className={tabButtonClass('System Settings')} onClick={() => setActiveTab('System Settings')}><i className="ri-computer-line"></i><span>System Settings</span></button>
            <button className={tabButtonClass('Notification Settings')} onClick={() => setActiveTab('Notification Settings')}><i className="ri-notification-3-line"></i><span>Notification Settings</span></button>
            <button className={tabButtonClass('Security Settings')} onClick={() => setActiveTab('Security Settings')}><i className="ri-shield-check-line"></i><span>Security Settings</span></button>
            <button className={tabButtonClass('Appearance')} onClick={() => setActiveTab('Appearance')}><i className="ri-palette-line"></i><span>Appearance</span></button>
            <button className={tabButtonClass('Language & Region')} onClick={() => setActiveTab('Language & Region')}><i className="ri-global-line"></i><span>Language &amp; Region</span></button>
            <button className={tabButtonClass('Integrations')} onClick={() => setActiveTab('Integrations')}><i className="ri-plug-line"></i><span>Integrations</span></button>
            <button className={tabButtonClass('Advanced')} onClick={() => setActiveTab('Advanced')}><i className="ri-tools-line"></i><span>Advanced</span></button>
            <button className={tabButtonClass('Backup & Restore')} onClick={() => setActiveTab('Backup & Restore')}><i className="ri-database-line"></i><span>Backup &amp; Restore</span></button>
          </nav>
        </div>
        <div className="p-6">
          {activeTab === 'General' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between"><h3 className="text-lg font-semibold text-gray-900">General Settings</h3></div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-6">
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-4">Application Preferences</h4>
                    <div className="space-y-4">
                      <div><label className="block text-sm font-medium text-gray-700 mb-2">Default Dashboard View</label><select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8" defaultValue="overview"><option value="overview">Overview Dashboard</option><option value="analytics">Analytics Dashboard</option><option value="transactions">Transactions Dashboard</option><option value="marketplace">Marketplace Dashboard</option></select></div>
                      <div><label className="block text-sm font-medium text-gray-700 mb-2">Items Per Page</label><select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8" defaultValue="25"><option value="10">10 items</option><option value="25">25 items</option><option value="50">50 items</option><option value="100">100 items</option></select></div>
                      <div className="flex items-center justify-between"><div><label className="text-sm font-medium text-gray-700">Auto-save Forms</label><p className="text-xs text-gray-500">Automatically save form data as you type</p></div><label className="relative inline-flex items-center cursor-pointer"><input className="sr-only peer" type="checkbox" defaultChecked /><div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div></label></div>
                      <div className="flex items-center justify-between"><div><label className="text-sm font-medium text-gray-700">Show Tooltips</label><p className="text-xs text-gray-500">Display helpful tooltips throughout the app</p></div><label className="relative inline-flex items-center cursor-pointer"><input className="sr-only peer" type="checkbox" defaultChecked /><div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div></label></div>
                    </div>
                  </div>
                </div>
                <div className="bg-white border border-gray-200 rounded-lg p-4"><h4 className="font-medium text-gray-900 mb-4">Data &amp; Privacy</h4><div className="space-y-4"><div className="flex items-center justify-between"><div><label className="text-sm font-medium text-gray-700">Analytics Tracking</label><p className="text-xs text-gray-500">Help improve the app by sharing usage data</p></div><label className="relative inline-flex items-center cursor-pointer"><input className="sr-only peer" type="checkbox" defaultChecked /><div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div></label></div><div className="flex items-center justify-between"><div><label className="text-sm font-medium text-gray-700">Error Reporting</label><p className="text-xs text-gray-500">Automatically report errors to help us fix issues</p></div><label className="relative inline-flex items-center cursor-pointer"><input className="sr-only peer" type="checkbox" defaultChecked /><div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div></label></div></div></div>
              </div>
              <div className="space-y-6">
                <div className="bg-white border border-gray-200 rounded-lg p-4"><h4 className="font-medium text-gray-900 mb-4">Session Management</h4><div className="space-y-4"><div><label className="block text-sm font-medium text-gray-700 mb-2">Session Timeout</label><select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8" defaultValue="30"><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="60">1 hour</option><option value="120">2 hours</option><option value="480">8 hours</option></select></div><div className="flex items-center justify-between"><div><label className="text-sm font-medium text-gray-700">Remember Login</label><p className="text-xs text-gray-500">Stay logged in for 30 days</p></div><label className="relative inline-flex items-center cursor-pointer"><input className="sr-only peer" type="checkbox" defaultChecked /><div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div></label></div></div></div>
                <div className="bg-white border border-gray-200 rounded-lg p-4"><h4 className="font-medium text-gray-900 mb-4">Performance</h4><div className="space-y-4"><div className="flex items-center justify-between"><div><label className="text-sm font-medium text-gray-700">Enable Animations</label><p className="text-xs text-gray-500">Show smooth transitions and animations</p></div><label className="relative inline-flex items-center cursor-pointer"><input className="sr-only peer" type="checkbox" defaultChecked /><div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div></label></div><div className="flex items-center justify-between"><div><label className="text-sm font-medium text-gray-700">Preload Data</label><p className="text-xs text-gray-500">Load data in advance for faster navigation</p></div><label className="relative inline-flex items-center cursor-pointer"><input className="sr-only peer" type="checkbox" /><div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div></label></div></div></div>
                <div className="bg-white border border-gray-200 rounded-lg p-4"><h4 className="font-medium text-gray-900 mb-4">Quick Actions</h4><div className="space-y-3"><button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm w-full "><i className="ri-refresh-line mr-2"></i>Clear Cache</button><button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm w-full "><i className="ri-download-line mr-2"></i>Export Settings</button><button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm w-full "><i className="ri-upload-line mr-2"></i>Import Settings</button></div></div>
              </div>
            </div>
          )}
          {activeTab === 'User Management' && <UserManagement />}
          {activeTab === 'Role Management' && <RoleManagement />}
          {activeTab === 'Master Settings' && <MasterSettings />}
          {activeTab === 'System Settings' && <SystemSettings />}
          {activeTab === 'Notification Settings' && <NotificationSettings />}
          {activeTab === 'Security Settings' && <SecuritySettings />}
          {activeTab === 'Appearance' && <AppearanceSettings />}
          {activeTab === 'Language & Region' && <LanguageRegionSettings />}
          {activeTab === 'Integrations' && <IntegrationsSettings />}
          {activeTab === 'Advanced' && <AdvancedSettings />}
          {activeTab === 'Backup & Restore' && <BackupRestore />}
        </div>
      </div>
      <footer className="bg-white border-t border-gray-200 px-6 py-4 mt-8 rounded-lg"><div className="flex items-center justify-between"><div className="text-sm text-gray-600">Settings Version: <span className="font-mono">v2.1.0</span> • Last Updated: <span className="font-mono">2025-01-07 14:30</span></div><div className="flex items-center space-x-4"><button className="text-sm text-gray-600 hover:text-gray-700 font-medium whitespace-nowrap">Reset All Settings</button><span className="text-gray-300">|</span><button className="text-sm text-orange-600 hover:text-orange-700 font-medium whitespace-nowrap" disabled>Apply Changes</button></div></div></footer>
    </div>
  )
}

export default Setting
