import React from 'react'

function Wallet() {
  return (
    <div className="flex-1">

      <div className="flex gap-3">
        <div className="flex-1">

      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-3 border-b border-gray-200"><h3 className="text-base font-semibold text-gray-900">Recent Transactions</h3></div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs divide-y divide-gray-200 rounded-lg">
            <thead className="bg-gray-50 text-[11px]">
              <tr>
                <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Transaction</th>
                <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Date &amp; Time</th>
                <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Linked Txn</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <tr className="hover:bg-gray-50 cursor-pointer transition-colors">
                <td className="px-4 py-2 whitespace-nowrap"><span className="font-medium text-blue-600 hover:text-blue-800">TXN-2025-0156</span></td>
                <td className="px-4 py-2 whitespace-nowrap text-gray-900">2025-01-07 14:30</td>
                <td className="px-4 py-2 whitespace-nowrap"><div className="flex items-center space-x-1.5"><i className="ri-add-circle-line text-green-600 text-base"></i><span className="text-gray-900">Top-Up</span></div></td>
                <td className="px-4 py-2 whitespace-nowrap"><span className="font-medium text-green-600">+$500</span></td>
                <td className="px-4 py-2 whitespace-nowrap"><span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-green-100 text-green-800">Completed</span></td>
                <td className="px-4 py-2 whitespace-nowrap text-gray-500">-</td>
              </tr>
              <tr className="hover:bg-gray-50 cursor-pointer transition-colors">
                <td className="px-4 py-2 whitespace-nowrap"><span className="font-medium text-blue-600 hover:text-blue-800">TXN-2025-0155</span></td>
                <td className="px-4 py-2 whitespace-nowrap text-gray-900">2025-01-07 11:15</td>
                <td className="px-4 py-2 whitespace-nowrap"><div className="flex items-center space-x-1.5"><i className="ri-subtract-line text-red-600 text-base"></i><span className="text-gray-900">Debit</span></div></td>
                <td className="px-4 py-2 whitespace-nowrap"><span className="font-medium text-red-600">$120</span></td>
                <td className="px-4 py-2 whitespace-nowrap"><span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-green-100 text-green-800">Completed</span></td>
                <td className="px-4 py-2 whitespace-nowrap text-gray-500"><span className="text-blue-600 hover:text-blue-800 cursor-pointer">MKT-2025-0089</span></td>
              </tr>
              <tr className="hover:bg-gray-50 cursor-pointer transition-colors">
                <td className="px-4 py-2 whitespace-nowrap"><span className="font-medium text-blue-600 hover:text-blue-800">TXN-2025-0154</span></td>
                <td className="px-4 py-2 whitespace-nowrap text-gray-900">2025-01-06 16:45</td>
                <td className="px-4 py-2 whitespace-nowrap"><div className="flex items-center space-x-1.5"><i className="ri-lock-line text-orange-600 text-base"></i><span className="text-gray-900">Escrow Hold</span></div></td>
                <td className="px-4 py-2 whitespace-nowrap"><span className="font-medium text-red-600">$300</span></td>
                <td className="px-4 py-2 whitespace-nowrap"><span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-green-100 text-green-800">Completed</span></td>
                <td className="px-4 py-2 whitespace-nowrap text-gray-500"><span className="text-blue-600 hover:text-blue-800 cursor-pointer">MKT-2025-0088</span></td>
              </tr>
              <tr className="hover:bg-gray-50 cursor-pointer transition-colors">
                <td className="px-4 py-2 whitespace-nowrap"><span className="font-medium text-blue-600 hover:text-blue-800">TXN-2025-0153</span></td>
                <td className="px-4 py-2 whitespace-nowrap text-gray-900">2025-01-06 09:20</td>
                <td className="px-4 py-2 whitespace-nowrap"><div className="flex items-center space-x-1.5"><i className="ri-bank-line text-purple-600 text-base"></i><span className="text-gray-900">Withdrawal</span></div></td>
                <td className="px-4 py-2 whitespace-nowrap"><span className="font-medium text-red-600">$800</span></td>
                <td className="px-4 py-2 whitespace-nowrap"><span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-yellow-100 text-yellow-800">Pending</span></td>
                <td className="px-4 py-2 whitespace-nowrap text-gray-500">-</td>
              </tr>
              <tr className="hover:bg-gray-50 cursor-pointer transition-colors">
                <td className="px-4 py-2 whitespace-nowrap"><span className="font-medium text-blue-600 hover:text-blue-800">TXN-2025-0152</span></td>
                <td className="px-4 py-2 whitespace-nowrap text-gray-900">2025-01-05 13:10</td>
                <td className="px-4 py-2 whitespace-nowrap"><div className="flex items-center space-x-1.5"><i className="ri-unlock-line text-blue-600 text-base"></i><span className="text-gray-900">Escrow Release</span></div></td>
                <td className="px-4 py-2 whitespace-nowrap"><span className="font-medium text-green-600">+$450</span></td>
                <td className="px-4 py-2 whitespace-nowrap"><span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-green-100 text-green-800">Completed</span></td>
                <td className="px-4 py-2 whitespace-nowrap text-gray-500"><span className="text-blue-600 hover:text-blue-800 cursor-pointer">MKT-2025-0085</span></td>
              </tr>
              <tr className="hover:bg-gray-50 cursor-pointer transition-colors">
                <td className="px-4 py-2 whitespace-nowrap"><span className="font-medium text-blue-600 hover:text-blue-800">TXN-2025-0151</span></td>
                <td className="px-4 py-2 whitespace-nowrap text-gray-900">2025-01-05 10:30</td>
                <td className="px-4 py-2 whitespace-nowrap"><div className="flex items-center space-x-1.5"><i className="ri-refund-line text-teal-600 text-base"></i><span className="text-gray-900">Refund</span></div></td>
                <td className="px-4 py-2 whitespace-nowrap"><span className="font-medium text-green-600">+$85</span></td>
                <td className="px-4 py-2 whitespace-nowrap"><span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-green-100 text-green-800">Completed</span></td>
                <td className="px-4 py-2 whitespace-nowrap text-gray-500"><span className="text-blue-600 hover:text-blue-800 cursor-pointer">MKT-2025-0082</span></td>
              </tr>
              <tr className="hover:bg-gray-50 cursor-pointer transition-colors">
                <td className="px-4 py-2 whitespace-nowrap"><span className="font-medium text-blue-600 hover:text-blue-800">TXN-2025-0150</span></td>
                <td className="px-4 py-2 whitespace-nowrap text-gray-900">2025-01-04 15:45</td>
                <td className="px-4 py-2 whitespace-nowrap"><div className="flex items-center space-x-1.5"><i className="ri-add-circle-line text-green-600 text-base"></i><span className="text-gray-900">Top-Up</span></div></td>
                <td className="px-4 py-2 whitespace-nowrap"><span className="font-medium text-green-600">+$1,000</span></td>
                <td className="px-4 py-2 whitespace-nowrap"><span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-green-100 text-green-800">Completed</span></td>
                <td className="px-4 py-2 whitespace-nowrap text-gray-500">-</td>
              </tr>
              <tr className="hover:bg-gray-50 cursor-pointer transition-colors">
                <td className="px-4 py-2 whitespace-nowrap"><span className="font-medium text-blue-600 hover:text-blue-800">TXN-2025-0149</span></td>
                <td className="px-4 py-2 whitespace-nowrap text-gray-900">2025-01-04 12:20</td>
                <td className="px-4 py-2 whitespace-nowrap"><div className="flex items-center space-x-1.5"><i className="ri-subtract-line text-red-600 text-base"></i><span className="text-gray-900">Debit</span></div></td>
                <td className="px-4 py-2 whitespace-nowrap"><span className="font-medium text-red-600">$280</span></td>
                <td className="px-4 py-2 whitespace-nowrap"><span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-red-100 text-red-800">Failed</span></td>
                <td className="px-4 py-2 whitespace-nowrap text-gray-500"><span className="text-blue-600 hover:text-blue-800 cursor-pointer">MKT-2025-0081</span></td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="p-3 border-t border-gray-200"><button className="w-full bg-gray-50 hover:bg-gray-100 text-gray-700 font-medium py-1.5 px-3 rounded-lg transition-colors whitespace-nowrap">View All Transactions</button></div>
      </div>
        </div>
        <div className="w-120 bg-white border-l border-gray-200 p-3 space-y-3 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-900">Quick Tools</h3>
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-gray-700">Add Funds</h4>
            <div className="relative">
              <div className="relative">
                <input placeholder="Amount" className="block w-full pl-2.5 pr-2.5 py-1.5 border border-gray-300 rounded-md text-xs placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200 " type="number" />
              </div>
            </div>
            <select className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md text-xs focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-6">
              <option value="pm_1">Visa ****4242 (Default)</option>
              <option value="pm_2">Mastercard ****5555 </option>
            </select>
            <button className="font-medium rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-1.5 text-xs w-full whitespace-nowrap opacity-50 cursor-not-allowed" disabled>Add Funds</button>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-medium text-gray-700">Withdraw Funds</h4>
            <div className="relative">
              <div className="relative">
                <input placeholder="Amount" className="block w-full pl-2.5 pr-2.5 py-1.5 border border-gray-300 rounded-md text-xs placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200 " type="number" />
              </div>
            </div>
            <select className="w-full px-2.5 py-1.5 border border-gray-300 rounded-md text-xs focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-6">
              <option value="ba_1">HDFC Bank ****1234 (Default)</option>
              <option value="ba_2">ICICI Bank ****5678 </option>
            </select>
            <button className="font-medium rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-gray-100 text-gray-700 hover:bg-gray-200 px-3 py-1.5 text-xs w-full whitespace-nowrap opacity-50 cursor-not-allowed" disabled>Withdraw</button>
          </div>

          <div className="pt-2.5 border-t border-gray-200">
            <button className="font-medium rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-1.5 text-xs w-full whitespace-nowrap "><i className="ri-download-line mr-1"></i>Download Statement</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Wallet
