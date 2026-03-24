import React, { useState } from 'react';

const integrationData = [
  {
    id: 'meta',
    name: 'Meta Lead Ads',
    desc: 'Sync Facebook + Instagram lead form submissions into Travnet.',
    status: 'connected',
    lastSync: '5 mins ago',
    color: 'bg-blue-100 text-blue-600',
    icon: 'ri-meta-line'
  },
  {
    id: 'google-ads',
    name: 'Google Ads Lead Forms',
    desc: 'Capture Google Ads lead form responses in real time.',
    status: 'not_connected',
    lastSync: 'Never synced',
    color: 'bg-red-100 text-red-600',
    icon: 'ri-google-line'
  },
  {
    id: 'google-sheets',
    name: 'Google Sheets Lead Import',
    desc: 'Schedule pulls from a Google Sheet into CRM.',
    status: 'not_connected',
    lastSync: 'Never synced',
    color: 'bg-green-100 text-green-700',
    icon: 'ri-file-excel-2-line'
  }
];

const manageTabs = ['Overview', 'Setup', 'Forms', 'Field Mapping', 'Sync Rules', 'Logs'];
const googleAdsTabs = ['Overview', 'Setup', 'Accounts', 'Forms', 'Field Mapping', 'Sync Rules', 'Logs'];
const googleSheetsTabs = ['Overview', 'Setup', 'Sheet Source', 'Column Mapping', 'Import Rules', 'Logs'];

const IntegrationsSettings: React.FC = () => {
  const [activeManage, setActiveManage] = useState(integrationData[0].id);
  const [activeTab, setActiveTab] = useState(manageTabs[0]);
  const [isManageOpen, setIsManageOpen] = useState(false);
  const [setupMode, setSetupMode] = useState<'oauth' | 'manual'>('oauth');
  const [selectedPage, setSelectedPage] = useState('page-1');
  const [enabledForms, setEnabledForms] = useState<string[]>(['form-1', 'form-2']);
  const [defaultGoogleAccount, setDefaultGoogleAccount] = useState('123-456-7890');
  const [selectedGoogleAccounts, setSelectedGoogleAccounts] = useState<string[]>(['123-456-7890']);
  const [enabledGoogleForms, setEnabledGoogleForms] = useState<string[]>(['asset-991', 'asset-992']);

  const activeIntegration = integrationData.find((item) => item.id === activeManage) ?? integrationData[0];
  const isConnected = activeIntegration.status === 'connected';
  const isGoogleAds = activeManage === 'google-ads';
  const isGoogleSheets = activeManage === 'google-sheets';
  const currentTabs = isGoogleAds ? googleAdsTabs : isGoogleSheets ? googleSheetsTabs : manageTabs;
  const pages = [
    { id: 'page-1', name: 'Travnet Holidays', status: 'Active' },
    { id: 'page-2', name: 'Travnet Dubai', status: 'Active' },
    { id: 'page-3', name: 'Travnet Corporate', status: 'Inactive' }
  ];
  const formsByPage: Record<string, Array<{ id: string; name: string; status: string; created: string; leads: string; lastLead: string }>> = {
    'page-1': [
      { id: 'form-1', name: 'Dubai Summer Leads', status: 'Active', created: '2025-01-12', leads: '124', lastLead: '2 hrs ago' },
      { id: 'form-2', name: 'Maldives Honeymoon', status: 'Active', created: '2024-11-22', leads: '88', lastLead: '1 day ago' },
      { id: 'form-3', name: 'Corporate Enquiries', status: 'Paused', created: '2024-09-14', leads: '42', lastLead: '5 days ago' }
    ],
    'page-2': [
      { id: 'form-4', name: 'Dubai Weekend', status: 'Active', created: '2025-02-01', leads: '36', lastLead: '4 hrs ago' }
    ],
    'page-3': [
      { id: 'form-5', name: 'MICE Leads', status: 'Inactive', created: '2024-08-10', leads: '12', lastLead: '30 days ago' }
    ]
  };
  const metaFields = ['Full Name', 'Email', 'Phone', 'Custom Question: Destination', 'Custom Question: Budget', 'Custom Question: Travel Dates'];
  const travnetFields = ['Name', 'Email', 'Phone', 'Destination', 'Dates', 'Pax', 'Budget', 'Requirement'];
  const googleAccounts = [
    { id: '123-456-7890', name: 'Travnet India', status: 'Enabled', currency: 'INR', timezone: 'Asia/Kolkata' },
    { id: '222-333-4444', name: 'Travnet UAE', status: 'Enabled', currency: 'AED', timezone: 'Asia/Dubai' },
    { id: '555-666-7777', name: 'Travnet Test', status: 'Paused', currency: 'USD', timezone: 'UTC' }
  ];
  const googleForms = [
    { id: 'asset-991', name: 'Dubai Leads', campaign: 'Dubai Summer Sale', status: 'Enabled', lastLead: '40 mins ago' },
    { id: 'asset-992', name: 'Europe Honeymoon', campaign: 'Honeymoon 2026', status: 'Enabled', lastLead: '3 hrs ago' },
    { id: 'asset-993', name: 'Corporate Leads', campaign: 'B2B Corporate', status: 'Paused', lastLead: '2 days ago' }
  ];
  const googleLeadFields = ['Full Name', 'Email', 'Phone Number', 'Company Name', 'Country', 'Preferred Destination', 'Travel Month', 'Budget Range'];
  const googleMetadataFields = ['Campaign Name', 'Campaign ID', 'Ad Group', 'Ad ID', 'Keyword', 'GCLID', 'UTM Source', 'UTM Campaign'];
  const sheetColumns = ['Full Name', 'Email', 'Phone', 'Destination', 'Travel Date', 'Pax', 'Budget', 'Requirement', 'Notes', 'Source'];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Integrations</h3>
          <p className="text-sm text-gray-600">Connect ad platforms and lead sources to automatically capture leads in Travnet CRM.</p>
        </div>
        <button
          type="button"
          className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-2 text-sm"
        >
          <i className="ri-add-line mr-2"></i>Add Integration
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-9 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {integrationData.map((integration) => (
              <div key={integration.id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex flex-col gap-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${integration.color}`}>
                      <i className={integration.icon}></i>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900">{integration.name}</h4>
                      <p className="text-xs text-gray-500">{integration.desc}</p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full inline-flex items-center px-2 py-1 text-xs font-semibold ${
                      integration.status === 'connected' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {integration.status === 'connected' ? 'Connected' : 'Not Connected'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Last sync: {integration.lastSync}</span>
                  {integration.status === 'connected' ? (
                    <span className="inline-flex items-center gap-1 text-green-600">
                      <i className="ri-checkbox-circle-line"></i>Healthy
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-gray-400">
                      <i className="ri-time-line"></i>Inactive
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {integration.status === 'connected' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveManage(integration.id);
                          setActiveTab(manageTabs[0]);
                          setIsManageOpen(true);
                        }}
                        className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-2 text-xs"
                      >
                        Manage
                      </button>
                      <button
                        type="button"
                        className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-xs"
                      >
                        Test Connection
                      </button>
                      <button
                        type="button"
                        className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-xs"
                      >
                        Sync Now
                      </button>
                      <button
                        type="button"
                        className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50"
                        aria-label="More actions"
                      >
                        <i className="ri-more-2-fill"></i>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveManage(integration.id);
                        setActiveTab('Setup');
                        setIsManageOpen(true);
                      }}
                      className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-2 text-xs"
                    >
                      Connect
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {isManageOpen && (
          <>
          <div
            className="fixed inset-0 bg-black/30 z-40"
            onClick={() => setIsManageOpen(false)}
          />
          <div className="fixed top-0 right-0 h-screen w-full md:w-[40vw] md:min-w-[520px] md:max-w-[920px] bg-white border-l border-gray-200 shadow-2xl z-50 overflow-y-auto p-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-sm font-semibold text-gray-900">Manage: {activeIntegration.name}</h4>
                <p className="text-xs text-gray-500">Configure setup, forms, mapping, and sync rules for Meta lead ads.</p>
              </div>
              <div className="flex items-center gap-2">
                <button className="text-xs text-gray-500 hover:text-gray-700">View full logs</button>
                <button
                  type="button"
                  className="text-xs text-gray-500 hover:text-gray-700"
                  onClick={() => setIsManageOpen(false)}
                >
                  Close
                </button>
              </div>
            </div>
            <div className="border-b border-gray-200 mb-4">
              <div className="flex flex-wrap gap-4 text-xs font-semibold">
                {currentTabs.map((tab) => (
                  <button
                    key={tab}
                    className={`pb-2 ${
                      activeTab === tab ? 'text-orange-600 border-b-2 border-orange-500' : 'text-gray-500'
                    }`}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {isGoogleAds && activeTab === 'Overview' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="text-sm font-semibold text-gray-900">Google Ads Connection</h5>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${isConnected ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {isConnected ? 'Connected' : 'Disconnected'}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 space-y-2">
                    <div className="flex items-center justify-between">
                      <span>Connected Account</span>
                      <span className="text-gray-900 font-semibold">{isConnected ? 'Travnet India' : '-'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Accounts Linked</span>
                      <span className="text-gray-900 font-semibold">{selectedGoogleAccounts.length}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Forms Enabled</span>
                      <span className="text-gray-900 font-semibold">{enabledGoogleForms.length}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button className="text-xs font-semibold px-3 py-2 rounded-lg bg-orange-600 text-white hover:bg-orange-700">Sync Now</button>
                    <button className="text-xs font-semibold px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">Test Connection</button>
                  </div>
                </div>
                <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <h5 className="text-sm font-semibold text-gray-900">Today</h5>
                  <div className="grid grid-cols-2 gap-3 text-xs text-gray-500">
                    <div className="border border-gray-100 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Last Sync</p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">15 mins ago</p>
                    </div>
                    <div className="border border-gray-100 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Leads Imported</p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">31</p>
                    </div>
                    <div className="border border-gray-100 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Failures</p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">2</p>
                    </div>
                    <div className="border border-gray-100 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Webhook Status</p>
                      <p className="text-sm font-semibold text-green-600 mt-1">Polling Active</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {isGoogleAds && activeTab === 'Setup' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-semibold text-gray-600">Connection Mode</span>
                  <div className="inline-flex rounded-lg border border-gray-200 overflow-hidden">
                    <button
                      className={`px-3 py-2 text-xs font-semibold ${
                        setupMode === 'oauth' ? 'bg-orange-600 text-white' : 'bg-white text-gray-600'
                      }`}
                      onClick={() => setSetupMode('oauth')}
                      type="button"
                    >
                      Connect via OAuth (recommended)
                    </button>
                    <button
                      className={`px-3 py-2 text-xs font-semibold ${
                        setupMode === 'manual' ? 'bg-orange-600 text-white' : 'bg-white text-gray-600'
                      }`}
                      onClick={() => setSetupMode('manual')}
                      type="button"
                    >
                      Manual Credentials (advanced)
                    </button>
                  </div>
                </div>
                {setupMode === 'oauth' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                      <h5 className="text-sm font-semibold text-gray-900">OAuth Connection</h5>
                      <p className="text-xs text-gray-500">Use Google OAuth for Ads account access with least friction and safer token lifecycle.</p>
                      <button className="text-xs font-semibold px-3 py-2 rounded-lg bg-orange-600 text-white hover:bg-orange-700">Connect Google</button>
                    </div>
                    <div className="border border-gray-200 rounded-lg p-4 space-y-2">
                      <h5 className="text-sm font-semibold text-gray-900">Required Access</h5>
                      <p className="text-xs text-gray-600">Google Ads API access through developer token and OAuth credentials.</p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      {[
                        { label: 'Google Ads Developer Token (required)', placeholder: 'Enter Developer Token' },
                        { label: 'OAuth Client ID', placeholder: 'Enter Client ID' },
                        { label: 'OAuth Client Secret', placeholder: '••••••••', type: 'password' },
                        { label: 'OAuth Refresh Token', placeholder: '••••••••', type: 'password' }
                      ].map((field) => (
                        <div key={field.label}>
                          <label className="text-xs font-semibold text-gray-600">{field.label}</label>
                          <input
                            type={field.type ?? 'text'}
                            placeholder={field.placeholder}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                          />
                        </div>
                      ))}
                    </div>
                    <div className="space-y-3">
                      {[
                        { label: 'Login Customer ID (Manager MCC)', placeholder: 'Optional' },
                        { label: 'Customer ID', placeholder: 'Enter Ads Customer ID' }
                      ].map((field) => (
                        <div key={field.label}>
                          <label className="text-xs font-semibold text-gray-600">{field.label}</label>
                          <input
                            placeholder={field.placeholder}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                          />
                        </div>
                      ))}
                      <button className="text-xs font-semibold px-3 py-2 rounded-lg bg-orange-600 text-white hover:bg-orange-700">
                        Save &amp; Validate
                      </button>
                    </div>
                    <div className="md:col-span-2 border border-gray-200 rounded-lg p-3">
                      <h5 className="text-xs font-semibold text-gray-600 mb-2">Validation Checklist</h5>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs text-gray-600">
                        {['Token present', 'OAuth works', 'Customer ID accessible'].map((item) => (
                          <div key={item} className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-green-500"></span>
                            {item}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {isGoogleAds && activeTab === 'Accounts' && (
              <div className="space-y-4">
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="min-w-full text-xs">
                    <thead className="bg-gray-50 text-gray-500 uppercase">
                      <tr>
                        <th className="px-3 py-2 text-left font-semibold">Default</th>
                        <th className="px-3 py-2 text-left font-semibold">Select</th>
                        <th className="px-3 py-2 text-left font-semibold">Customer ID</th>
                        <th className="px-3 py-2 text-left font-semibold">Account Name</th>
                        <th className="px-3 py-2 text-left font-semibold">Status</th>
                        <th className="px-3 py-2 text-left font-semibold">Currency</th>
                        <th className="px-3 py-2 text-left font-semibold">Timezone</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {googleAccounts.map((account) => (
                        <tr key={account.id}>
                          <td className="px-3 py-2">
                            <input
                              type="radio"
                              name="default-google-account"
                              checked={defaultGoogleAccount === account.id}
                              onChange={() => setDefaultGoogleAccount(account.id)}
                              className="h-4 w-4 text-orange-600 border-gray-300"
                            />
                          </td>
                          <td className="px-3 py-2">
                            <input
                              type="checkbox"
                              checked={selectedGoogleAccounts.includes(account.id)}
                              onChange={() =>
                                setSelectedGoogleAccounts((prev) =>
                                  prev.includes(account.id) ? prev.filter((item) => item !== account.id) : [...prev, account.id]
                                )
                              }
                              className="h-4 w-4 text-orange-600 border-gray-300 rounded"
                            />
                          </td>
                          <td className="px-3 py-2 text-gray-600">{account.id}</td>
                          <td className="px-3 py-2 text-gray-600">{account.name}</td>
                          <td className="px-3 py-2 text-gray-600">{account.status}</td>
                          <td className="px-3 py-2 text-gray-600">{account.currency}</td>
                          <td className="px-3 py-2 text-gray-600">{account.timezone}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {isGoogleAds && activeTab === 'Forms' && (
              <div className="space-y-4">
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="min-w-full text-xs">
                    <thead className="bg-gray-50 text-gray-500 uppercase">
                      <tr>
                        <th className="px-3 py-2 text-left font-semibold">Enable</th>
                        <th className="px-3 py-2 text-left font-semibold">Form Name</th>
                        <th className="px-3 py-2 text-left font-semibold">Asset ID</th>
                        <th className="px-3 py-2 text-left font-semibold">Campaign</th>
                        <th className="px-3 py-2 text-left font-semibold">Status</th>
                        <th className="px-3 py-2 text-left font-semibold">Last Lead</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {googleForms.map((form) => (
                        <tr key={form.id}>
                          <td className="px-3 py-2">
                            <input
                              type="checkbox"
                              checked={enabledGoogleForms.includes(form.id)}
                              onChange={() =>
                                setEnabledGoogleForms((prev) =>
                                  prev.includes(form.id) ? prev.filter((item) => item !== form.id) : [...prev, form.id]
                                )
                              }
                              className="h-4 w-4 text-orange-600 border-gray-300 rounded"
                            />
                          </td>
                          <td className="px-3 py-2 text-gray-600">{form.name}</td>
                          <td className="px-3 py-2 text-gray-600">{form.id}</td>
                          <td className="px-3 py-2 text-gray-600">{form.campaign}</td>
                          <td className="px-3 py-2 text-gray-600">{form.status}</td>
                          <td className="px-3 py-2 text-gray-600">{form.lastLead}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {isGoogleAds && activeTab === 'Field Mapping' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <h5 className="text-sm font-semibold text-gray-900 mb-3">Lead Fields</h5>
                  <div className="space-y-2">
                    {googleLeadFields.map((field) => (
                      <div key={field} className="text-xs text-gray-600 px-3 py-2 border border-gray-100 rounded-lg">
                        {field}
                      </div>
                    ))}
                  </div>
                  <h5 className="text-sm font-semibold text-gray-900 mt-4 mb-3">Campaign Metadata</h5>
                  <div className="space-y-2">
                    {googleMetadataFields.map((field) => (
                      <div key={field} className="text-xs text-gray-600 px-3 py-2 border border-gray-100 rounded-lg">
                        {field}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <h5 className="text-sm font-semibold text-gray-900 mb-3">Travnet Mapping</h5>
                  <div className="space-y-2">
                    {[...googleLeadFields, ...googleMetadataFields].map((field) => (
                      <div key={field} className="flex items-center justify-between gap-2">
                        <span className="text-xs text-gray-500 w-1/2">{field}</span>
                        <select className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-orange-500 focus:border-orange-500">
                          {travnetFields.map((option) => (
                            <option key={option}>{option}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {isGoogleAds && activeTab === 'Sync Rules' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-600">Sync Frequency (polling)</label>
                    <select className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500">
                      <option>Every 5 minutes</option>
                      <option>Every 15 minutes</option>
                      <option>Every 30 minutes</option>
                      <option>Hourly</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">Deduplicate by email/phone</span>
                    <input type="checkbox" defaultChecked className="h-4 w-4 text-orange-600 border-gray-300 rounded" />
                  </div>
                </div>
                <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-600">Auto-assign Owner</label>
                    <select className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500">
                      <option>Round-robin</option>
                      <option>Fixed Owner</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">Create lead as Enquiry</span>
                    <input type="checkbox" defaultChecked className="h-4 w-4 text-orange-600 border-gray-300 rounded" />
                  </div>
                </div>
              </div>
            )}

            {isGoogleAds && activeTab === 'Logs' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h5 className="text-sm font-semibold text-gray-900">Sync Logs</h5>
                  <button className="text-xs font-semibold px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">
                    Download Logs
                  </button>
                </div>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="min-w-full text-xs">
                    <thead className="bg-gray-50 text-gray-500 uppercase">
                      <tr>
                        <th className="px-3 py-2 text-left font-semibold">Timestamp</th>
                        <th className="px-3 py-2 text-left font-semibold">Form</th>
                        <th className="px-3 py-2 text-left font-semibold">Result</th>
                        <th className="px-3 py-2 text-left font-semibold">Imported</th>
                        <th className="px-3 py-2 text-left font-semibold">Errors</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {[
                        { time: '2025-02-10 12:42', form: 'Dubai Leads', result: 'Success', imported: '9', errors: '-' },
                        { time: '2025-02-10 11:15', form: 'Europe Honeymoon', result: 'Success', imported: '5', errors: '-' },
                        { time: '2025-02-10 09:50', form: 'Corporate Leads', result: 'Failed', imported: '0', errors: 'OAuth refresh required' }
                      ].map((row) => (
                        <tr key={row.time}>
                          <td className="px-3 py-2 text-gray-600">{row.time}</td>
                          <td className="px-3 py-2 text-gray-600">{row.form}</td>
                          <td className="px-3 py-2 text-gray-600">{row.result}</td>
                          <td className="px-3 py-2 text-gray-600">{row.imported}</td>
                          <td className="px-3 py-2 text-gray-500">{row.errors}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {isGoogleSheets && activeTab === 'Overview' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="text-sm font-semibold text-gray-900">Google Sheets Connection</h5>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${isConnected ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {isConnected ? 'Connected' : 'Disconnected'}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 space-y-2">
                    <div className="flex items-center justify-between">
                      <span>Spreadsheet Linked</span>
                      <span className="text-gray-900 font-semibold">{isConnected ? '1' : '0'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Worksheet</span>
                      <span className="text-gray-900 font-semibold">{isConnected ? 'Leads_Import' : '-'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Last Import</span>
                      <span className="text-gray-900 font-semibold">{isConnected ? '20 mins ago' : '-'}</span>
                    </div>
                  </div>
                </div>
                <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <h5 className="text-sm font-semibold text-gray-900">Today</h5>
                  <div className="grid grid-cols-2 gap-3 text-xs text-gray-500">
                    <div className="border border-gray-100 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Rows Scanned</p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">182</p>
                    </div>
                    <div className="border border-gray-100 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Leads Created</p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">26</p>
                    </div>
                    <div className="border border-gray-100 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Errors</p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">3</p>
                    </div>
                    <div className="border border-gray-100 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Import Status</p>
                      <p className="text-sm font-semibold text-green-600 mt-1">Healthy</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {isGoogleSheets && activeTab === 'Setup' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <h5 className="text-sm font-semibold text-gray-900">OAuth Connection</h5>
                  <p className="text-xs text-gray-500">Use OAuth 2.0 to grant Travnet scoped read access to spreadsheet data.</p>
                  <button className="text-xs font-semibold px-3 py-2 rounded-lg bg-orange-600 text-white hover:bg-orange-700">
                    Connect via OAuth
                  </button>
                </div>
                <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <h5 className="text-sm font-semibold text-gray-900">Advanced</h5>
                  <p className="text-xs text-gray-500">Optional service account flow for server-to-server integrations.</p>
                  <label className="text-xs font-semibold text-gray-600">Service Account JSON Upload (optional)</label>
                  <input type="file" className="w-full text-xs text-gray-600" />
                </div>
              </div>
            )}

            {isGoogleSheets && activeTab === 'Sheet Source' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-600">Spreadsheet URL or Spreadsheet ID</label>
                    <input
                      placeholder="https://docs.google.com/spreadsheets/d/..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-600">Worksheet/Tab Name</label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500">
                      <option>Leads_Import</option>
                      <option>Sheet1</option>
                      <option>Campaign_Leads</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-600">Header Row Number</label>
                    <input
                      defaultValue="1"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-600">Data Range (optional)</label>
                    <input
                      placeholder="A1:K1000"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    />
                  </div>
                  <button className="text-xs font-semibold px-3 py-2 rounded-lg bg-orange-600 text-white hover:bg-orange-700">
                    Fetch Columns
                  </button>
                </div>
              </div>
            )}

            {isGoogleSheets && activeTab === 'Column Mapping' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <h5 className="text-sm font-semibold text-gray-900 mb-3">Sheet Columns</h5>
                  <div className="space-y-2">
                    {sheetColumns.map((field) => (
                      <div key={field} className="text-xs text-gray-600 px-3 py-2 border border-gray-100 rounded-lg">
                        {field}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <h5 className="text-sm font-semibold text-gray-900 mb-3">Travnet Enquiry Fields</h5>
                  <div className="space-y-2">
                    {sheetColumns.map((field) => (
                      <div key={field} className="flex items-center justify-between gap-2">
                        <span className="text-xs text-gray-500 w-1/2">{field}</span>
                        <select className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-orange-500 focus:border-orange-500">
                          <option>Select field</option>
                          {travnetFields.map((option) => (
                            <option key={option}>{option}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] text-gray-500 mt-3">Required mapping: Name OR Email/Phone.</p>
                </div>
              </div>
            )}

            {isGoogleSheets && activeTab === 'Import Rules' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-600">Import Mode</label>
                    <select className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500">
                      <option>Append new rows only</option>
                      <option>Re-import all</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">Deduplicate by email/phone</span>
                    <input type="checkbox" defaultChecked className="h-4 w-4 text-orange-600 border-gray-300 rounded" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-600">Row Processed Marker Column</label>
                    <input
                      defaultValue="Imported=Yes"
                      className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    />
                  </div>
                </div>
                <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-600">Polling Frequency</label>
                    <select className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500">
                      <option>Every 5 minutes</option>
                      <option>Every 15 minutes</option>
                      <option>Every 60 minutes</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {isGoogleSheets && activeTab === 'Logs' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h5 className="text-sm font-semibold text-gray-900">Import Run History</h5>
                  <button className="text-xs font-semibold px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">
                    Download Logs
                  </button>
                </div>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="min-w-full text-xs">
                    <thead className="bg-gray-50 text-gray-500 uppercase">
                      <tr>
                        <th className="px-3 py-2 text-left font-semibold">Timestamp</th>
                        <th className="px-3 py-2 text-left font-semibold">Rows Scanned</th>
                        <th className="px-3 py-2 text-left font-semibold">Leads Created</th>
                        <th className="px-3 py-2 text-left font-semibold">Result</th>
                        <th className="px-3 py-2 text-left font-semibold">Errors</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {[
                        { time: '2025-02-10 11:30', scanned: '85', created: '14', result: 'Success', errors: '-' },
                        { time: '2025-02-10 10:15', scanned: '70', created: '9', result: 'Success', errors: '-' },
                        { time: '2025-02-10 09:00', scanned: '27', created: '3', result: 'Partial', errors: '2 invalid phone' }
                      ].map((row) => (
                        <tr key={row.time}>
                          <td className="px-3 py-2 text-gray-600">{row.time}</td>
                          <td className="px-3 py-2 text-gray-600">{row.scanned}</td>
                          <td className="px-3 py-2 text-gray-600">{row.created}</td>
                          <td className="px-3 py-2 text-gray-600">{row.result}</td>
                          <td className="px-3 py-2 text-gray-500">{row.errors}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {!isGoogleAds && !isGoogleSheets && activeTab === 'Overview' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="text-sm font-semibold text-gray-900">Connection Status</h5>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        isConnected ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {isConnected ? 'Connected' : 'Disconnected'}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 space-y-2">
                    <div className="flex items-center justify-between">
                      <span>Connected Business</span>
                      <span className="text-gray-900 font-semibold">{isConnected ? 'Travnet Media LLC' : '-'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Connected Pages</span>
                      <span className="text-gray-900 font-semibold">{isConnected ? '3' : '0'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Connected Forms</span>
                      <span className="text-gray-900 font-semibold">{isConnected ? '7' : '0'}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button className="text-xs font-semibold px-3 py-2 rounded-lg bg-orange-600 text-white hover:bg-orange-700">Sync Now</button>
                    <button className="text-xs font-semibold px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">Test Connection</button>
                  </div>
                </div>
                <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <h5 className="text-sm font-semibold text-gray-900">Today</h5>
                  <div className="grid grid-cols-2 gap-3 text-xs text-gray-500">
                    <div className="border border-gray-100 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Last Sync</p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">10 mins ago</p>
                    </div>
                    <div className="border border-gray-100 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Leads Imported</p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">46</p>
                    </div>
                    <div className="border border-gray-100 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Failures</p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">1</p>
                    </div>
                    <div className="border border-gray-100 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Webhook Status</p>
                      <p className="text-sm font-semibold text-green-600 mt-1">Active</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {!isGoogleAds && !isGoogleSheets && activeTab === 'Setup' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-semibold text-gray-600">Connection Mode</span>
                  <div className="inline-flex rounded-lg border border-gray-200 overflow-hidden">
                    <button
                      className={`px-3 py-2 text-xs font-semibold ${
                        setupMode === 'oauth' ? 'bg-orange-600 text-white' : 'bg-white text-gray-600'
                      }`}
                      onClick={() => setSetupMode('oauth')}
                    >
                      Connect via OAuth (recommended)
                    </button>
                    <button
                      className={`px-3 py-2 text-xs font-semibold ${
                        setupMode === 'manual' ? 'bg-orange-600 text-white' : 'bg-white text-gray-600'
                      }`}
                      onClick={() => setSetupMode('manual')}
                    >
                      Manual Credentials
                    </button>
                  </div>
                </div>
                {setupMode === 'oauth' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                      <h5 className="text-sm font-semibold text-gray-900">OAuth Connection</h5>
                      <p className="text-xs text-gray-500">
                        We will request Page access + lead retrieval permissions required to read Lead Ads leads.
                      </p>
                      <button className="text-xs font-semibold px-3 py-2 rounded-lg bg-orange-600 text-white hover:bg-orange-700">
                        Connect Meta
                      </button>
                    </div>
                    <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                      <h5 className="text-sm font-semibold text-gray-900">Steps</h5>
                      <ol className="text-xs text-gray-600 space-y-2 list-decimal pl-4">
                        <li>Authorize access to Business Manager.</li>
                        <li>Select Pages and Lead Forms.</li>
                        <li>Confirm permissions and finish setup.</li>
                      </ol>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      {[
                        { label: 'Meta App ID', placeholder: 'Enter App ID' },
                        { label: 'Meta App Secret', placeholder: '••••••••', type: 'password' },
                        { label: 'Business Manager ID', placeholder: 'Enter Business Manager ID' },
                        { label: 'System User Access Token', placeholder: '••••••••', type: 'password' }
                      ].map((field) => (
                        <div key={field.label}>
                          <label className="text-xs font-semibold text-gray-600">{field.label}</label>
                          <input
                            type={field.type ?? 'text'}
                            placeholder={field.placeholder}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                          />
                        </div>
                      ))}
                    </div>
                    <div className="space-y-3">
                      {[
                        { label: 'Default Ad Account ID (optional)', placeholder: 'Enter Ad Account ID' },
                        { label: 'Webhook Verify Token', placeholder: 'Auto-generated', disabled: true },
                        { label: 'Callback URL', placeholder: 'https://travnet.io/webhooks/meta', disabled: true }
                      ].map((field) => (
                        <div key={field.label}>
                          <label className="text-xs font-semibold text-gray-600">{field.label}</label>
                          <input
                            disabled={field.disabled}
                            placeholder={field.placeholder}
                            className={`w-full px-3 py-2 border rounded-lg text-sm ${
                              field.disabled ? 'bg-gray-50 text-gray-500 border-gray-200' : 'border-gray-300 focus:ring-2 focus:ring-orange-500 focus:border-orange-500'
                            }`}
                          />
                        </div>
                      ))}
                      <button className="text-xs font-semibold px-3 py-2 rounded-lg bg-orange-600 text-white hover:bg-orange-700">
                        Save &amp; Validate
                      </button>
                    </div>
                    <div className="md:col-span-2 border border-gray-200 rounded-lg p-3">
                      <h5 className="text-xs font-semibold text-gray-600 mb-2">Validation Checklist</h5>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs text-gray-600">
                        {['Token valid', 'Permissions include leads retrieval', 'At least 1 Page accessible'].map((item) => (
                          <div key={item} className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-green-500"></span>
                            {item}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {!isGoogleAds && !isGoogleSheets && activeTab === 'Forms' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h5 className="text-sm font-semibold text-gray-900">Pages</h5>
                  <button className="text-xs font-semibold px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">
                    Fetch Pages
                  </button>
                </div>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="min-w-full text-xs">
                    <thead className="bg-gray-50 text-gray-500 uppercase">
                      <tr>
                        <th className="px-3 py-2 text-left font-semibold">Page Name</th>
                        <th className="px-3 py-2 text-left font-semibold">Page ID</th>
                        <th className="px-3 py-2 text-left font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {pages.map((page) => (
                        <tr
                          key={page.id}
                          className={`cursor-pointer ${selectedPage === page.id ? 'bg-orange-50/40' : ''}`}
                          onClick={() => setSelectedPage(page.id)}
                        >
                          <td className="px-3 py-2 text-gray-700">{page.name}</td>
                          <td className="px-3 py-2 text-gray-500">{page.id}</td>
                          <td className="px-3 py-2">
                            <span className={`px-2 py-1 rounded-full text-[10px] font-semibold ${page.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                              {page.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-between">
                  <h5 className="text-sm font-semibold text-gray-900">Lead Forms</h5>
                  <button className="text-xs font-semibold px-3 py-2 rounded-lg bg-orange-600 text-white hover:bg-orange-700">
                    Enable Sync
                  </button>
                </div>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="min-w-full text-xs">
                    <thead className="bg-gray-50 text-gray-500 uppercase">
                      <tr>
                        <th className="px-3 py-2 text-left font-semibold">Form</th>
                        <th className="px-3 py-2 text-left font-semibold">Status</th>
                        <th className="px-3 py-2 text-left font-semibold">Created</th>
                        <th className="px-3 py-2 text-left font-semibold">Leads</th>
                        <th className="px-3 py-2 text-left font-semibold">Last Lead</th>
                        <th className="px-3 py-2 text-left font-semibold">Enable</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {(formsByPage[selectedPage] ?? []).map((form) => (
                        <tr key={form.id}>
                          <td className="px-3 py-2 text-gray-700">{form.name}</td>
                          <td className="px-3 py-2">
                            <span className={`px-2 py-1 rounded-full text-[10px] font-semibold ${form.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                              {form.status}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-gray-500">{form.created}</td>
                          <td className="px-3 py-2 text-gray-500">{form.leads}</td>
                          <td className="px-3 py-2 text-gray-500">{form.lastLead}</td>
                          <td className="px-3 py-2">
                            <input
                              type="checkbox"
                              checked={enabledForms.includes(form.id)}
                              onChange={() =>
                                setEnabledForms((prev) =>
                                  prev.includes(form.id) ? prev.filter((item) => item !== form.id) : [...prev, form.id]
                                )
                              }
                              className="h-4 w-4 text-orange-600 border-gray-300 rounded"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {!isGoogleAds && !isGoogleSheets && activeTab === 'Field Mapping' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <h5 className="text-sm font-semibold text-gray-900 mb-3">Meta Fields</h5>
                  <div className="space-y-2">
                    {metaFields.map((field) => (
                      <div key={field} className="text-xs text-gray-600 px-3 py-2 border border-gray-100 rounded-lg">
                        {field}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <h5 className="text-sm font-semibold text-gray-900 mb-3">Travnet Enquiry Fields</h5>
                  <div className="space-y-2">
                    {metaFields.map((field) => (
                      <div key={field} className="flex items-center justify-between gap-2">
                        <span className="text-xs text-gray-500 w-1/2">{field}</span>
                        <select className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-orange-500 focus:border-orange-500">
                          {travnetFields.map((option) => (
                            <option key={option}>{option}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 border-t border-gray-200 pt-4">
                    <h5 className="text-xs font-semibold text-gray-600 mb-2">Default Values</h5>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[
                        { label: 'Lead Source', value: 'Meta Lead Ads' },
                        { label: 'Priority', value: 'Warm' },
                        { label: 'Status', value: 'New' }
                      ].map((item) => (
                        <div key={item.label}>
                          <label className="text-[11px] text-gray-500">{item.label}</label>
                          <input
                            value={item.value}
                            className="w-full px-2 py-2 border border-gray-200 rounded-lg text-xs bg-gray-50 text-gray-700"
                            readOnly
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {!isGoogleAds && !isGoogleSheets && activeTab === 'Sync Rules' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">Create lead as Enquiry</span>
                    <input type="checkbox" defaultChecked className="h-4 w-4 text-orange-600 border-gray-300 rounded" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">Deduplicate by email/phone</span>
                    <input type="checkbox" defaultChecked className="h-4 w-4 text-orange-600 border-gray-300 rounded" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-600">Auto-assign Owner</label>
                    <select className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500">
                      <option>Round-robin</option>
                      <option>Fixed Owner</option>
                    </select>
                  </div>
                </div>
                <div className="border border-gray-200 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">Sync mode</span>
                    <span className="text-xs font-semibold text-gray-900">Webhook + Polling</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">Webhook (instant)</span>
                    <input type="checkbox" defaultChecked className="h-4 w-4 text-orange-600 border-gray-300 rounded" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-600">Polling Frequency</label>
                    <select className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500">
                      <option>Every 5 minutes</option>
                      <option>Every 15 minutes</option>
                      <option>Every 30 minutes</option>
                      <option>Hourly</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {!isGoogleAds && !isGoogleSheets && activeTab === 'Logs' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h5 className="text-sm font-semibold text-gray-900">Sync Logs</h5>
                  <button className="text-xs font-semibold px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">
                    Download Logs
                  </button>
                </div>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="min-w-full text-xs">
                    <thead className="bg-gray-50 text-gray-500 uppercase">
                      <tr>
                        <th className="px-3 py-2 text-left font-semibold">Timestamp</th>
                        <th className="px-3 py-2 text-left font-semibold">Form</th>
                        <th className="px-3 py-2 text-left font-semibold">Result</th>
                        <th className="px-3 py-2 text-left font-semibold">Imported</th>
                        <th className="px-3 py-2 text-left font-semibold">Errors</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {[
                        { time: '2025-02-10 10:12', form: 'Dubai Summer Leads', result: 'Success', imported: '12', errors: '-' },
                        { time: '2025-02-10 09:30', form: 'Maldives Honeymoon', result: 'Success', imported: '8', errors: '-' },
                        { time: '2025-02-09 18:02', form: 'Corporate Enquiries', result: 'Partial', imported: '5', errors: '2 duplicates' }
                      ].map((row) => (
                        <tr key={row.time}>
                          <td className="px-3 py-2 text-gray-600">{row.time}</td>
                          <td className="px-3 py-2 text-gray-600">{row.form}</td>
                          <td className="px-3 py-2 text-gray-600">{row.result}</td>
                          <td className="px-3 py-2 text-gray-600">{row.imported}</td>
                          <td className="px-3 py-2 text-gray-500">{row.errors}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="mt-4 border-t border-gray-200 pt-4 sticky bottom-0 bg-white">
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button className="text-xs font-semibold px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">
                  Save
                </button>
                <button className="text-xs font-semibold px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">
                  Test Connection
                </button>
                <button className="text-xs font-semibold px-3 py-2 rounded-lg bg-orange-600 text-white hover:bg-orange-700">
                  Sync Now
                </button>
              </div>
            </div>
          </div>
          </>
          )}
        </div>

        <div className="xl:col-span-3 space-y-4">
          <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-semibold text-gray-900">Lead Sync Health</h4>
              <span className="text-xs text-gray-500">Last 7 days</span>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Total Leads Imported', value: '284' },
                { label: 'Failed Syncs', value: '6' }
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">{item.label}</span>
                  <span className="text-sm font-semibold text-gray-900">{item.value}</span>
                </div>
              ))}
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Webhook Status</span>
                <span className="inline-flex items-center px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
                  Active
                </span>
              </div>
              <button className="w-full text-xs font-semibold text-orange-600 border border-orange-200 rounded-lg py-2 hover:bg-orange-50">
                Latest Sync Log
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-sm font-semibold text-gray-900">Global Settings</h4>
            <p className="text-xs text-gray-500">Defaults applied across all lead integrations.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-gray-600">Lead Deduplication Rule</label>
            <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500">
              <option>Email</option>
              <option>Phone</option>
              <option>Both</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600">Default Lead Owner</label>
            <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500">
              <option>Auto-assign</option>
              <option>Sales Queue</option>
              <option>Ravi Sharma</option>
              <option>Neha Patel</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600">Default Lead Source Mapping</label>
            <input
              disabled
              value="Auto-filled by integration"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 text-gray-500"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600">Create Lead As</label>
            <div className="mt-2 flex flex-wrap gap-3">
              {['Enquiry', 'Lead', 'Client'].map((item) => (
                <label key={item} className="flex items-center gap-2 text-xs text-gray-700">
                  <input type="radio" name="lead-create" defaultChecked={item === 'Enquiry'} className="h-4 w-4 text-orange-600 border-gray-300" />
                  {item}
                </label>
              ))}
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="text-xs font-semibold text-gray-600">Auto-assign Rules</label>
            <div className="mt-2 flex items-center justify-between border border-gray-200 rounded-lg px-3 py-2">
              <span className="text-xs text-gray-500">Enable rule-based lead assignment</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input className="sr-only peer" type="checkbox" defaultChecked />
                <div className="w-10 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntegrationsSettings;
