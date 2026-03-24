import React from 'react'

const walletTransactionsExportRows = [
  { id: 'TXN-2025-001', date: '2025-01-07', time: '14:30', role: 'Buyer', service: 'hotels', title: 'Luxury Resort Package - Maldives', agency: 'Paradise Travel Co.', escrow: 'ESC-2025-001', amount: '-$2,400', status: 'Escrow Active' },
  { id: 'TXN-2025-002', date: '2025-01-06', time: '09:15', role: 'Seller', service: 'flights', title: 'Business Class - NYC to London', agency: 'Global Airways Ltd.', escrow: 'ESC-2025-002', amount: '+$3,200', status: 'Released' },
  { id: 'TXN-2025-003', date: '2025-01-05', time: '16:45', role: 'Buyer', service: 'transfers', title: 'Airport Transfer - Premium Service', agency: 'Elite Transport', escrow: '-', amount: '-$150', status: 'Released' },
  { id: 'TXN-2025-004', date: '2025-01-04', time: '11:20', role: 'Seller', service: 'sightseeing', title: 'City Tour Package - Paris', agency: 'Paris Explorer Co.', escrow: '-', amount: '+$480', status: 'Released' },
  { id: 'TXN-2025-005', date: '2025-01-03', time: '13:10', role: 'Buyer', service: 'flights', title: 'Flight Booking - Dubai (Economy)', agency: 'Emirates', escrow: '-', amount: '-$420', status: 'Released' },
  { id: 'TXN-2025-006', date: '2025-01-02', time: '10:05', role: 'Seller', service: 'hotels', title: 'Boutique Hotel - Bali (3 nights)', agency: 'Bali DMC', escrow: 'ESC-2025-006', amount: '+$650', status: 'Escrow Active' },
  { id: 'TXN-2025-007', date: '2025-01-01', time: '08:40', role: 'Buyer', service: 'sightseeing', title: 'Museum Pass - Rome', agency: 'Rome Tickets', escrow: '-', amount: '-$75', status: 'Released' },
  { id: 'TXN-2024-342', date: '2024-12-30', time: '10:15', role: 'Seller', service: 'transfers', title: 'Luxury Car Service - London', agency: 'Premium Rides UK', escrow: 'ESC-2024-342', amount: '+$280', status: 'Released' },
];

const runWalletCsvWorker = (rows) => {
  const workerSource = `
    const csvEscape = (value) => {
      const str = String(value ?? "");
      return "\\"" + str.replace(/"/g, "\\"\\"") + "\\"" ;
    };

    self.onmessage = (event) => {
      const data = event.data || {};
      const rows = Array.isArray(data.rows) ? data.rows : [];
      const header = ["id","date","time","role","service","title","agency","escrow","amount","status"];
      const csvRows = rows.map((r) => ([
        r.id, r.date, r.time, r.role, r.service, r.title, r.agency, r.escrow, r.amount, r.status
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

function WalletTransactions() {
  const handleExportCsv = async () => {
    try {
      const { csv } = await runWalletCsvWorker(walletTransactionsExportRows);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'wallet-transactions.csv';
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed', err);
      alert('Export failed. Please try again.');
    }
  };

  return (
    <div>
      <div className="flex gap-3">
        <div className="flex-1">
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="flex items-center justify-between p-3 border-b border-gray-200 sticky top-0 z-10 bg-white">
              <h3 className="text-base font-semibold text-gray-900">Transactions</h3>
              <div className="flex items-center space-x-3">
                <button onClick={handleExportCsv} type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm  "><i className="ri-file-excel-line mr-2"></i>Export CSV</button>
                <button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm  "><i className="ri-file-pdf-line mr-2"></i>Export PDF</button>
                <button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm  "><i className="ri-arrow-left-line mr-2"></i>Back to Profile Overview</button>
              </div>
            </div>
            <div className="bg-white border-b border-gray-200 px-4 py-2 sticky top-20 z-20">
              <div className="flex items-center space-x-4 flex-wrap gap-y-2">
                <div className="flex items-center space-x-2">
                  <label className="text-sm font-medium text-gray-700">Role:</label>
                  <select className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500" defaultValue="both">
                    <option value="both">Both</option>
                    <option value="buyer">Buyer</option>
                    <option value="seller">Seller</option>
                  </select>
                </div>
                <div className="flex items-center space-x-2">
                  <label className="text-sm font-medium text-gray-700">Status:</label>
                  <select className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500" defaultValue="all">
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="escrow-active">Escrow Active</option>
                    <option value="released">Released</option>
                    <option value="refunded">Refunded</option>
                    <option value="failed">Failed</option>
                  </select>
                </div>
                <div className="flex items-center space-x-2">
                  <label className="text-sm font-medium text-gray-700">Service:</label>
                  <select className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500" defaultValue="all">
                    <option value="all">All Services</option>
                    <option value="hotels">Hotels</option>
                    <option value="flights">Flights</option>
                    <option value="transfers">Transfers</option>
                    <option value="sightseeing">Sightseeing</option>
                  </select>
                </div>
                <div className="flex items-center space-x-2 relative">
                  <label className="text-sm font-medium text-gray-700">Date:</label>
                  <button className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 flex items-center space-x-2"><span>All Dates</span><i className="ri-calendar-line text-gray-400"></i></button>
                </div>
                <div className="flex items-center space-x-2">
                  <label className="text-sm font-medium text-gray-700">Agency:</label>
                  <div className="relative">
                    <input placeholder="Search agency..." className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 pl-8 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 w-40" type="text" />
                    <i className="ri-search-line text-gray-400 absolute left-2.5 top-1/2 transform -translate-y-1/2 text-sm"></i>
                  </div>
                </div>
                <button className="text-sm text-orange-600 hover:text-orange-700 font-medium px-3 py-1.5 rounded-md hover:bg-orange-50 transition-colors whitespace-nowrap">Reset Filters</button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs divide-y divide-gray-200 rounded-lg">
                <thead className="bg-gray-50 text-[11px]">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Transaction ID</th>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Date &amp; Time</th>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Role</th>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Service Type</th>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Inventory Title</th>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Counterparty Agency</th>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Escrow Ref</th>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  <tr className="hover:bg-gray-50 h-12">
                    <td className="px-4 py-2 whitespace-nowrap"><button className="text-sm font-medium text-orange-600 hover:text-orange-700 cursor-pointer">TXN-2025-001</button></td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900"><div><div className="font-medium">2025-01-07</div><div className="text-gray-500">14:30</div></div></td>
                    <td className="px-4 py-2 whitespace-nowrap"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">Buyer</span></td>
                    <td className="px-4 py-2 whitespace-nowrap"><div className="flex items-center space-x-2"><i className="ri-hotel-line text-gray-400"></i><span className="text-sm text-gray-900 capitalize">hotels</span></div></td>
                    <td className="px-4 py-2 text-sm text-gray-900 max-w-xs truncate">Luxury Resort Package - Maldives</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">Paradise Travel Co.</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">ESC-2025-001</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm font-medium"><span className="text-red-600">-$2,400</span></td>
                    <td className="px-4 py-2 whitespace-nowrap"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">Escrow Active</span></td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500"><div className="flex items-center space-x-2"><button className="text-orange-600 hover:text-orange-700 cursor-pointer" title="View Details"><i className="ri-eye-line"></i></button><button className="text-gray-600 hover:text-gray-700 cursor-pointer" title="Download Receipt"><i className="ri-download-line"></i></button></div></td>
                  </tr>
                  <tr className="hover:bg-gray-50 h-12">
                    <td className="px-4 py-2 whitespace-nowrap"><button className="text-sm font-medium text-orange-600 hover:text-orange-700 cursor-pointer">TXN-2025-002</button></td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900"><div><div className="font-medium">2025-01-06</div><div className="text-gray-500">09:15</div></div></td>
                    <td className="px-4 py-2 whitespace-nowrap"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Seller</span></td>
                    <td className="px-4 py-2 whitespace-nowrap"><div className="flex items-center space-x-2"><i className="ri-plane-line text-gray-400"></i><span className="text-sm text-gray-900 capitalize">flights</span></div></td>
                    <td className="px-4 py-2 text-sm text-gray-900 max-w-xs truncate">Business Class - NYC to London</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">Global Airways Ltd.</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">ESC-2025-002</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm font-medium"><span className="text-green-600">+$3,200</span></td>
                    <td className="px-4 py-2 whitespace-nowrap"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Released</span></td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500"><div className="flex items-center space-x-2"><button className="text-orange-600 hover:text-orange-700 cursor-pointer" title="View Details"><i className="ri-eye-line"></i></button><button className="text-gray-600 hover:text-gray-700 cursor-pointer" title="Download Receipt"><i className="ri-download-line"></i></button></div></td>
                  </tr>
                  <tr className="hover:bg-gray-50 h-12">
                    <td className="px-4 py-2 whitespace-nowrap"><button className="text-sm font-medium text-orange-600 hover:text-orange-700 cursor-pointer">TXN-2025-003</button></td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900"><div><div className="font-medium">2025-01-05</div><div className="text-gray-500">16:45</div></div></td>
                    <td className="px-4 py-2 whitespace-nowrap"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">Buyer</span></td>
                    <td className="px-4 py-2 whitespace-nowrap"><div className="flex items-center space-x-2"><i className="ri-car-line text-gray-400"></i><span className="text-sm text-gray-900 capitalize">transfers</span></div></td>
                    <td className="px-4 py-2 text-sm text-gray-900 max-w-xs truncate">Airport Transfer - Premium Service</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">Elite Transport</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">-</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm font-medium"><span className="text-red-600">-$150</span></td>
                    <td className="px-4 py-2 whitespace-nowrap"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Released</span></td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500"><div className="flex items-center space-x-2"><button className="text-orange-600 hover:text-orange-700 cursor-pointer" title="View Details"><i className="ri-eye-line"></i></button><button className="text-gray-600 hover:text-gray-700 cursor-pointer" title="Download Receipt"><i className="ri-download-line"></i></button></div></td>
                  </tr>
                  <tr className="hover:bg-gray-50 h-12">
                    <td className="px-4 py-2 whitespace-nowrap"><button className="text-sm font-medium text-orange-600 hover:text-orange-700 cursor-pointer">TXN-2025-004</button></td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900"><div><div className="font-medium">2025-01-04</div><div className="text-gray-500">11:20</div></div></td>
                    <td className="px-4 py-2 whitespace-nowrap"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Seller</span></td>
                    <td className="px-4 py-2 whitespace-nowrap"><div className="flex items-center space-x-2"><i className="ri-camera-line text-gray-400"></i><span className="text-sm text-gray-900 capitalize">sightseeing</span></div></td>
                    <td className="px-4 py-2 text-sm text-gray-900 max-w-xs truncate">City Tour Package - Paris</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">European Adventures</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">ESC-2025-004</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm font-medium"><span className="text-green-600">+$890</span></td>
                    <td className="px-4 py-2 whitespace-nowrap"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">Pending</span></td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500"><div className="flex items-center space-x-2"><button className="text-orange-600 hover:text-orange-700 cursor-pointer" title="View Details"><i className="ri-eye-line"></i></button><button className="text-gray-600 hover:text-gray-700 cursor-pointer" title="Download Receipt"><i className="ri-download-line"></i></button></div></td>
                  </tr>
                  <tr className="hover:bg-gray-50 h-12">
                    <td className="px-4 py-2 whitespace-nowrap"><button className="text-sm font-medium text-orange-600 hover:text-orange-700 cursor-pointer">TXN-2025-005</button></td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900"><div><div className="font-medium">2025-01-03</div><div className="text-gray-500">13:10</div></div></td>
                    <td className="px-4 py-2 whitespace-nowrap"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">Buyer</span></td>
                    <td className="px-4 py-2 whitespace-nowrap"><div className="flex items-center space-x-2"><i className="ri-hotel-line text-gray-400"></i><span className="text-sm text-gray-900 capitalize">hotels</span></div></td>
                    <td className="px-4 py-2 text-sm text-gray-900 max-w-xs truncate">Boutique Hotel - Tokyo Downtown</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">Asia Pacific Travel</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">-</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm font-medium"><span className="text-red-600">-$1,800</span></td>
                    <td className="px-4 py-2 whitespace-nowrap"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Failed</span></td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500"><div className="flex items-center space-x-2"><button className="text-orange-600 hover:text-orange-700 cursor-pointer" title="View Details"><i className="ri-eye-line"></i></button><button className="text-gray-600 hover:text-gray-700 cursor-pointer" title="Download Receipt"><i className="ri-download-line"></i></button></div></td>
                  </tr>
                  <tr className="hover:bg-gray-50 h-12">
                    <td className="px-4 py-2 whitespace-nowrap"><button className="text-sm font-medium text-orange-600 hover:text-orange-700 cursor-pointer">TXN-2025-006</button></td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900"><div><div className="font-medium">2025-01-02</div><div className="text-gray-500">08:30</div></div></td>
                    <td className="px-4 py-2 whitespace-nowrap"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Seller</span></td>
                    <td className="px-4 py-2 whitespace-nowrap"><div className="flex items-center space-x-2"><i className="ri-plane-line text-gray-400"></i><span className="text-sm text-gray-900 capitalize">flights</span></div></td>
                    <td className="px-4 py-2 text-sm text-gray-900 max-w-xs truncate">Economy Class - Dubai to Mumbai</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">Middle East Airlines</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">ESC-2025-006</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm font-medium"><span className="text-green-600">+$650</span></td>
                    <td className="px-4 py-2 whitespace-nowrap"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">Refunded</span></td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500"><div className="flex items-center space-x-2"><button className="text-orange-600 hover:text-orange-700 cursor-pointer" title="View Details"><i className="ri-eye-line"></i></button><button className="text-gray-600 hover:text-gray-700 cursor-pointer" title="Download Receipt"><i className="ri-download-line"></i></button></div></td>
                  </tr>
                  <tr className="hover:bg-gray-50 h-12">
                    <td className="px-4 py-2 whitespace-nowrap"><button className="text-sm font-medium text-orange-600 hover:text-orange-700 cursor-pointer">TXN-2025-007</button></td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900"><div><div className="font-medium">2025-01-01</div><div className="text-gray-500">15:45</div></div></td>
                    <td className="px-4 py-2 whitespace-nowrap"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">Buyer</span></td>
                    <td className="px-4 py-2 whitespace-nowrap"><div className="flex items-center space-x-2"><i className="ri-camera-line text-gray-400"></i><span className="text-sm text-gray-900 capitalize">sightseeing</span></div></td>
                    <td className="px-4 py-2 text-sm text-gray-900 max-w-xs truncate">Wine Tasting Tour - Tuscany</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">Italian Experiences</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">-</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm font-medium"><span className="text-red-600">-$420</span></td>
                    <td className="px-4 py-2 whitespace-nowrap"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Released</span></td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500"><div className="flex items-center space-x-2"><button className="text-orange-600 hover:text-orange-700 cursor-pointer" title="View Details"><i className="ri-eye-line"></i></button><button className="text-gray-600 hover:text-gray-700 cursor-pointer" title="Download Receipt"><i className="ri-download-line"></i></button></div></td>
                  </tr>
                  <tr className="hover:bg-gray-50 h-12">
                    <td className="px-4 py-2 whitespace-nowrap"><button className="text-sm font-medium text-orange-600 hover:text-orange-700 cursor-pointer">TXN-2024-342</button></td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900"><div><div className="font-medium">2024-12-30</div><div className="text-gray-500">10:15</div></div></td>
                    <td className="px-4 py-2 whitespace-nowrap"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Seller</span></td>
                    <td className="px-4 py-2 whitespace-nowrap"><div className="flex items-center space-x-2"><i className="ri-car-line text-gray-400"></i><span className="text-sm text-gray-900 capitalize">transfers</span></div></td>
                    <td className="px-4 py-2 text-sm text-gray-900 max-w-xs truncate">Luxury Car Service - London</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">Premium Rides UK</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">ESC-2024-342</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm font-medium"><span className="text-green-600">+$280</span></td>
                    <td className="px-4 py-2 whitespace-nowrap"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Released</span></td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500"><div className="flex items-center space-x-2"><button className="text-orange-600 hover:text-orange-700 cursor-pointer" title="View Details"><i className="ri-eye-line"></i></button><button className="text-gray-600 hover:text-gray-700 cursor-pointer" title="Download Receipt"><i className="ri-download-line"></i></button></div></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="bg-white border-t border-gray-200 px-6 py-4 sticky bottom-0">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">Showing 1–8 of 8 transactions</div>
                <div className="flex items-center space-x-2">
                  <button disabled className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"><i className="ri-arrow-left-line mr-1"></i>Prev</button>
                  <div className="flex items-center space-x-1">
                    <div><button className="px-3 py-2 text-sm font-medium rounded-md bg-orange-600 text-white">1</button></div>
                  </div>
                  <button disabled className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap">Next<i className="ri-arrow-right-line ml-1"></i></button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="w-120 bg-white border-l border-gray-200 p-3 space-y-3 rounded-lg sticky top-32">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Quick Insights</h3>
          <div className="space-y-4 mb-6">
              <div className="text-sm">
                <div className="text-gray-600 mb-1">Last 30 days</div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center"><span className="text-sm text-gray-600">Total as Buyer:</span><span className="text-sm font-semibold text-red-600">$12,400</span></div>
                <div className="flex justify-between items-center"><span className="text-sm text-gray-600">Total as Seller:</span><span className="text-sm font-semibold text-green-600">$18,900</span></div>
                <div className="flex justify-between items-center"><span className="text-sm text-gray-600">Net Escrow Volume:</span><span className="text-sm font-semibold text-gray-900">$7,200</span></div>
              </div>
            </div>
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-900 mb-3">Role Distribution</h4>
              <div className="relative w-32 h-32 mx-auto">
                <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 36 36">
                  <path d="M18 2.0845
                a 15.9155 15.9155 0 0 1 0 31.831
                a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#e5e7eb" strokeWidth="3"></path>
                  <path d="M18 2.0845
                a 15.9155 15.9155 0 0 1 0 31.831
                a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#10b981" strokeWidth="3" strokeDasharray="59, 100"></path>
                  <path d="M18 2.0845
                a 15.9155 15.9155 0 0 1 0 31.831
                a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#3b82f6" strokeWidth="3" strokeDasharray="41, 100" strokeDashoffset="-59"></path>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center"><div className="text-xs text-gray-600">Total</div><div className="text-sm font-semibold">$31,300</div></div>
                </div>
              </div>
              <div className="flex justify-center space-x-4 mt-3">
                <div className="flex items-center space-x-1"><div className="w-3 h-3 bg-green-500 rounded-full"></div><span className="text-xs text-gray-600">Seller (59%)</span></div>
                <div className="flex items-center space-x-1"><div className="w-3 h-3 bg-blue-500 rounded-full"></div><span className="text-xs text-gray-600">Buyer (41%)</span></div>
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-gray-900">Quick Links</h4>
              <div className="space-y-2">
                <button className="w-full text-left text-sm text-orange-600 hover:text-orange-700 hover:bg-orange-50 px-3 py-2 rounded-md transition-colors whitespace-nowrap">Wallet Escrow Holds</button>
                <button className="w-full text-left text-sm text-orange-600 hover:text-orange-700 hover:bg-orange-50 px-3 py-2 rounded-md transition-colors whitespace-nowrap">Wallet Transaction History</button>
              </div>
            </div>
          </div>
      </div>
      <footer className="bg-white border-t border-gray-200 px-6 py-4 mt-8 rounded-lg">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">Agent Ref ID: <span className="font-mono font-medium">AGT-2025-0045</span></div>
          <div className="flex items-center space-x-4">
            <button className="text-sm text-orange-600 hover:text-orange-700 font-medium whitespace-nowrap">Export</button>
            <span className="text-gray-300">|</span>
            <button className="text-sm text-orange-600 hover:text-orange-700 font-medium whitespace-nowrap">Back</button>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default WalletTransactions
