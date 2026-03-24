import React, { useState } from 'react'

function WalletSettings() {
  const [activeTab, setActiveTab] = useState('bank');

  const tabBtn = (key, icon, label) => (
    <button
      onClick={() => setActiveTab(key)}
      className={
        `py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ` +
        (activeTab === key
          ? 'border-orange-500 text-orange-600'
          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300')
      }
    >
      <i className={`${icon} mr-2`}></i>{label}
    </button>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold text-gray-900">Wallet Settings</h1>
        <div className="flex items-center space-x-3">
          <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-2 text-sm whitespace-nowrap "><i className="ri-save-line mr-2"></i>Save Settings</button>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-3 px-3">
            {tabBtn('bank', 'ri-bank-line', 'Bank Accounts')}
            {tabBtn('payments', 'ri-bank-card-line', 'Payment Methods')}
            {tabBtn('preferences', 'ri-settings-3-line', 'Preferences')}
            {tabBtn('security', 'ri-shield-check-line', 'Security')}
          </nav>
        </div>
        <div className="p-3">
          {activeTab === 'bank' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Bank Accounts</h3>
                <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-2 text-sm whitespace-nowrap "><i className="ri-add-line mr-2"></i>Add Bank Account</button>
              </div>

              <div className="space-y-4">
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="text-md font-medium text-gray-900">John Doe</h4>
                        <span className="rounded-full font-medium bg-green-100 text-green-800 px-2 py-1 text-xs "><i className="ri-check-line mr-1"></i>Primary</span>
                        <span className="rounded-full font-medium bg-blue-100 text-blue-800 px-2 py-1 text-xs ">Active</span>
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <div><strong>Bank:</strong> HDFC Bank</div>
                        <div><strong>Account:</strong> ****1234</div>
                        <div><strong>Type:</strong> Savings</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm whitespace-nowrap text-red-600 border-red-300 hover:bg-red-50 "><i className="ri-delete-bin-line"></i></button>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="text-md font-medium text-gray-900">John Doe</h4>
                        <span className="rounded-full font-medium bg-blue-100 text-blue-800 px-2 py-1 text-xs ">Active</span>
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <div><strong>Bank:</strong> ICICI Bank</div>
                        <div><strong>Account:</strong> ****5678</div>
                        <div><strong>Type:</strong> Current</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm whitespace-nowrap ">Mark Primary</button>
                      <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm whitespace-nowrap text-red-600 border-red-300 hover:bg-red-50 "><i className="ri-delete-bin-line"></i></button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'payments' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Payment Methods</h3>
                <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-2 text-sm whitespace-nowrap "><i className="ri-add-line mr-2"></i>Add Payment Method</button>
              </div>

              <div className="space-y-4">
                <div className="border rounded-lg p-4 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-6 rounded bg-gray-100 flex items-center justify-center text-xs">VISA</div>
                    <div>
                      <div className="font-medium">Visa •••• 4242</div>
                      <div className="text-sm text-green-700"><span className="text-green-600 font-medium">Default</span> • Active</div>
                    </div>
                  </div>
                  <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center px-3 py-2 text-sm whitespace-nowrap text-red-600 border border-red-300 hover:bg-red-50 "><i className="ri-delete-bin-line mr-2"></i>Delete</button>
                </div>

                <div className="border rounded-lg p-4 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-6 rounded bg-gray-100 flex items-center justify-center text-xs">MC</div>
                    <div>
                      <div className="font-medium">Mastercard •••• 5555</div>
                      <div className="text-sm text-gray-600">Active</div>
                    </div>
                  </div>
                  <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center px-3 py-2 text-sm whitespace-nowrap text-red-600 border border-red-300 hover:bg-red-50 "><i className="ri-delete-bin-line mr-2"></i>Delete</button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="space-y-8">
              <h3 className="text-lg font-semibold text-gray-900">Preferences</h3>

              <div>
                <div className="mb-2 font-medium text-gray-900">Currency Settings</div>
                <div className="text-sm text-gray-600 mb-1">Default Currency</div>
                <select className="w-full max-w-md px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500">
                  <option>USD - US Dollar</option>
                  <option>INR - Indian Rupee</option>
                </select>
              </div>

              <div>
                <div className="mb-2 font-medium text-gray-900">Auto-Recharge</div>
                <label className="inline-flex items-center space-x-2">
                  <input type="checkbox" className="rounded" />
                  <span>Enable Auto-Recharge</span>
                </label>
              </div>

              <div>
                <div className="mb-2 font-medium text-gray-900">Notifications</div>
                <div className="space-y-2">
                  <label className="inline-flex items-center space-x-2"><input type="checkbox" defaultChecked className="rounded" /><span>Low Balance Alert</span></label>
                  <br />
                  <label className="inline-flex items-center space-x-2"><input type="checkbox" defaultChecked className="rounded" /><span>Transaction Alerts</span></label>
                  <br />
                  <label className="inline-flex items-center space-x-2"><input type="checkbox" defaultChecked className="rounded" /><span>Withdrawal Status Updates</span></label>
                </div>
              </div>

              <div>
                <div className="mb-2 font-medium text-gray-900">Payment Preferences</div>
                <div className="text-sm text-gray-600 mb-1">Preferred Payment Method</div>
                <select className="w-full max-w-md px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500">
                  <option>Visa •••• 4242</option>
                  <option>Mastercard •••• 5555</option>
                </select>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-8">
              <h3 className="text-lg font-semibold text-gray-900">Security Settings</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border rounded-lg p-4">
                  <div className="font-medium mb-2">Two-Factor Authentication</div>
                  <label className="inline-flex items-center space-x-2">
                    <input type="checkbox" className="rounded" />
                    <span>2FA for Withdrawals</span>
                  </label>
                  <div className="text-xs text-gray-500 mt-1">Require OTP for all withdrawal requests</div>
                </div>
                <div className="border rounded-lg p-4">
                  <div className="font-medium mb-2">Wallet PIN</div>
                  <label className="inline-flex items-center space-x-2">
                    <input type="checkbox" defaultChecked className="rounded" />
                    <span>PIN for Transactions</span>
                  </label>
                  <div className="text-xs text-gray-500 mt-1">Require PIN for wallet transactions</div>
                  <button className="mt-3 px-3 py-2 text-sm border rounded-lg">Change PIN</button>
                </div>
              </div>

              <div>
                <div className="font-medium mb-2">Device Management</div>
                <div className="border rounded-lg">
                  <div className="p-4 border-b">
                    <div className="font-medium">Active Sessions</div>
                    <div className="mt-3 space-y-4">
                      <div>
                        <div className="flex items-center space-x-2"><span className="font-medium">Chrome on Windows</span><span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">Current</span></div>
                        <div className="text-sm text-gray-600">Mumbai, India</div>
                        <div className="text-xs text-gray-500">Last active: 2025-01-07 14:30</div>
                      </div>
                      <div className="pt-3 border-t">
                        <div className="font-medium">Safari on iPhone</div>
                        <div className="text-sm text-gray-600">Delhi, India</div>
                        <div className="text-xs text-gray-500">Last active: 2025-01-06 18:45</div>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 flex justify-end">
                    <button className="px-3 py-2 text-sm text-red-600 border border-red-300 rounded-lg hover:bg-red-50">Logout</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default WalletSettings
