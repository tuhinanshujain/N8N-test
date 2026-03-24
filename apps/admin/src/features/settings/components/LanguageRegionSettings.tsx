import React from 'react';

const LanguageRegionSettings: React.FC = () => {
  return (
    <div className="p-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Language &amp; Region Settings</h3>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-4">Language</h4>
              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700 mb-2">Interface Language</label>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {[
                    { code: 'EN', label: 'English', native: 'English' },
                    { code: 'ES', label: 'Spanish', native: 'Espanol' },
                    { code: 'FR', label: 'French', native: 'Francais' },
                    { code: 'DE', label: 'German', native: 'Deutsch' },
                    { code: 'IT', label: 'Italian', native: 'Italiano' },
                    { code: 'PT', label: 'Portuguese', native: 'Portugues' },
                    { code: 'ZH', label: 'Chinese', native: 'Zhongwen' },
                    { code: 'JA', label: 'Japanese', native: 'Nihongo' },
                    { code: 'KO', label: 'Korean', native: 'Hangul' },
                    { code: 'AR', label: 'Arabic', native: 'Al-Arabiya' },
                  ].map((item, index) => (
                    <label key={item.code} className="flex items-center space-x-3 cursor-pointer p-2 rounded hover:bg-gray-50">
                      <input className="w-4 h-4 text-orange-600 border-gray-300 focus:ring-orange-500" type="radio" value={item.code} defaultChecked={index === 0} name="language" />
                      <span className="text-xs font-semibold text-gray-500 w-8">{item.code}</span>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{item.label}</div>
                        <div className="text-xs text-gray-500">{item.native}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-4">Regional Settings</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Timezone</label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8">
                    <option value="UTC">UTC (Coordinated Universal Time)</option>
                    <option value="America/New_York">Eastern Time (ET)</option>
                    <option value="America/Chicago">Central Time (CT)</option>
                    <option value="America/Denver">Mountain Time (MT)</option>
                    <option value="America/Los_Angeles">Pacific Time (PT)</option>
                    <option value="Europe/London">Greenwich Mean Time (GMT)</option>
                    <option value="Europe/Paris">Central European Time (CET)</option>
                    <option value="Asia/Tokyo">Japan Standard Time (JST)</option>
                    <option value="Asia/Shanghai">China Standard Time (CST)</option>
                    <option value="Australia/Sydney">Australian Eastern Time (AET)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Currency</label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8">
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="GBP">GBP - British Pound</option>
                    <option value="JPY">JPY - Japanese Yen</option>
                    <option value="CAD">CAD - Canadian Dollar</option>
                    <option value="AUD">AUD - Australian Dollar</option>
                    <option value="CHF">CHF - Swiss Franc</option>
                    <option value="CNY">CNY - Chinese Yuan</option>
                  </select>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Auto-detect Location</label>
                    <p className="text-xs text-gray-500">Automatically set timezone based on location</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input className="sr-only peer" type="checkbox" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                  </label>
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-6">
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-4">Date &amp; Time Format</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date Format</label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8">
                    <option value="MM/DD/YYYY">MM/DD/YYYY (US Format)</option>
                    <option value="DD/MM/YYYY">DD/MM/YYYY (European Format)</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD (ISO Format)</option>
                    <option value="DD MMM YYYY">DD MMM YYYY (e.g., 07 Jan 2025)</option>
                    <option value="MMM DD, YYYY">MMM DD, YYYY (e.g., Jan 07, 2025)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Time Format</label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8">
                    <option value="12h">12-hour (AM/PM)</option>
                    <option value="24h">24-hour</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Week Starts On</label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8">
                    <option value="sunday">Sunday</option>
                    <option value="monday">Monday</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-4">Number Format</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Decimal Separator</label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8">
                    <option value=".">Period (.)</option>
                    <option value=",">Comma (,)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Thousands Separator</label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8">
                    <option value=",">Comma (,)</option>
                    <option value=".">Period (.)</option>
                    <option value=" ">Space ( )</option>
                    <option value="">None</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-4">Preview</h4>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-gray-600">Date:</span><span className="font-mono">01/07/2025</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Time:</span><span className="font-mono">2:30 PM</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Number:</span><span className="font-mono">1,234.56</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Currency:</span><span className="font-mono">USD 1,234.56</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LanguageRegionSettings;
