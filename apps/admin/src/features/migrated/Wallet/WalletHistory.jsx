import React from 'react'

const walletWithdrawalsExportRows = [
  { ref: 'WDR-2025-0156', requestedAt: '2025-01-07 14:30', bank: 'HDFC ****1234', amount: '$800', status: 'Pending', settlement: 'Expected 2025-01-10' },
];

const runWithdrawalCsvWorker = (rows) => {
  const workerSource = `
    const csvEscape = (value) => {
      const str = String(value ?? "");
      return "\\"" + str.replace(/"/g, "\\"\\"") + "\\"" ;
    };

    self.onmessage = (event) => {
      const data = event.data || {};
      const rows = Array.isArray(data.rows) ? data.rows : [];
      const header = ["ref","requestedAt","bank","amount","status","settlement"];
      const csvRows = rows.map((r) => ([
        r.ref, r.requestedAt, r.bank, r.amount, r.status, r.settlement
      ]));
      const csv = [header.join(","), ...csvRows.map((r) => r.map(csvEscape).join(","))].join("\\n");
      self.postMessage({ csv });
    };
  `;

  return new Promise((resolve, reject) => {
    const blob = new Blob([workerSource], { type: 'application/javascript' });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);

    worker.onmessage = (event) => {
      resolve(event.data);
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
    };

    worker.onerror = (error) => {
      reject(error);
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
    };

    worker.postMessage({ rows });
  });
};

function WalletHistory() {
  const handleExportCsv = async () => {
    try {
      const { csv } = await runWithdrawalCsvWorker(walletWithdrawalsExportRows);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'wallet-withdrawals.csv';
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed', err);
      alert('Export failed. Please try again.');
    }
  };

  return (
    <div>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Withdrawal History</h1>
        <div className="flex items-center space-x-3">
          <button onClick={handleExportCsv} className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm whitespace-nowrap "><i className="ri-file-excel-line mr-2"></i>Export CSV</button>
          <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm whitespace-nowrap "><i className="ri-file-pdf-line mr-2"></i>Export PDF</button>
          <a href="#" data-discover="true"><button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-gray-100 text-gray-700 hover:bg-gray-200 px-3 py-2 text-sm whitespace-nowrap "><i className="ri-arrow-left-line mr-2"></i>Back to Dashboard</button></a>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-8">
          <div className="bg-white p-3 rounded-lg border border-gray-200 mb-6">
            <div className="grid grid-cols-5 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">From Date</label>
                <input className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500" type="date" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">To Date</label>
                <input className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500" type="date" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8">
                  <option value="All">All</option>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Settled">Settled</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Bank Account</label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8">
                  <option value="All">All Accounts</option>
                  <option value="HDFC ****1234">HDFC ****1234</option>
                  <option value="ICICI ****5678">ICICI ****5678</option>
                  <option value="SBI ****9012">SBI ****9012</option>
                </select>
              </div>
              <div className="flex items-end">
                <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm whitespace-nowrap "><i className="ri-refresh-line mr-2"></i>Reset Filters</button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Min Amount</label>
                <input placeholder="0" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500" type="number" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Max Amount</label>
                <input placeholder="∞" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500" type="number" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Withdrawal Ref</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date Requested</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bank Account</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Settlement</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  <tr className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <a className="text-sm font-medium text-blue-600 hover:text-blue-800" href="#" data-discover="true">WDR-2025-0156</a>
                        <i className="ri-alert-line text-red-500 text-sm" title="Overdue request"></i>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">2025-01-07 14:30</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">HDFC ****1234</td>
                    <td className="px-4 py-3 whitespace-nowrap"><span className="text-sm font-medium text-gray-900">$800</span></td>
                    <td className="px-4 py-3 whitespace-nowrap"><span className="rounded-full font-medium bg-red-100 text-red-800 px-2 py-1 text-xs ">Pending</span></td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500"><div><div className="text-orange-600 font-medium">Expected</div><div className="text-xs">2025-01-10</div></div></td>
                    <td className="px-4 py-3 whitespace-nowrap"><div className="flex items-center space-x-2"><a className="text-blue-600 hover:text-blue-800 text-sm font-medium" href="#" data-discover="true">View</a></div></td>
                  </tr>
                  {/* ... more rows exactly as provided ... */}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">Showing 1–20 of 20 withdrawals</div>
                <div className="flex items-center space-x-2">
                  <button disabled className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap">Previous</button>
                  <button className="px-3 py-2 text-sm rounded-lg cursor-pointer whitespace-nowrap bg-orange-600 text-white">1</button>
                  <button disabled className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap">Next</button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-span-4">
          <div className="bg-white p-6 rounded-lg border border-gray-200 sticky top-24 space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Quick Insights</h3>
            <div className="space-y-4">
              <h4 className="text-sm font-medium text-gray-700">Last 90 Days</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg"><div className="text-2xl font-bold text-blue-600">$12,000</div><div className="text-sm text-blue-700">Total Requested</div></div>
                <div className="bg-green-50 p-4 rounded-lg"><div className="text-2xl font-bold text-green-600">$10,500</div><div className="text-sm text-green-700">Total Settled</div></div>
                <div className="bg-orange-50 p-4 rounded-lg"><div className="text-2xl font-bold text-orange-600">$1,000</div><div className="text-sm text-orange-700">Pending</div></div>
                <div className="bg-red-50 p-4 rounded-lg"><div className="text-2xl font-bold text-red-600">$500</div><div className="text-sm text-red-700">Rejected</div></div>
              </div>
            </div>
            <div className="space-y-4">
              <h4 className="text-sm font-medium text-gray-700">Status Distribution</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between"><div className="flex items-center space-x-2"><div className="w-3 h-3 bg-green-500 rounded-full"></div><span className="text-sm text-gray-600">Settled</span></div><span className="text-sm font-medium">75%</span></div>
                <div className="w-full bg-gray-200 rounded-full h-2"><div className="bg-green-500 h-2 rounded-full" style={{ width: '75%' }}></div></div>
                <div className="flex items-center justify-between"><div className="flex items-center space-x-2"><div className="w-3 h-3 bg-orange-500 rounded-full"></div><span className="text-sm text-gray-600">Pending</span></div><span className="text-sm font-medium">15%</span></div>
                <div className="w-full bg-gray-200 rounded-full h-2"><div className="bg-orange-500 h-2 rounded-full" style={{ width: '15%' }}></div></div>
                <div className="flex items-center justify-between"><div className="flex items-center space-x-2"><div className="w-3 h-3 bg-red-500 rounded-full"></div><span className="text-sm text-gray-600">Rejected</span></div><span className="text-sm font-medium">10%</span></div>
                <div className="w-full bg-gray-200 rounded-full h-2"><div className="bg-red-500 h-2 rounded-full" style={{ width: '10%' }}></div></div>
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-gray-700">Quick Actions</h4>
              <div className="space-y-2">
                <a className="block" href="#" data-discover="true"><button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-2 text-sm w-full justify-start whitespace-nowrap "><i className="ri-add-line mr-2"></i>New Withdrawal</button></a>
                <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm w-full justify-start whitespace-nowrap "><i className="ri-download-line mr-2"></i>Download Statement</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WalletHistory
