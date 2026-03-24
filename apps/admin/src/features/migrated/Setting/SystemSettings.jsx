import React from 'react'

function SystemSettings() {
  return (
    <div className="p-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">System Settings</h3>
          <span className="rounded-full font-medium inline-flex items-center bg-green-100 text-green-800 px-2 py-1 text-xs">
            System Healthy
          </span>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg">
          {/* Tabs */}
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              <button className="flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors border-orange-500 text-orange-600">
                <i className="ri-speed-line"></i>
                <span>Performance</span>
              </button>
              <button className="flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300">
                <i className="ri-tools-line"></i>
                <span>Maintenance</span>
              </button>
              <button className="flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300">
                <i className="ri-eye-line"></i>
                <span>Monitoring</span>
              </button>
              <button className="flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300">
                <i className="ri-file-list-line"></i>
                <span>System Logs</span>
              </button>
            </nav>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Stats Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'CPU Usage', value: '45%', color: 'text-green-600', icon: 'ri-cpu-line' },
                { label: 'Memory Usage', value: '62%', color: 'text-yellow-600', icon: 'ri-hard-drive-line' },
                { label: 'Disk Usage', value: '24%', color: 'text-green-600', icon: 'ri-database-line' },
                { label: 'Network I/O', value: '12 MB/s', color: 'text-blue-600', icon: 'ri-wifi-line' },
              ].map((item, i) => (
                <div key={i} className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">{item.label}</p>
                      <p className={`text-2xl font-bold ${item.color}`}>{item.value}</p>
                    </div>
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                      <i className={`${item.icon} text-gray-600 text-xl`}></i>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* System Info + Performance Settings */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* System Info */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-4">System Information</h4>
                <div className="space-y-3">
                  <div className="flex justify-between"><span className="text-sm text-gray-600">Version</span><span className="text-sm font-medium text-gray-900">v2.1.0</span></div>
                  <div className="flex justify-between"><span className="text-sm text-gray-600">Build Number</span><span className="text-sm font-medium text-gray-900">2025.01.07.001</span></div>
                  <div className="flex justify-between"><span className="text-sm text-gray-600">Environment</span><span className="text-sm font-medium text-gray-900">Production</span></div>
                  <div className="flex justify-between"><span className="text-sm text-gray-600">Uptime</span><span className="text-sm font-medium text-gray-900">15 days, 8 hours</span></div>
                  <div className="flex justify-between"><span className="text-sm text-gray-600">Last Restart</span><span className="text-sm font-medium text-gray-900">2024-12-23 02:00:00</span></div>
                  <div className="flex justify-between"><span className="text-sm text-gray-600">Server Time</span><span className="text-sm font-medium text-gray-900">6/10/2025, 3:51:23 pm</span></div>
                  <div className="flex justify-between"><span className="text-sm text-gray-600">Database</span><span className="text-sm font-medium text-gray-900">PostgreSQL 15.2</span></div>
                  <div className="flex justify-between"><span className="text-sm text-gray-600">Storage</span><span className="text-sm font-medium text-gray-900">2.4 GB / 10 GB used</span></div>
                </div>
              </div>

              {/* Performance Settings */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-4">Performance Settings</h4>
                <div className="space-y-4">
                  {/* Auto-scaling */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Auto-scaling</label>
                      <p className="text-xs text-gray-500">Automatically scale resources based on demand</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked className="sr-only peer" />
                      <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-orange-600 peer-focus:ring-4 peer-focus:ring-orange-300 transition-all">
                        <span className="absolute left-[2px] top-[2px] h-5 w-5 bg-white rounded-full transition-all peer-checked:translate-x-full"></span>
                      </div>
                    </label>
                  </div>

                  {/* Cache Optimization */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Cache Optimization</label>
                      <p className="text-xs text-gray-500">Enable intelligent caching for better performance</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked className="sr-only peer" />
                      <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-orange-600 peer-focus:ring-4 peer-focus:ring-orange-300 transition-all">
                        <span className="absolute left-[2px] top-[2px] h-5 w-5 bg-white rounded-full transition-all peer-checked:translate-x-full"></span>
                      </div>
                    </label>
                  </div>

                  {/* Max Users */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Max Concurrent Users
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="10000"
                      defaultValue="500"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    />
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

export default SystemSettings

