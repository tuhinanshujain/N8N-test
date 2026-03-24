import React from 'react'

function Bookings() {
  return (
    <main className="p-6">
      <div className="mb-6">
        <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
          <div className="flex items-center space-x-2"><span className="text-gray-900 font-medium">Home</span><i className="ri-arrow-right-s-line"></i></div>
          <div className="flex items-center space-x-2"><span className="text-gray-900 font-medium">Operation</span><i className="ri-arrow-right-s-line"></i></div>
          <div className="flex items-center space-x-2"><span className="text-gray-900 font-medium">Service Bookings</span></div>
        </nav>
        <div className="flex items-center justify-between mt-4">
    <div>
            <h1 className="text-2xl font-bold text-gray-900">Service Bookings</h1>
            <p className="text-gray-600 mt-1">Manage all your service bookings and reservations</p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="flex bg-white rounded-lg border border-gray-200 p-1">
              <button className="px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap bg-orange-500 text-white shadow-sm"><i className="ri-table-line mr-2"></i>Table View</button>
              <button className="px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap text-gray-600 hover:text-orange-600"><i className="ri-calendar-line mr-2"></i>Calendar View</button>
            </div>
            <button className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors font-medium whitespace-nowrap"><i className="ri-add-line mr-2"></i>New Booking</button>
            <button className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors font-medium whitespace-nowrap"><i className="ri-download-line mr-2"></i>Export</button>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-blue-100 text-blue-600"><i className="ri-calendar-check-line text-lg"></i></div>
            <span className="text-xs font-medium px-2 py-1 rounded-full bg-green-100 text-green-800"><i className="ri-arrow-up-line mr-1"></i>+12.5%</span>
          </div>
          <div><h3 className="text-2xl font-bold text-gray-900 mb-1">1,247</h3><p className="text-sm text-gray-600">Total Bookings</p></div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-green-100 text-green-600"><i className="ri-check-double-line text-lg"></i></div>
            <span className="text-xs font-medium px-2 py-1 rounded-full bg-green-100 text-green-800"><i className="ri-arrow-up-line mr-1"></i>+8.2%</span>
          </div>
          <div><h3 className="text-2xl font-bold text-gray-900 mb-1">23</h3><p className="text-sm text-gray-600">Confirmed Today</p></div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-yellow-100 text-yellow-600"><i className="ri-time-line text-lg"></i></div>
            <span className="text-xs font-medium px-2 py-1 rounded-full bg-red-100 text-red-800"><i className="ri-arrow-down-line mr-1"></i>-3.1%</span>
          </div>
          <div><h3 className="text-2xl font-bold text-gray-900 mb-1">15</h3><p className="text-sm text-gray-600">Pending Confirmation</p></div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-purple-100 text-purple-600"><i className="ri-money-dollar-circle-line text-lg"></i></div>
            <span className="text-xs font-medium px-2 py-1 rounded-full bg-green-100 text-green-800"><i className="ri-arrow-up-line mr-1"></i>+18.7%</span>
          </div>
          <div><h3 className="text-2xl font-bold text-gray-900 mb-1">$284,750</h3><p className="text-sm text-gray-600">Revenue This Month</p></div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-red-100 text-red-600"><i className="ri-close-circle-line text-lg"></i></div>
            <span className="text-xs font-medium px-2 py-1 rounded-full bg-red-100 text-red-800"><i className="ri-arrow-down-line mr-1"></i>-0.5%</span>
          </div>
          <div><h3 className="text-2xl font-bold text-gray-900 mb-1">2.3%</h3><p className="text-sm text-gray-600">Cancellation Rate</p></div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-indigo-100 text-indigo-600"><i className="ri-bar-chart-line text-lg"></i></div>
            <span className="text-xs font-medium px-2 py-1 rounded-full bg-green-100 text-green-800"><i className="ri-arrow-up-line mr-1"></i>+5.4%</span>
          </div>
          <div><h3 className="text-2xl font-bold text-gray-900 mb-1">$1,850</h3><p className="text-sm text-gray-600">Average Booking Value</p></div>
        </div>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center space-x-2"><i className="ri-filter-line text-gray-500"></i><span className="text-sm font-medium text-gray-700">Filters:</span></div>
            <div className="flex items-center space-x-2">
              <label className="text-sm text-gray-600">Status:</label>
              <select className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent" defaultValue="all">
                <option value="all">All Status</option>
                <option value="confirmed">Confirmed</option>
                <option value="pending">Pending</option>
                <option value="cancelled">Cancelled</option>
                <option value="completed">Completed</option>
                <option value="no-show">No Show</option>
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <label className="text-sm text-gray-600">Service:</label>
              <select className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent" defaultValue="all">
                <option value="all">All Services</option>
                <option value="hotel">Hotels</option>
                <option value="flight">Flights</option>
                <option value="transfer">Transfers</option>
                <option value="tour">Tours &amp; Activities</option>
                <option value="car-rental">Car Rental</option>
                <option value="cruise">Cruises</option>
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <label className="text-sm text-gray-600">Date:</label>
              <select className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent" defaultValue="all">
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="quarter">This Quarter</option>
                <option value="custom">Custom Range</option>
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <input placeholder="Search client..." className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 w-40 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent" type="text" />
            </div>
            <button className="text-sm text-orange-600 hover:text-orange-700 font-medium whitespace-nowrap"><i className="ri-arrow-down-s-line mr-1"></i>Advanced</button>
            <button className="text-sm text-gray-500 hover:text-gray-700 whitespace-nowrap"><i className="ri-refresh-line mr-1"></i>Reset</button>
          </div>
        </div>
        <div className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="w-12 px-4 py-3"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" /></th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Booking ID</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Service</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Client</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Supplier</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Dates</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" /></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">BK-2024-001</div><div className="text-xs text-gray-500">2024-01-20</div></td>
                  <td className="px-4 py-3"><div className="flex items-center"><div className="w-8 h-8 flex items-center justify-center bg-orange-100 rounded-lg mr-3"><i className="ri-hotel-line text-orange-600 text-sm"></i></div><div><div className="text-sm font-medium text-gray-900">Grand Hyatt Singapore</div><div className="text-xs text-gray-500 capitalize">hotel</div></div></div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">Sarah Johnson</div><div className="text-xs text-gray-500">sarah.johnson@email.com</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">Hyatt Hotels</div><div className="text-xs text-gray-500">Ref: HYT-SG-789</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">2024-02-15</div><div className="text-xs text-gray-500">to 2024-02-18</div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">$1,250</div><div className="text-xs text-gray-500">USD</div></td>
                  <td className="px-4 py-3"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"><i className="ri-check-line mr-1"></i>Confirmed</span></td>
                  <td className="px-4 py-3"><div className="flex items-center space-x-2"><button className="text-gray-400 hover:text-orange-600 transition-colors"><i className="ri-eye-line text-sm"></i></button><button className="text-gray-400 hover:text-blue-600 transition-colors"><i className="ri-edit-line text-sm"></i></button><button className="text-gray-400 hover:text-green-600 transition-colors"><i className="ri-mail-line text-sm"></i></button><button className="text-gray-400 hover:text-red-600 transition-colors"><i className="ri-more-2-line text-sm"></i></button></div></td>
                </tr>
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" /></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">BK-2024-002</div><div className="text-xs text-gray-500">2024-01-18</div></td>
                  <td className="px-4 py-3"><div className="flex items-center"><div className="w-8 h-8 flex items-center justify-center bg-orange-100 rounded-lg mr-3"><i className="ri-plane-line text-orange-600 text-sm"></i></div><div><div className="text-sm font-medium text-gray-900">Singapore Airlines SQ315</div><div className="text-xs text-gray-500 capitalize">flight</div></div></div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">Michael Chen</div><div className="text-xs text-gray-500">michael.chen@email.com</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">Singapore Airlines</div><div className="text-xs text-gray-500">Ref: SIA-315-456</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">2024-02-10</div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">$850</div><div className="text-xs text-gray-500">USD</div></td>
                  <td className="px-4 py-3"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800"><i className="ri-time-line mr-1"></i>Pending</span></td>
                  <td className="px-4 py-3"><div className="flex items-center space-x-2"><button className="text-gray-400 hover:text-orange-600 transition-colors"><i className="ri-eye-line text-sm"></i></button><button className="text-gray-400 hover:text-blue-600 transition-colors"><i className="ri-edit-line text-sm"></i></button><button className="text-gray-400 hover:text-green-600 transition-colors"><i className="ri-mail-line text-sm"></i></button><button className="text-gray-400 hover:text-red-600 transition-colors"><i className="ri-more-2-line text-sm"></i></button></div></td>
                </tr>
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" /></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">BK-2024-003</div><div className="text-xs text-gray-500">2024-01-22</div></td>
                  <td className="px-4 py-3"><div className="flex items-center"><div className="w-8 h-8 flex items-center justify-center bg-orange-100 rounded-lg mr-3"><i className="ri-car-line text-orange-600 text-sm"></i></div><div><div className="text-sm font-medium text-gray-900">Private Airport Transfer</div><div className="text-xs text-gray-500 capitalize">transfer</div></div></div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">Emma Wilson</div><div className="text-xs text-gray-500">emma.wilson@email.com</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">Premium Transfers</div><div className="text-xs text-gray-500">Ref: PT-SG-123</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">2024-02-12</div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">$120</div><div className="text-xs text-gray-500">USD</div></td>
                  <td className="px-4 py-3"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"><i className="ri-check-line mr-1"></i>Confirmed</span></td>
                  <td className="px-4 py-3"><div className="flex items-center space-x-2"><button className="text-gray-400 hover:text-orange-600 transition-colors"><i className="ri-eye-line text-sm"></i></button><button className="text-gray-400 hover:text-blue-600 transition-colors"><i className="ri-edit-line text-sm"></i></button><button className="text-gray-400 hover:text-green-600 transition-colors"><i className="ri-mail-line text-sm"></i></button><button className="text-gray-400 hover:text-red-600 transition-colors"><i className="ri-more-2-line text-sm"></i></button></div></td>
                </tr>
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" /></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">BK-2024-004</div><div className="text-xs text-gray-500">2024-01-25</div></td>
                  <td className="px-4 py-3"><div className="flex items-center"><div className="w-8 h-8 flex items-center justify-center bg-orange-100 rounded-lg mr-3"><i className="ri-map-pin-line text-orange-600 text-sm"></i></div><div><div className="text-sm font-medium text-gray-900">Gardens by the Bay Tour</div><div className="text-xs text-gray-500 capitalize">tour</div></div></div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">David Rodriguez</div><div className="text-xs text-gray-500">david.rodriguez@email.com</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">Singapore Tours</div><div className="text-xs text-gray-500">Ref: ST-GBB-789</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">2024-02-16</div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">$85</div><div className="text-xs text-gray-500">USD</div></td>
                  <td className="px-4 py-3"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"><i className="ri-check-line mr-1"></i>Confirmed</span></td>
                  <td className="px-4 py-3"><div className="flex items-center space-x-2"><button className="text-gray-400 hover:text-orange-600 transition-colors"><i className="ri-eye-line text-sm"></i></button><button className="text-gray-400 hover:text-blue-600 transition-colors"><i className="ri-edit-line text-sm"></i></button><button className="text-gray-400 hover:text-green-600 transition-colors"><i className="ri-mail-line text-sm"></i></button><button className="text-gray-400 hover:text-red-600 transition-colors"><i className="ri-more-2-line text-sm"></i></button></div></td>
                </tr>
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" /></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">BK-2024-005</div><div className="text-xs text-gray-500">2024-01-28</div></td>
                  <td className="px-4 py-3"><div className="flex items-center"><div className="w-8 h-8 flex items-center justify-center bg-orange-100 rounded-lg mr-3"><i className="ri-hotel-line text-orange-600 text-sm"></i></div><div><div className="text-sm font-medium text-gray-900">Marina Bay Sands</div><div className="text-xs text-gray-500 capitalize">hotel</div></div></div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">Lisa Thompson</div><div className="text-xs text-gray-500">lisa.thompson@email.com</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">Sands Hotels</div><div className="text-xs text-gray-500">Ref: MBS-SG-456</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">2024-02-20</div><div className="text-xs text-gray-500">to 2024-02-23</div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">$2,100</div><div className="text-xs text-gray-500">USD</div></td>
                  <td className="px-4 py-3"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800"><i className="ri-time-line mr-1"></i>Pending</span></td>
                  <td className="px-4 py-3"><div className="flex items-center space-x-2"><button className="text-gray-400 hover:text-orange-600 transition-colors"><i className="ri-eye-line text-sm"></i></button><button className="text-gray-400 hover:text-blue-600 transition-colors"><i className="ri-edit-line text-sm"></i></button><button className="text-gray-400 hover:text-green-600 transition-colors"><i className="ri-mail-line text-sm"></i></button><button className="text-gray-400 hover:text-red-600 transition-colors"><i className="ri-more-2-line text-sm"></i></button></div></td>
                </tr>
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" /></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">BK-2024-006</div><div className="text-xs text-gray-500">2024-01-30</div></td>
                  <td className="px-4 py-3"><div className="flex items-center"><div className="w-8 h-8 flex items-center justify-center bg-orange-100 rounded-lg mr-3"><i className="ri-car-line text-orange-600 text-sm"></i></div><div><div className="text-sm font-medium text-gray-900">BMW 5 Series Rental</div><div className="text-xs text-gray-500 capitalize">car-rental</div></div></div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">James Anderson</div><div className="text-xs text-gray-500">james.anderson@email.com</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">Luxury Car Rentals</div><div className="text-xs text-gray-500">Ref: LCR-BMW-789</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">2024-02-14</div><div className="text-xs text-gray-500">to 2024-02-17</div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">$450</div><div className="text-xs text-gray-500">USD</div></td>
                  <td className="px-4 py-3"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"><i className="ri-check-line mr-1"></i>Confirmed</span></td>
                  <td className="px-4 py-3"><div className="flex items-center space-x-2"><button className="text-gray-400 hover:text-orange-600 transition-colors"><i className="ri-eye-line text-sm"></i></button><button className="text-gray-400 hover:text-blue-600 transition-colors"><i className="ri-edit-line text-sm"></i></button><button className="text-gray-400 hover:text-green-600 transition-colors"><i className="ri-mail-line text-sm"></i></button><button className="text-gray-400 hover:text-red-600 transition-colors"><i className="ri-more-2-line text-sm"></i></button></div></td>
                </tr>
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" /></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">BK-2024-007</div><div className="text-xs text-gray-500">2024-02-01</div></td>
                  <td className="px-4 py-3"><div className="flex items-center"><div className="w-8 h-8 flex items-center justify-center bg-orange-100 rounded-lg mr-3"><i className="ri-ship-line text-orange-600 text-sm"></i></div><div><div className="text-sm font-medium text-gray-900">Royal Caribbean Cruise</div><div className="text-xs text-gray-500 capitalize">cruise</div></div></div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">Maria Garcia</div><div className="text-xs text-gray-500">maria.garcia@email.com</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">Royal Caribbean</div><div className="text-xs text-gray-500">Ref: RC-ASIA-123</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">2024-03-01</div><div className="text-xs text-gray-500">to 2024-03-07</div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">$3,200</div><div className="text-xs text-gray-500">USD</div></td>
                  <td className="px-4 py-3"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"><i className="ri-check-line mr-1"></i>Confirmed</span></td>
                  <td className="px-4 py-3"><div className="flex items-center space-x-2"><button className="text-gray-400 hover:text-orange-600 transition-colors"><i className="ri-eye-line text-sm"></i></button><button className="text-gray-400 hover:text-blue-600 transition-colors"><i className="ri-edit-line text-sm"></i></button><button className="text-gray-400 hover:text-green-600 transition-colors"><i className="ri-mail-line text-sm"></i></button><button className="text-gray-400 hover:text-red-600 transition-colors"><i className="ri-more-2-line text-sm"></i></button></div></td>
                </tr>
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" /></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">BK-2024-008</div><div className="text-xs text-gray-500">2024-02-02</div></td>
                  <td className="px-4 py-3"><div className="flex items-center"><div className="w-8 h-8 flex items-center justify-center bg-orange-100 rounded-lg mr-3"><i className="ri-plane-line text-orange-600 text-sm"></i></div><div><div className="text-sm font-medium text-gray-900">Cathay Pacific CX715</div><div className="text-xs text-gray-500 capitalize">flight</div></div></div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">Robert Kim</div><div className="text-xs text-gray-500">robert.kim@email.com</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">Cathay Pacific</div><div className="text-xs text-gray-500">Ref: CX-715-890</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">2024-02-25</div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">$920</div><div className="text-xs text-gray-500">USD</div></td>
                  <td className="px-4 py-3"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800"><i className="ri-close-line mr-1"></i>Cancelled</span></td>
                  <td className="px-4 py-3"><div className="flex items-center space-x-2"><button className="text-gray-400 hover:text-orange-600 transition-colors"><i className="ri-eye-line text-sm"></i></button><button className="text-gray-400 hover:text-blue-600 transition-colors"><i className="ri-edit-line text-sm"></i></button><button className="text-gray-400 hover:text-green-600 transition-colors"><i className="ri-mail-line text-sm"></i></button><button className="text-gray-400 hover:text-red-600 transition-colors"><i className="ri-more-2-line text-sm"></i></button></div></td>
                </tr>
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" /></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">BK-2024-009</div><div className="text-xs text-gray-500">2024-02-03</div></td>
                  <td className="px-4 py-3"><div className="flex items-center"><div className="w-8 h-8 flex items-center justify-center bg-orange-100 rounded-lg mr-3"><i className="ri-map-pin-line text-orange-600 text-sm"></i></div><div><div className="text-sm font-medium text-gray-900">Sentosa Island Tour</div><div className="text-xs text-gray-500 capitalize">tour</div></div></div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">Jennifer Lee</div><div className="text-xs text-gray-500">jennifer.lee@email.com</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">Island Adventures</div><div className="text-xs text-gray-500">Ref: IA-SEN-456</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">2024-02-18</div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">$150</div><div className="text-xs text-gray-500">USD</div></td>
                  <td className="px-4 py-3"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"><i className="ri-check-double-line mr-1"></i>Completed</span></td>
                  <td className="px-4 py-3"><div className="flex items-center space-x-2"><button className="text-gray-400 hover:text-orange-600 transition-colors"><i className="ri-eye-line text-sm"></i></button><button className="text-gray-400 hover:text-blue-600 transition-colors"><i className="ri-edit-line text-sm"></i></button><button className="text-gray-400 hover:text-green-600 transition-colors"><i className="ri-mail-line text-sm"></i></button><button className="text-gray-400 hover:text-red-600 transition-colors"><i className="ri-more-2-line text-sm"></i></button></div></td>
                </tr>
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" /></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">BK-2024-010</div><div className="text-xs text-gray-500">2024-02-05</div></td>
                  <td className="px-4 py-3"><div className="flex items-center"><div className="w-8 h-8 flex items-center justify-center bg-orange-100 rounded-lg mr-3"><i className="ri-hotel-line text-orange-600 text-sm"></i></div><div><div className="text-sm font-medium text-gray-900">Raffles Hotel Singapore</div><div className="text-xs text-gray-500 capitalize">hotel</div></div></div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">Thomas Brown</div><div className="text-xs text-gray-500">thomas.brown@email.com</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">Raffles Hotels</div><div className="text-xs text-gray-500">Ref: RAF-SG-123</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">2024-02-28</div><div className="text-xs text-gray-500">to 2024-03-03</div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">$1,800</div><div className="text-xs text-gray-500">USD</div></td>
                  <td className="px-4 py-3"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800"><i className="ri-time-line mr-1"></i>Pending</span></td>
                  <td className="px-4 py-3"><div className="flex items-center space-x-2"><button className="text-gray-400 hover:text-orange-600 transition-colors"><i className="ri-eye-line text-sm"></i></button><button className="text-gray-400 hover:text-blue-600 transition-colors"><i className="ri-edit-line text-sm"></i></button><button className="text-gray-400 hover:text-green-600 transition-colors"><i className="ri-mail-line text_sm"></i></button><button className="text-gray-400 hover:text-red-600 transition-colors"><i className="ri-more-2-line text-sm"></i></button></div></td>
                </tr>
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" /></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">BK-2024-011</div><div className="text-xs text-gray-500">2024-02-06</div></td>
                  <td className="px-4 py-3"><div className="flex items-center"><div className="w-8 h-8 flex items_center justify-center bg-orange-100 rounded-lg mr-3"><i className="ri-map-pin-line text-orange-600 text-sm"></i></div><div><div className="text-sm font-medium text-gray-900">Singapore Flyer Experience</div><div className="text-xs text-gray-500 capitalize">tour</div></div></div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">Amanda Davis</div><div className="text-xs text-gray-500">amanda.davis@email.com</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">Singapore Attractions</div><div className="text-xs text-gray-500">Ref: SA-FLY-789</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">2024-02-22</div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">$65</div><div className="text-xs text-gray-500">USD</div></td>
                  <td className="px-4 py-3"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"><i className="ri-check-line mr-1"></i>Confirmed</span></td>
                  <td className="px-4 py-3"><div className="flex items-center space-x-2"><button className="text-gray-400 hover:text-orange-600 transition-colors"><i className="ri-eye-line text-sm"></i></button><button className="text-gray-400 hover:text-blue-600 transition-colors"><i className="ri-edit-line text-sm"></i></button><button className="text-gray-400 hover:text-green-600 transition-colors"><i className="ri-mail-line text-sm"></i></button><button className="text-gray-400 hover:text-red-600 transition-colors"><i className="ri-more-2-line text-sm"></i></button></div></td>
                </tr>
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" /></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">BK-2024-012</div><div className="text-xs text-gray-500">2024-02-08</div></td>
                  <td className="px-4 py-3"><div className="flex items-center"><div className="w-8 h-8 flex items-center justify-center bg-orange-100 rounded-lg mr-3"><i className="ri-plane-line text-orange-600 text-sm"></i></div><div><div className="text-sm font-medium text-gray-900">Emirates EK354</div><div className="text-xs text-gray-500 capitalize">flight</div></div></div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">Christopher Wilson</div><div className="text-xs text-gray-500">christopher.wilson@email.com</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">Emirates Airlines</div><div className="text-xs text-gray-500">Ref: EK-354-567</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">2024-03-05</div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">$1,150</div><div className="text-xs text-gray-500">USD</div></td>
                  <td className="px-4 py-3"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"><i className="ri-check-line mr-1"></i>Confirmed</span></td>
                  <td className="px-4 py-3"><div className="flex items-center space-x-2"><button className="text-gray-400 hover:text-orange-600 transition-colors"><i className="ri-eye-line text-sm"></i></button><button className="text-gray-400 hover:text-blue-600 transition-colors"><i className="ri-edit-line text-sm"></i></button><button className="text-gray-400 hover:text-green-600 transition-colors"><i className="ri-mail-line text-sm"></i></button><button className="text-gray-400 hover:text-red-600 transition-colors"><i className="ri-more-2-line text-sm"></i></button></div></td>
                </tr>
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" /></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">BK-2024-013</div><div className="text-xs text-gray-500">2024-02-10</div></td>
                  <td className="px-4 py-3"><div className="flex items-center"><div className="w-8 h-8 flex items-center justify-center bg-orange-100 rounded-lg mr-3"><i className="ri-ship-line text-orange-600 text-sm"></i></div><div><div className="text_sm font-medium text-gray-900">Luxury Yacht Charter</div><div className="text-xs text-gray-500 capitalize">cruise</div></div></div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">Michelle Taylor</div><div className="text-xs text-gray-500">michelle.taylor@email.com</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">Singapore Yachts</div><div className="text-xs text-gray-500">Ref: SY-LUX-456</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">2024-03-10</div><div className="text-xs text-gray-500">to 2024-03-12</div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">$2,800</div><div className="text-xs text-gray-500">USD</div></td>
                  <td className="px-4 py-3"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800"><i className="ri-time-line mr-1"></i>Pending</span></td>
                  <td className="px-4 py-3"><div className="flex items-center space-x-2"><button className="text-gray-400 hover:text-orange-600 transition-colors"><i className="ri-eye-line text-sm"></i></button><button className="text-gray-400 hover:text-blue-600 transition-colors"><i className="ri-edit-line text-sm"></i></button><button className="text-gray-400 hover:text-green-600 transition-colors"><i className="ri-mail-line text-sm"></i></button><button className="text-gray-400 hover:text-red-600 transition-colors"><i className="ri-more-2-line text-sm"></i></button></div></td>
                </tr>
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" /></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">BK-2024-014</div><div className="text-xs text-gray-500">2024-02-12</div></td>
                  <td className="px-4 py-3"><div className="flex items-center"><div className="w-8 h-8 flex items-center justify-center bg-orange-100 rounded-lg mr-3"><i className="ri-car-line text-orange-600 text-sm"></i></div><div><div className="text-sm font-medium text-gray-900">Mercedes S-Class Transfer</div><div className="text-xs text-gray-500 capitalize">transfer</div></div></div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">Daniel Martinez</div><div className="text-xs text-gray-500">daniel.martinez@email.com</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">Elite Transfers</div><div className="text-xs text-gray-500">Ref: ET-MER-789</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">2024-02-26</div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">$180</div><div className="text-xs text-gray-500">USD</div></td>
                  <td className="px-4 py-3"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"><i className="ri-check-line mr-1"></i>Confirmed</span></td>
                  <td className="px-4 py-3"><div className="flex items-center space-x-2"><button className="text-gray-400 hover:text-orange-600 transition-colors"><i className="ri-eye-line text-sm"></i></button><button className="text-gray-400 hover:text-blue-600 transition-colors"><i className="ri-edit-line text-sm"></i></button><button className="text-gray-400 hover:text-green-600 transition-colors"><i className="ri-mail-line text-sm"></i></button><button className="text-gray-400 hover:text-red-600 transition-colors"><i className="ri-more-2-line text-sm"></i></button></div></td>
                </tr>
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" /></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">BK-2024-015</div><div className="text-xs text-gray-500">2024-02-14</div></td>
                  <td className="px-4 py-3"><div className="flex items-center"><div className="w-8 h-8 flex items-center justify-center bg-orange-100 rounded-lg mr-3"><i className="ri-map-pin-line text-orange-600 text-sm"></i></div><div><div className="text-sm font-medium text-gray-900">Night Safari Singapore</div><div className="text-xs text-gray-500 capitalize">tour</div></div></div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">Rachel Green</div><div className="text-xs text-gray-500">rachel.green@email.com</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">Wildlife Reserves</div><div className="text-xs text-gray-500">Ref: WR-NS-123</div></td>
                  <td className="px-4 py-3"><div className="text-sm text-gray-900">2024-02-24</div></td>
                  <td className="px-4 py-3"><div className="text-sm font-medium text-gray-900">$95</div><div className="text-xs text-gray-500">USD</div></td>
                  <td className="px-4 py-3"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"><i className="ri-user-unfollow-line mr-1"></i>No-show</span></td>
                  <td className="px-4 py-3"><div className="flex items-center space-x-2"><button className="text-gray-400 hover:text-orange-600 transition-colors"><i className="ri-eye-line text-sm"></i></button><button className="text-gray-400 hover:text-blue-600 transition-colors"><i className="ri-edit-line text-sm"></i></button><button className="text-gray-400 hover:text-green-600 transition-colors"><i className="ri-mail-line text-sm"></i></button><button className="text-gray-400 hover:text-red-600 transition-colors"><i className="ri-more-2-line text-sm"></i></button></div></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="bg-white px-4 py-3 border-t border-gray-200 flex items-center justify-between">
            <div className="flex items-center text-sm text-gray-700">Showing 1 to 15 of 15 bookings</div>
            <div className="flex items-center space-x-2">
              <button disabled className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap">Previous</button>
              <div className="flex items-center space-x-1"><button className="px-3 py-1 text-sm rounded-md whitespace-nowrap bg-orange-500 text-white">1</button></div>
              <button disabled className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap">Next</button>
            </div>
          </div>
        </div>
    </div>
    </main>
  )
}

export default Bookings
