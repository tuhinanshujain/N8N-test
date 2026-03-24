import React, { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

function WalletReports() {
  // Filter states
  const [dateRange, setDateRange] = useState('month')
  const [transactionType, setTransactionType] = useState('all')
  const [exportScope, setExportScope] = useState('30days')
  // Sample data for charts
  const inflowOutflowData = [
    { date: '2025-01-01', Credits: 4000, Debits: 2400 },
    { date: '2025-01-02', Credits: 3000, Debits: 1398 },
    { date: '2025-01-03', Credits: 2000, Debits: 9800 },
    { date: '2025-01-04', Credits: 2780, Debits: 3908 },
    { date: '2025-01-05', Credits: 1890, Debits: 4800 },
    { date: '2025-01-06', Credits: 2390, Debits: 3800 },
    { date: '2025-01-07', Credits: 3490, Debits: 4300 },
  ]

  const transactionTypeData = [
    { name: 'Top-Ups', value: 35, color: '#3B82F6' },
    { name: 'Escrow Holds', value: 25, color: '#F59E0B' },
    { name: 'Escrow Releases', value: 20, color: '#10B981' },
    { name: 'Withdrawals', value: 15, color: '#EF4444' },
    { name: 'Refunds', value: 5, color: '#8B5CF6' },
  ]

  const transactions = [
    {
      id: 'TXN-2025-001',
      date: '2025-01-15',
      type: 'Top-Up',
      amount: '+$5,000',
      amountClass: 'text-green-600',
      status: 'Completed',
      statusClass: 'bg-green-100 text-green-800',
      bookingId: 'BKG-001'
    },
    {
      id: 'TXN-2025-002',
      date: '2025-01-14',
      type: 'Escrow Hold',
      amount: '$2,500',
      amountClass: 'text-red-600',
      status: 'Pending',
      statusClass: 'bg-yellow-100 text-yellow-800',
      bookingId: 'BKG-002'
    },
    {
      id: 'TXN-2025-003',
      date: '2025-01-13',
      type: 'Withdrawal',
      amount: '$1,000',
      amountClass: 'text-red-600',
      status: 'Completed',
      statusClass: 'bg-green-100 text-green-800',
      bookingId: 'BKG-003'
    },
    {
      id: 'TXN-2025-004',
      date: '2025-01-12',
      type: 'Refund',
      amount: '+$750',
      amountClass: 'text-green-600',
      status: 'Completed',
      statusClass: 'bg-green-100 text-green-800',
      bookingId: 'BKG-004'
    },
    {
      id: 'TXN-2025-005',
      date: '2025-01-11',
      type: 'Escrow Release',
      amount: '+$3,200',
      amountClass: 'text-green-600',
      status: 'Completed',
      statusClass: 'bg-green-100 text-green-800',
      bookingId: 'BKG-005'
    }
  ]

  // Reset filters function
  const resetFilters = () => {
    setDateRange('month')
    setTransactionType('all')
    setExportScope('30days')
  }

  return (
    <div>
      {/* Filter Header */}
      <div className="sticky top-0 z-10 bg-white border border-gray-200 rounded-lg shadow-sm px-4 py-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center space-x-4 flex-wrap">
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">Date Range:</label>
              <select 
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
              >
                <option value="month">This Month</option>
                <option value="quarter">This Quarter</option>
                <option value="year">This Year</option>
                <option value="custom">Custom Range</option>
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">Type:</label>
              <select 
                value={transactionType}
                onChange={(e) => setTransactionType(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
              >
                <option value="all">All</option>
                <option value="topups">Top-Ups</option>
                <option value="debits">Debits</option>
                <option value="escrow">Escrow</option>
                <option value="refunds">Refunds</option>
                <option value="withdrawals">Withdrawals</option>
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">Export Scope:</label>
              <select 
                value={exportScope}
                onChange={(e) => setExportScope(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
              >
                <option value="30days">Last 30 Days</option>
                <option value="quarter">Last Quarter</option>
                <option value="ytd">Year-to-Date</option>
              </select>
            </div>
          </div>
          <button 
            type="button" 
            onClick={resetFilters}
            className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-2 py-1 text-xs whitespace-nowrap"
          >
            <i className="ri-refresh-line mr-2"></i>
            Reset Filters
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="py-4">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-3">
        {/* Main Content */}
        <div className="lg:col-span-3 space-y-4">
          {/* Inflows vs Outflows Chart */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Inflows vs Outflows</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={inflowOutflowData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ccc" />
                  <XAxis dataKey="date" stroke="#666" />
                  <YAxis stroke="#666" />
                  <Tooltip />
                  <Line 
                    type="monotone" 
                    dataKey="Credits" 
                    stroke="#10B981" 
                    strokeWidth={2}
                    dot={{ fill: '#fff', stroke: '#10B981', strokeWidth: 2, r: 3 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="Debits" 
                    stroke="#EF4444" 
                    strokeWidth={2}
                    dot={{ fill: '#fff', stroke: '#EF4444', strokeWidth: 2, r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Transaction Type Breakdown */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Breakdown by Transaction Type</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={transactionTypeData}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, value }) => `${name} ${value}%`}
                  >
                    {transactionTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Detailed Transactions Table */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-3 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Detailed Transactions</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Txn ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {transactions.map((transaction, index) => (
                    <tr key={index} className="hover:bg-gray-50" style={{ height: '48px' }}>
                      <td className="px-6 py-2 whitespace-nowrap text-sm font-medium text-blue-600 cursor-pointer hover:text-blue-800">
                        {transaction.id}
                      </td>
                      <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900">
                        {transaction.date}
                      </td>
                      <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900">
                        {transaction.type}
                      </td>
                      <td className={`px-6 py-2 whitespace-nowrap text-sm font-medium ${transaction.amountClass}`}>
                        {transaction.amount}
                      </td>
                      <td className="px-6 py-2 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${transaction.statusClass}`}>
                          {transaction.status}
                        </span>
                      </td>
                      <td className="px-6 py-2 whitespace-nowrap text-sm text-blue-600 cursor-pointer hover:text-blue-800">
                        {transaction.bookingId}
                      </td>
                      <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-500">
                        <button className="text-blue-600 hover:text-blue-800 font-medium">View</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-32 space-y-4">
            {/* Quick Insights */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Insights</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total Inflows</span>
                  <span className="text-lg font-bold text-green-600">$18,550</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total Outflows</span>
                  <span className="text-lg font-bold text-red-600">$26,406</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Net Balance Change</span>
                  <span className="text-lg font-bold text-red-600">-$7,856</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Escrow Held</span>
                  <span className="text-lg font-bold text-orange-600">$32,000</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Escrow Released</span>
                  <span className="text-lg font-bold text-green-600">$26,000</span>
                </div>
              </div>
            </div>

            {/* Downloads */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Downloads</h3>
              <div className="space-y-3">
                <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-2 py-1 text-xs w-full justify-start">
                  <i className="ri-file-pdf-line mr-2"></i>
                  Monthly PDF Report
                </button>
                <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-2 py-1 text-xs w-full justify-start">
                  <i className="ri-file-excel-line mr-2"></i>
                  CSV Export
                </button>
              </div>
            </div>

            {/* Quick Links */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Links</h3>
              <div className="space-y-3">
                <a className="flex items-center text-sm text-blue-600 hover:text-blue-800 cursor-pointer">
                  <i className="ri-history-line mr-2"></i>
                  View Wallet History
                </a>
                <a className="flex items-center text-sm text-blue-600 hover:text-blue-800 cursor-pointer">
                  <i className="ri-secure-payment-line mr-2"></i>
                  View Escrow Holds
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  )
}

export default WalletReports
