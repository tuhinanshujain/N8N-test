import React from 'react'

function AdvancedSettings() {
  return (
    <div className="p-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Advanced Settings</h3>
          <span className="rounded-full font-medium inline-flex items-center bg-yellow-100 text-yellow-800 px-2 py-1 text-xs">Use with Caution</span>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex">
            <i className="ri-warning-line text-yellow-600 mr-3 mt-0.5"></i>
            <div>
              <h4 className="text-sm font-medium text-yellow-800">Advanced Settings Warning</h4>
              <p className="text-sm text-yellow-700 mt-1">
                These settings can significantly impact your application's behavior. Only modify them if you understand the consequences.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            {/* Performance Settings */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-4">Performance Settings</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Cache Duration (minutes)</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    min="1"
                    max="1440"
                    type="number"
                    defaultValue="30"
                  />
                  <p className="text-xs text-gray-500 mt-1">How long to cache data (1-1440 minutes)</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Max Concurrent Requests</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    min="1"
                    max="100"
                    type="number"
                    defaultValue="10"
                  />
                  <p className="text-xs text-gray-500 mt-1">Maximum simultaneous API requests (1-100)</p>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Enable Compression</label>
                    <p className="text-xs text-gray-500">Compress API responses to reduce bandwidth</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input className="sr-only peer" type="checkbox" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full
                      peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px]
                      after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all
                      peer-checked:bg-orange-600">
                    </div>
                  </label>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Lazy Loading</label>
                    <p className="text-xs text-gray-500">Load content only when needed</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input className="sr-only peer" type="checkbox" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full
                      peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px]
                      after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all
                      peer-checked:bg-orange-600">
                    </div>
                  </label>
                </div>
              </div>
            </div>

            {/* Security Settings */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-4">Security Settings</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">API Rate Limit (requests/minute)</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    min="10"
                    max="10000"
                    type="number"
                    defaultValue="1000"
                  />
                  <p className="text-xs text-gray-500 mt-1">Maximum API requests per minute (10-10000)</p>
                </div>

                {[
                  { label: "Strict CORS", desc: "Enable strict Cross-Origin Resource Sharing" },
                  { label: "IP Whitelisting", desc: "Restrict access to specific IP addresses" },
                  { label: "Force HTTPS", desc: "Redirect all HTTP traffic to HTTPS", checked: true },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-gray-700">{item.label}</label>
                      <p className="text-xs text-gray-500">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input className="sr-only peer" type="checkbox" defaultChecked={item.checked} />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full
                        peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px]
                        after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all
                        peer-checked:bg-orange-600">
                      </div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {/* Debug & Logging */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-4">Debug & Logging</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Log Level</label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8">
                    <option value="error">Error Only</option>
                    <option value="warn">Warning & Error</option>
                    <option value="info">Info, Warning & Error</option>
                    <option value="debug">All (Debug Mode)</option>
                  </select>
                </div>

                {[
                  { label: "Enable Debug Mode", desc: "Show detailed error messages and logs" },
                  { label: "SQL Query Logging", desc: "Log all database queries for debugging" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-gray-700">{item.label}</label>
                      <p className="text-xs text-gray-500">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input className="sr-only peer" type="checkbox" />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full
                        peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px]
                        after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all
                        peer-checked:bg-orange-600">
                      </div>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Experimental Features */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-4">Experimental Features</h4>
              <div className="space-y-4">
                {[
                  { label: "Beta Features", desc: "Enable experimental features (may be unstable)" },
                  { label: "AI Assistance", desc: "Enable AI-powered features and suggestions", checked: true },
                  { label: "Real-time Collaboration", desc: "Enable real-time editing and collaboration" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-gray-700">{item.label}</label>
                      <p className="text-xs text-gray-500">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input className="sr-only peer" type="checkbox" defaultChecked={item.checked} />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full
                        peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px]
                        after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all
                        peer-checked:bg-orange-600">
                      </div>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Danger Zone */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-4">Danger Zone</h4>
              <div className="space-y-3">
                {[
                  { title: "Reset All Settings", desc: "This will reset all settings to their default values. This action cannot be undone." },
                  { title: "Clear All Data", desc: "This will permanently delete all your data. This action cannot be undone." },
                  { title: "Delete Account", desc: "This will permanently delete your account and all associated data." },
                ].map((item, i) => (
                  <div key={i} className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <h5 className="text-sm font-medium text-red-800 mb-2">{item.title}</h5>
                    <p className="text-sm text-red-700 mb-3">{item.desc}</p>
                    <button
                      type="button"
                      className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center text-red-600 border-red-300 hover:bg-red-50 px-2 py-1 text-xs"
                    >
                      {item.title}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdvancedSettings

