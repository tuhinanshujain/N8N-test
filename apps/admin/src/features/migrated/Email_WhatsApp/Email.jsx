import React from 'react'
// scale-[0.100] origin-top mx-auto
function Email() {
  const [isSelected, setIsSelected] = React.useState(false)
  return (
    <div className="p-6 mx-auto overflow-x-hidden">
      <div className="">
      <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
        <div className="flex items-center space-x-2"><a className="text-gray-900 font-medium hover:text-orange-600" href="#" data-discover="true">Home</a><i className="ri-arrow-right-s-line"></i></div>
        <div className="flex items-center space-x-2"><span className="text-gray-900 font-medium">Email</span></div>
      </nav>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3"><h1 className="text-2xl font-bold text-gray-900">Email</h1><span className="rounded-full font-medium inline-flex items-center undefined px-2 py-1 text-xs ">6</span></div>
        <div className="flex items-center space-x-3">
          <button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm  "><i className="ri-refresh-line mr-2"></i>Refresh</button>
          <button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-2 text-sm  "><i className="ri-add-line mr-2"></i>Compose</button>
        </div>
      </div>
      <div className="flex gap-6 h-[calc(150vh-200px)] overflow-x-hidden">
        <div className="w-64 flex-shrink-0">
          <div className="bg-white rounded-lg border border-gray-200 h-full flex flex-col">
            <div className="p-4 border-b border-gray-200">
              <button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-2 text-sm w-full "><i className="ri-add-line mr-2"></i>Compose</button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <div className="p-4">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Folders</h3>
                <div className="space-y-1">
                  <button className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors bg-orange-50 text-orange-600 border-r-2 border-orange-500"><div className="flex items-center space-x-3"><i className="ri-inbox-line text-sm"></i><span className="text-sm font-medium">Inbox</span></div><span className="rounded-full font-medium inline-flex items-center undefined px-2 py-1 text-xs ">12</span></button>
                  <button className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors text-gray-700 hover:bg-gray-50"><div className="flex items-center space-x-3"><i className="ri-send-plane-line text-sm"></i><span className="text-sm font-medium">Sent</span></div></button>
                  <button className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors text-gray-700 hover:bg-gray-50"><div className="flex items-center space-x-3"><i className="ri-draft-line text-sm"></i><span className="text-sm font-medium">Drafts</span></div><span className="rounded-full font-medium inline-flex items-center undefined px-2 py-1 text-xs ">3</span></button>
                  <button className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors text-gray-700 hover:bg-gray-50"><div className="flex items-center space-x-3"><i className="ri-archive-line text-sm"></i><span className="text-sm font-medium">Archive</span></div></button>
                  <button className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors text-gray-700 hover:bg-gray-50"><div className="flex items-center space-x-3"><i className="ri-spam-line text-sm"></i><span className="text-sm font-medium">Spam</span></div><span className="rounded-full font-medium inline-flex items-center bg-yellow-100 text-yellow-800 px-2 py-1 text-xs ">2</span></button>
                  <button className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors text-gray-700 hover:bg-gray-50"><div className="flex items-center space-x-3"><i className="ri-delete-bin-line text-sm"></i><span className="text-sm font-medium">Trash</span></div></button>
                </div>
              </div>
              <div className="p-4 border-t border-gray-200">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Labels</h3>
                <div className="space-y-1">
                  <button className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left hover:bg-gray-50 transition-colors"><div className="w-3 h-3 rounded-full bg-red-500"></div><span className="text-sm text-gray-700">Important</span></button>
                  <button className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left hover:bg-gray-50 transition-colors"><div className="w-3 h-3 rounded-full bg-blue-500"></div><span className="text-sm text-gray-700">Work</span></button>
                  <button className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left hover:bg-gray-50 transition-colors"><div className="w-3 h-3 rounded-full bg-green-500"></div><span className="text-sm text-gray-700">Personal</span></button>
                  <button className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left hover:bg-gray-50 transition-colors"><div className="w-3 h-3 rounded-full bg-purple-500"></div><span className="text-sm text-gray-700">Travel</span></button>
                </div>
              </div>
              <div className="p-4 border-t border-gray-200">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Storage</h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm"><span className="text-gray-600">Used</span><span className="text-gray-900 font-medium">2.1 GB of 15 GB</span></div>
                  <div className="w-full bg-gray-200 rounded-full h-2"><div className="bg-orange-500 h-2 rounded-full" style={{ width: '14%' }}></div></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="w-96 flex-shrink-0">
          <div className="bg-white rounded-lg border border-gray-200 h-full flex flex-col">
            <div className="border-b border-gray-200 p-4 space-y-4">
              <div className="relative">
                <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm"></i>
                <input placeholder="Search emails..." className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm" type="text" />
              </div>
              <div className="flex items-center justify-between space-x-3">
                <div className="flex items-center space-x-3">
                  <select className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8" defaultValue="all">
                    <option value="all">All Priority</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                  <select className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8" defaultValue="all">
                    <option value="all">All Status</option>
                    <option value="unread">Unread</option>
                    <option value="read">Read</option>
                  </select>
                  <button className="text-sm text-orange-600 hover:text-orange-700 font-medium whitespace-nowrap">Reset</button>
                </div>
                <div className="text-sm text-gray-500">12 emails</div>
              </div>
            </div>
            <div className="flex-1 overflow-hidden">
              <div className="h-full overflow-y-auto">
                <div onClick={() => setIsSelected(true)} className="border-b border-gray-200 p-4 cursor-pointer hover:bg-gray-50 transition-colors  bg-blue-50/30">
                  <div className="flex items-start justify-between mb-2"><div className="flex items-center space-x-2 flex-1 min-w-0"><div className="flex items-center space-x-2"><div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div><i className="ri-attachment-line text-gray-400 text-sm flex-shrink-0"></i><i className="ri-flag-line text-sm text-red-500"></i></div><span className="text-sm truncate font-semibold text-gray-900">Sarah Johnson</span></div><span className="text-xs text-gray-500 flex-shrink-0 ml-2">7 Jan</span></div>
                  <div className="mb-2"><h4 className="text-sm truncate font-semibold text-gray-900">Travel Itinerary Confirmation Required</h4></div>
                  <div className="flex items-center justify-between"><p className="text-xs text-gray-500 truncate flex-1">Please review and confirm the attached travel itinerary for the upcoming business trip to Tokyo...</p><div className="flex items-center space-x-1 ml-2"><div className="w-2 h-2 rounded-full bg-blue-500" title="work"></div><div className="w-2 h-2 rounded-full bg-blue-500" title="urgent"></div></div></div>
                  <div className="flex items-center justify-end space-x-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity"><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Mark as read"><i className="ri-mail-open-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Archive"><i className="ri-archive-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-red-600" title="Delete"><i className="ri-delete-bin-line"></i></button></div>
                </div>
                <div onClick={() => setIsSelected(true)} className="border-b border-gray-200 p-4 cursor-pointer hover:bg-gray-50 transition-colors  bg-blue-50/30">
                  <div className="flex items-start justify-between mb-2"><div className="flex items-center space-x-2 flex-1 min-w-0"><div className="flex items-center space-x-2"><div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div><i className="ri-flag-line text-sm text-yellow-500"></i></div><span className="text-sm truncate font-semibold text-gray-900">Michael Chen</span></div><span className="text-xs text-gray-500 flex-shrink-0 ml-2">7 Jan</span></div>
                  <div className="mb-2"><h4 className="text-sm truncate font-semibold text-gray-900">Hotel Booking Update - Reservation #HTL-2025-001</h4></div>
                  <div className="flex items-center justify-between"><p className="text-xs text-gray-500 truncate flex-1">Your hotel reservation has been updated. Check-in: Jan 15, 2025, Check-out: Jan 18, 2025...</p><div className="flex items-center space-x-1 ml-2"><div className="w-2 h-2 rounded-full bg-blue-500" title="booking"></div></div></div>
                  <div className="flex items-center justify-end space-x-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity"><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Mark as read"><i className="ri-mail-open-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Archive"><i className="ri-archive-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-red-600" title="Delete"><i className="ri-delete-bin-line"></i></button></div>
                </div>
                <div onClick={() => setIsSelected(true)} className="border-b border-gray-200 p-4 cursor-pointer hover:bg-gray-50 transition-colors  ">
                  <div className="flex items-start justify-between mb-2"><div className="flex items-center space-x-2 flex-1 min-w-0"><div className="flex items-center space-x-2"><i className="ri-flag-line text-sm text-red-500"></i></div><span className="text-sm truncate text-gray-700">Airlines Support</span></div><span className="text-xs text-gray-500 flex-shrink-0 ml-2">7 Jan</span></div>
                  <div className="mb-2"><h4 className="text-sm truncate text-gray-800">Flight Schedule Change Notification</h4></div>
                  <div className="flex items-center justify-between"><p className="text-xs text-gray-500 truncate flex-1">Important: Your flight SL-4567 departure time has been changed from 14:30 to 16:15...</p><div className="flex items-center space-x-1 ml-2"><div className="w-2 h-2 rounded-full bg-blue-500" title="travel"></div><div className="w-2 h-2 rounded-full bg-blue-500" title="important"></div></div></div>
                  <div className="flex items-center justify-end space-x-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity"><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Mark as unread"><i className="ri-mail-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Archive"><i className="ri-archive-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-red-600" title="Delete"><i className="ri-delete-bin-line"></i></button></div>
                </div>
                <div onClick={() => setIsSelected(true)} className="border-b border-gray-200 p-4 cursor-pointer hover:bg-gray-50 transition-colors  ">
                  <div className="flex items-start justify-between mb-2"><div className="flex items-center space-x-2 flex-1 min-w-0"><div className="flex items-center space-x-2"><i className="ri-attachment-line text-gray-400 text-sm flex-shrink-0"></i><i className="ri-flag-line text-sm text-green-500"></i></div><span className="text-sm truncate text-gray-700">Emma Rodriguez</span></div><span className="text-xs text-gray-500 flex-shrink-0 ml-2">6 Jan</span></div>
                  <div className="mb-2"><h4 className="text-sm truncate text-gray-800">Client Feedback - Maldives Package</h4></div>
                  <div className="flex items-center justify-between"><p className="text-xs text-gray-500 truncate flex-1">Thank you for organizing such a wonderful trip! The Maldives package exceeded our expectations...</p><div className="flex items-center space-x-1 ml-2"><div className="w-2 h-2 rounded-full bg-blue-500" title="feedback"></div><div className="w-2 h-2 rounded-full bg-blue-500" title="positive"></div></div></div>
                  <div className="flex items-center justify-end space-x-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity"><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Mark as unread"><i className="ri-mail-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Archive"><i className="ri-archive-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-red-600" title="Delete"><i className="ri-delete-bin-line"></i></button></div>
                </div>
                <div onClick={() => setIsSelected(true)} className="border-b border-gray-200 p-4 cursor-pointer hover:bg-gray-50 transition-colors  bg-blue-50/30">
                  <div className="flex items-start justify-between mb-2"><div className="flex items-center space-x-2 flex-1 min-w-0"><div className="flex items-center space-x-2"><div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div><i className="ri-attachment-line text-gray-400 text-sm flex-shrink-0"></i><i className="ri-flag-line text-sm text-yellow-500"></i></div><span className="text-sm truncate font-semibold text-gray-900">Analytics Team</span></div><span className="text-xs text-gray-500 flex-shrink-0 ml-2">6 Jan</span></div>
                  <div className="mb-2"><h4 className="text-sm truncate font-semibold text-gray-900">Weekly Sales Report - Travel Packages</h4></div>
                  <div className="flex items-center justify-between"><p className="text-xs text-gray-500 truncate flex-1">Here is your weekly sales performance report for travel packages sold this week...</p><div className="flex items-center space-x-1 ml-2"><div className="w-2 h-2 rounded-full bg-blue-500" title="reports"></div><div className="w-2 h-2 rounded-full bg-blue-500" title="internal"></div></div></div>
                  <div className="flex items-center justify-end space-x-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity"><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Mark as read"><i className="ri-mail-open-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Archive"><i className="ri-archive-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-red-600" title="Delete"><i className="ri-delete-bin-line"></i></button></div>
                </div>
                <div onClick={() => setIsSelected(true)} className="border-b border-gray-200 p-4 cursor-pointer hover:bg-gray-50 transition-colors  ">
                  <div className="flex items-start justify-between mb-2"><div className="flex items-center space-x-2 flex-1 min-w-0"><div className="flex items-center space-x-2"><i className="ri-flag-line text-sm text-yellow-500"></i></div><span className="text-sm truncate text-gray-700">Finance Department</span></div><span className="text-xs text-gray-500 flex-shrink-0 ml-2">6 Jan</span></div>
                  <div className="mb-2"><h4 className="text-sm truncate text-gray-800">Supplier Payment Reminder</h4></div>
                  <div className="flex items-center justify-between"><p className="text-xs text-gray-500 truncate flex-1">Reminder: Payment for supplier invoice #SUP-2025-0123 is due on January 10, 2025...</p><div className="flex items-center space-x-1 ml-2"><div className="w-2 h-2 rounded-full bg-blue-500" title="finance"></div><div className="w-2 h-2 rounded-full bg-blue-500" title="reminder"></div></div></div>
                  <div className="flex items-center justify-end space-x-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity"><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Mark as unread"><i className="ri-mail-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Archive"><i className="ri-archive-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-red-600" title="Delete"><i className="ri-delete-bin-line"></i></button></div>
                </div>
                <div onClick={() => setIsSelected(true)} className="border-b border-gray-200 p-4 cursor-pointer hover:bg-gray-50 transition-colors  bg-blue-50/30">
                  <div className="flex items-start justify-between mb-2"><div className="flex items-center space-x-2 flex-1 min-w-0"><div className="flex items-center space-x-2"><div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div><i className="ri-flag-line text-sm text-red-500"></i></div><span className="text-sm truncate font-semibold text-gray-900">David Kim</span></div><span className="text-xs text-gray-500 flex-shrink-0 ml-2">6 Jan</span></div>
                  <div className="mb-2"><h4 className="text-sm truncate font-semibold text-gray-900">New Booking Request - Corporate Group</h4></div>
                  <div className="flex items-center justify-between"><p className="text-xs text-gray-500 truncate flex-1">We would like to book a corporate retreat for 50 employees in Bali for March 2025...</p><div className="flex items-center space-x-1 ml-2"><div className="w-2 h-2 rounded-full bg-blue-500" title="booking"></div><div className="w-2 h-2 rounded-full bg-blue-500" title="corporate"></div></div></div>
                  <div className="flex items-center justify-end space-x-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity"><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Mark as read"><i className="ri-mail-open-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Archive"><i className="ri-archive-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-red-600" title="Delete"><i className="ri-delete-bin-line"></i></button></div>
                </div>
                <div onClick={() => setIsSelected(true)} className="border-b border-gray-200 p-4 cursor-pointer hover:bg-gray-50 transition-colors  ">
                  <div className="flex items-start justify-between mb-2"><div className="flex items-center space-x-2 flex-1 min-w-0"><div className="flex items-center space-x-2"><i className="ri-flag-line text-sm text-yellow-500"></i></div><span className="text-sm truncate text-gray-700">Visa Services</span></div><span className="text-xs text-gray-500 flex-shrink-0 ml-2">5 Jan</span></div>
                  <div className="mb-2"><h4 className="text-sm truncate text-gray-800">Visa Application Status Update</h4></div>
                  <div className="flex items-center justify-between"><p className="text-xs text-gray-500 truncate flex-1">Your visa application #VS-2025-4567 has been approved and is ready for collection...</p><div className="flex items-center space-x-1 ml-2"><div className="w-2 h-2 rounded-full bg-blue-500" title="visa"></div><div className="w-2 h-2 rounded-full bg-blue-500" title="approved"></div></div></div>
                  <div className="flex items-center justify-end space-x-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity"><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Mark as unread"><i className="ri-mail-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Archive"><i className="ri-archive-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-red-600" title="Delete"><i className="ri-delete-bin-line"></i></button></div>
                </div>
                <div onClick={() => setIsSelected(true)} className="border-b border-gray-200 p-4 cursor-pointer hover:bg-gray-50 transition-colors  bg-blue-50/30">
                  <div className="flex items-start justify-between mb-2"><div className="flex items-center space-x-2 flex-1 min-w-0"><div className="flex items-center space-x-2"><div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div><i className="ri-attachment-line text-gray-400 text-sm flex-shrink-0"></i><i className="ri-flag-line text-sm text-yellow-500"></i></div><span className="text-sm truncate font-semibold text-gray-900">Travel Insurance Co.</span></div><span className="text-xs text-gray-500 flex-shrink-0 ml-2">5 Jan</span></div>
                  <div className="mb-2"><h4 className="text-sm truncate font-semibold text-gray-900">Insurance Policy Renewal Notice</h4></div>
                  <div className="flex items-center justify-between"><p className="text-xs text-gray-500 truncate flex-1">Your travel insurance policy #TI-2024-8901 is due for renewal on January 20, 2025...</p><div className="flex items-center space-x-1 ml-2"><div className="w-2 h-2 rounded-full bg-blue-500" title="insurance"></div><div className="w-2 h-2 rounded-full bg-blue-500" title="renewal"></div></div></div>
                  <div className="flex items-center justify-end space-x-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity"><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Mark as read"><i className="ri-mail-open-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Archive"><i className="ri-archive-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-red-600" title="Delete"><i className="ri-delete-bin-line"></i></button></div>
                </div>
                <div onClick={() => setIsSelected(true)} className="border-b border-gray-200 p-4 cursor-pointer hover:bg-gray-50 transition-colors  ">
                  <div className="flex items-start justify-between mb-2"><div className="flex items-center space-x-2 flex-1 min-w-0"><div className="flex items-center space-x-2"><i className="ri-attachment-line text-gray-400 text-sm flex-shrink-0"></i><i className="ri-flag-line text-sm text-green-500"></i></div><span className="text-sm truncate text-gray-700">HR Department</span></div><span className="text-xs text-gray-500 flex-shrink-0 ml-2">5 Jan</span></div>
                  <div className="mb-2"><h4 className="text-sm truncate text-gray-800">Customer Service Training Schedule</h4></div>
                  <div className="flex items-center justify-between"><p className="text-xs text-gray-500 truncate flex-1">Mandatory customer service training sessions have been scheduled for all agents...</p><div className="flex items-center space-x-1 ml-2"><div className="w-2 h-2 rounded-full bg-blue-500" title="training"></div><div className="w-2 h-2 rounded-full bg-blue-500" title="hr"></div></div></div>
                  <div className="flex items-center justify-end space-x-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity"><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Mark as unread"><i className="ri-mail-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Archive"><i className="ri-archive-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-red-600" title="Delete"><i className="ri-delete-bin-line"></i></button></div>
                </div>
                <div onClick={() => setIsSelected(true)} className="border-b border-gray-200 p-4 cursor-pointer hover:bg-gray-50 transition-colors  ">
                  <div className="flex items-start justify-between mb-2"><div className="flex items-center space-x-2 flex-1 min-w-0"><div className="flex items-center space-x-2"><i className="ri-attachment-line text-gray-400 text-sm flex-shrink-0"></i><i className="ri-flag-line text-sm text-green-500"></i></div><span className="text-sm truncate text-gray-700">Marketing Team</span></div><span className="text-xs text-gray-500 flex-shrink-0 ml-2">4 Jan</span></div>
                  <div className="mb-2"><h4 className="text-sm truncate text-gray-800">Marketing Campaign Performance</h4></div>
                  <div className="flex items-center justify-between"><p className="text-xs text-gray-500 truncate flex-1">December marketing campaign results show 25% increase in bookings compared to last year...</p><div className="flex items-center space-x-1 ml-2"><div className="w-2 h-2 rounded-full bg-blue-500" title="marketing"></div><div className="w-2 h-2 rounded-full bg-blue-500" title="performance"></div></div></div>
                  <div className="flex items-center justify-end space-x-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity"><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Mark as unread"><i className="ri-mail-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Archive"><i className="ri-archive-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-red-600" title="Delete"><i className="ri-delete-bin-line"></i></button></div>
                </div>
                <div onClick={() => setIsSelected(true)} className="border-b border-gray-200 p-4 cursor-pointer hover:bg-gray-50 transition-colors  bg-blue-50/30">
                  <div className="flex items-start justify-between mb-2"><div className="flex items-center space-x-2 flex-1 min-w-0"><div className="flex items-center space-x-2"><div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div><i className="ri-flag-line text-sm text-yellow-500"></i></div><span className="text-sm truncate font-semibold text-gray-900">IT Support</span></div><span className="text-xs text-gray-500 flex-shrink-0 ml-2">4 Jan</span></div>
                  <div className="mb-2"><h4 className="text-sm truncate font-semibold text-gray-900">System Maintenance Notification</h4></div>
                  <div className="flex items-center justify-between"><p className="text-xs text-gray-500 truncate flex-1">Scheduled system maintenance will occur on January 8, 2025 from 2:00 AM to 4:00 AM...</p><div className="flex items-center space-x-1 ml-2"><div className="w-2 h-2 rounded-full bg-blue-500" title="system"></div><div className="w-2 h-2 rounded-full bg-blue-500" title="maintenance"></div></div></div>
                  <div className="flex items-center justify-end space-x-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity"><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Mark as read"><i className="ri-mail-open-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700" title="Archive"><i className="ri-archive-line"></i></button><button className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-red-600" title="Delete"><i className="ri-delete-bin-line"></i></button></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="bg-white rounded-lg border border-gray-200 h-full">
            {isSelected ? (
              <div className="h-full flex flex-col">
                <div className="border-b border-gray-200 p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h1 className="text-xl font-semibold text-gray-900 mb-2">Marketing Campaign Performance</h1>
                      <div className="flex items-center space-x-4">
                        <span className="rounded-full font-medium inline-flex items-center bg-green-100 text-green-800 px-2 py-1 text-xs ">Low Priority</span>
                        <span className="rounded-full font-medium inline-flex items-center undefined px-2 py-1 text-xs "><i className="ri-attachment-line mr-1"></i>Attachment</span>
                        <span className="rounded-full font-medium inline-flex items-center undefined px-2 py-1 text-xs ">marketing</span>
                        <span className="rounded-full font-medium inline-flex items-center undefined px-2 py-1 text-xs ">performance</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-2 py-1 text-xs  "><i className="ri-reply-line mr-2"></i>Reply</button>
                      <button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-2 py-1 text-xs  "><i className="ri-share-forward-line mr-2"></i>Forward</button>
                      <div className="border-l border-gray-300 pl-2 ml-2">
                        <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-700" title="Archive"><i className="ri-archive-line"></i></button>
                        <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-red-600" title="Delete"><i className="ri-delete-bin-line"></i></button>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center"><span className="text-white font-semibold text-sm">MT</span></div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2"><span className="font-medium text-gray-900">Marketing Team</span><span className="text-gray-500">&lt;marketing@travella.com&gt;</span></div>
                      <div className="text-sm text-gray-500">4 Jan 2025, 10:15 pm</div>
                    </div>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-6">
                  <div className="prose max-w-none">
                    <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">{`Dear Team,

I hope this email finds you well. I wanted to follow up on our recent discussion regarding the upcoming travel arrangements for our client group.

As discussed, we need to finalize the following details:

1. Hotel accommodations for 25 guests
2. Transportation arrangements from the airport
3. Daily itinerary and tour schedules
4. Special dietary requirements for the group dinner

Please review the attached documents and let me know if you have any questions or concerns. We need to confirm these details by the end of this week to ensure everything is properly arranged.

Looking forward to your prompt response.

Best regards,
Marketing Team`}</div>
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <h3 className="text-sm font-medium text-gray-900 mb-3">Attachments</h3>
                      <div className="space-y-2">
                        <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"><i className="ri-file-pdf-line text-red-500 text-xl"></i><div className="flex-1"><p className="text-sm font-medium text-gray-900">Travel_Itinerary_Final.pdf</p><p className="text-xs text-gray-500">2.4 MB</p></div><button className="text-orange-600 hover:text-orange-700"><i className="ri-download-line"></i></button></div>
                        <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"><i className="ri-file-excel-line text-green-500 text-xl"></i><div className="flex-1"><p className="text-sm font-medium text-gray-900">Guest_List.xlsx</p><p className="text-xs text-gray-500">156 KB</p></div><button className="text-orange-600 hover:text-orange-700"><i className="ri-download-line"></i></button></div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="border-t border-gray-200 p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-2 text-sm  "><i className="ri-reply-line mr-2"></i>Reply</button>
                      <button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm  "><i className="ri-reply-all-line mr-2"></i>Reply All</button>
                      <button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm  "><i className="ri-share-forward-line mr-2"></i>Forward</button>
                    </div>
                    <div className="flex items-center space-x-2"><button className="text-sm text-gray-600 hover:text-gray-700">Archive</button><span className="text-gray-300">|</span><button className="text-sm text-red-600 hover:text-red-700">Delete</button></div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center">
                <div className="text-center"><i className="ri-mail-line text-6xl text-gray-300 mb-4"></i><h3 className="text-lg font-medium text-gray-900 mb-2">No email selected</h3><p className="text-gray-500">Select an email from the list to view its content</p></div>
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
    </div>
  )
}

export default Email
