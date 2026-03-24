import React from 'react'

function WithdrawFunds() {
  return (
    <div>
      <div>
        <div className="bg-white rounded-lg border border-gray-200 p-3 mb-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Current Balance</h2>
            <div className="flex items-center space-x-3">
              <a href="#" data-discover="true">
                <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm whitespace-nowrap ">Cancel</button>
              </a>
              <a href="#" data-discover="true">
                <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-gray-100 text-gray-700 hover:bg-gray-200 px-3 py-2 text-sm whitespace-nowrap "><i className="ri-history-line mr-2"></i>Withdrawal History</button>
              </a>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Available Balance</div>
              <div className="text-3xl font-bold text-green-600">$2,500</div>
              <div className="text-xs text-gray-500">withdrawable</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Held in Escrow</div>
              <div className="text-2xl font-semibold text-orange-600">$1,200</div>
              <div className="text-xs text-gray-500">not withdrawable</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Pending Withdrawals</div>
              <div className="text-2xl font-semibold text-gray-600">$800</div>
              <div className="text-xs text-gray-500">processing</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg border border-gray-200 p-3">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Withdrawal Details</h3>
              <div className="space-y-4 mb-6">
                <label className="block text-sm font-medium text-gray-700">Withdrawal Amount</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500 text-sm">$</span>
                  </div>
                  <input placeholder="0.00" className="block w-full pl-8 pr-3 py-3 border rounded-lg text-lg font-semibold focus:ring-2 focus:ring-orange-500 focus:border-orange-500 border-gray-300" type="number" defaultValue="" />
                </div>
                <div className="flex space-x-3">
                  <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm whitespace-nowrap ">25%</button>
                  <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm whitespace-nowrap ">50%</button>
                  <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm whitespace-nowrap ">100%</button>
                </div>
              </div>

              <div className="space-y-4 mb-6">
                <label className="block text-sm font-medium text-gray-700">Destination Bank Account</label>
                <select className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8">
                  <option value="ba_1">HDFC Bank - ****1234 (Savings) - Default</option>
                  <option value="ba_2">ICICI Bank - ****5678 (Current)</option>
                </select>
                <a className="text-sm text-orange-600 hover:text-orange-700 font-medium" href="#" data-discover="true">+ Add New Bank Account</a>
              </div>

              <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-700">Reference/Notes (Optional)</label>
                <textarea placeholder="Enter notes (e.g., Invoice Settlement)" rows={3} className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 resize-none"></textarea>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-200 rounded-lg p-3 sticky top-24">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Withdrawal Summary</h3>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between"><span className="text-sm text-gray-600">Withdrawal Amount</span><span className="text-sm font-semibold">$0</span></div>
                <div className="flex justify-between"><span className="text-sm text-gray-600">Transaction Fee</span><span className="text-sm font-semibold">$0</span></div>
                <div className="border-t border-gray-200 pt-3">
                  <div className="flex justify-between"><span className="text-sm font-medium text-gray-900">New Wallet Balance</span><span className="text-sm font-bold text-gray-900">$2,500</span></div>
                </div>
              </div>
              <div className="mb-6 p-3 bg-gray-50 rounded-lg">
                <div className="text-xs text-gray-600 mb-1">Withdrawing to:</div>
                <div className="text-sm font-medium text-gray-900">HDFC Bank</div>
                <div className="text-sm text-gray-600">****1234</div>
              </div>
              <div className="mb-6 p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center mb-2"><i className="ri-information-line text-blue-600 mr-2"></i><span className="text-sm font-medium text-blue-900">Expected Settlement</span></div>
                <p className="text-sm text-blue-800">1-3 business days</p>
              </div>
              <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-4 py-2 text-sm w-full whitespace-nowrap opacity-50 cursor-not-allowed" disabled><i className="ri-bank-line mr-2"></i>Confirm Withdrawal</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WithdrawFunds
