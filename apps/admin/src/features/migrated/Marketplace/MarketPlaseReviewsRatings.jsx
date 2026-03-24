import React from 'react'

function MarketPlaseReviewsRatings() {
  return (
    <div className="bg-white">
      <div className="px-6 py-3">
        <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-2">
              <button className="hover:text-orange-600 cursor-pointer">Home</button>
              <i className="ri-arrow-right-s-line"></i>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-2">
              <button className="hover:text-orange-600 cursor-pointer">Marketplace</button>
              <i className="ri-arrow-right-s-line"></i>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-2">
              <span>Agents</span>
            </div>
          </div>
        </nav>
      </div>
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Travel Agents Marketplace</h1>
        </div>
      </div>
      <div className="px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer p-6 ">
                <div className="flex items-start space-x-4">
                  <div className="relative">
                    <img alt="Sarah Johnson" className="w-16 h-16 rounded-full object-cover" src="https://readdy.ai/api/search-image?query=Professional%20female%20travel%20agent%20with%20friendly%20smile%20in%20modern%20office%20setting%2C%20business%20attire%2C%20confident%20and%20approachable%20demeanor%2C%20high%20quality%20portrait%20photography&amp;width=100&amp;height=100&amp;seq=agent1&amp;orientation=squarish" />
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center"><i className="ri-check-line text-white text-xs"></i></div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">Sarah Johnson</h3>
                        <p className="text-sm text-gray-600">Global Travel Solutions</p>
                        <p className="text-sm text-gray-500 flex items-center mt-1"><i className="ri-map-pin-line mr-1"></i>New York, USA</p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center space-x-1">
                          <i className="ri-star-fill text-yellow-400 text-sm"></i>
                          <i className="ri-star-fill text-yellow-400 text-sm"></i>
                          <i className="ri-star-fill text-yellow-400 text-sm"></i>
                          <i className="ri-star-fill text-yellow-400 text-sm"></i>
                          <i className="ri-star-line text-yellow-400 text-sm"></i>
                          <span className="text-sm font-medium text-gray-900 ml-1">4.8</span>
                        </div>
                        <p className="text-xs text-gray-500">(156 reviews)</p>
                      </div>
                    </div>
                    <div className="mt-3">
                      <div className="flex flex-wrap gap-2">
                        <span className="inline-flex items-center font-medium rounded-full bg-blue-100 text-blue-800 px-2 py-1 text-xs ">Luxury Travel</span>
                        <span className="inline-flex items-center font-medium rounded-full bg-blue-100 text-blue-800 px-2 py-1 text-xs ">Corporate Bookings</span>
                        <span className="inline-flex items-center font-medium rounded-full bg-blue-100 text-blue-800 px-2 py-1 text-xs ">Group Tours</span>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span className="flex items-center"><i className="ri-time-line mr-1"></i>Response: &lt; 2 hours</span>
                        <span className="flex items-center"><i className="ri-check-double-line mr-1"></i>1247 bookings</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-1.5 text-sm "><i className="ri-chat-3-line mr-2"></i>Message</button>
                        <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-1.5 text-sm "><i className="ri-user-add-line mr-2"></i>Connect</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer p-6 ">
                <div className="flex items-start space-x-4">
                  <div className="relative">
                    <img alt="Michael Chen" className="w-16 h-16 rounded-full object-cover" src="https://readdy.ai/api/search-image?query=Professional%20male%20travel%20agent%20with%20warm%20smile%20in%20modern%20office%20environment%2C%20business%20casual%20attire%2C%20experienced%20and%20trustworthy%20appearance%2C%20high%20quality%20portrait&amp;width=100&amp;height=100&amp;seq=agent2&amp;orientation=squarish" />
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center"><i className="ri-check-line text-white text-xs"></i></div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">Michael Chen</h3>
                        <p className="text-sm text-gray-600">Asia Pacific Adventures</p>
                        <p className="text-sm text-gray-500 flex items-center mt-1"><i className="ri-map-pin-line mr-1"></i>Singapore</p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center space-x-1">
                          <i className="ri-star-fill text-yellow-400 text-sm"></i>
                          <i className="ri-star-fill text-yellow-400 text-sm"></i>
                          <i className="ri-star-fill text-yellow-400 text-sm"></i>
                          <i className="ri-star-fill text-yellow-400 text-sm"></i>
                          <i className="ri-star-line text-yellow-400 text-sm"></i>
                          <span className="text-sm font-medium text-gray-900 ml-1">4.9</span>
                        </div>
                        <p className="text-xs text-gray-500">(203 reviews)</p>
                      </div>
                    </div>
                    <div className="mt-3">
                      <div className="flex flex-wrap gap-2">
                        <span className="inline-flex items-center font-medium rounded-full bg-blue-100 text-blue-800 px-2 py-1 text-xs ">Adventure Travel</span>
                        <span className="inline-flex items-center font-medium rounded-full bg-blue-100 text-blue-800 px-2 py-1 text-xs ">Cultural Tours</span>
                        <span className="inline-flex items-center font-medium rounded-full bg-blue-100 text-blue-800 px-2 py-1 text-xs ">Eco Tourism</span>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span className="flex items-center"><i className="ri-time-line mr-1"></i>Response: &lt; 1 hour</span>
                        <span className="flex items-center"><i className="ri-check-double-line mr-1"></i>892 bookings</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-1.5 text-sm "><i className="ri-chat-3-line mr-2"></i>Message</button>
                        <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-1.5 text-sm "><i className="ri-user-add-line mr-2"></i>Connect</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer p-6 ">
              <div className="flex items-start space-x-4">
                <div className="relative">
                  <img alt="Emma Rodriguez" className="w-16 h-16 rounded-full object-cover" src="https://readdy.ai/api/search-image?query=Professional%20female%20travel%20consultant%20with%20bright%20smile%20in%20elegant%20office%20space%2C%20sophisticated%20business%20attire%2C%20welcoming%20and%20professional%20demeanor%2C%20high%20quality%20headshot&amp;width=100&amp;height=100&amp;seq=agent3&amp;orientation=squarish" />
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center"><i className="ri-check-line text-white text-xs"></i></div>
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">Emma Rodriguez</h3>
                      <p className="text-sm text-gray-600">European Escapes</p>
                      <p className="text-sm text-gray-500 flex items-center mt-1"><i className="ri-map-pin-line mr-1"></i>Barcelona, Spain</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center space-x-1">
                        <i className="ri-star-fill text-yellow-400 text-sm"></i>
                        <i className="ri-star-fill text-yellow-400 text-sm"></i>
                        <i className="ri-star-fill text-yellow-400 text-sm"></i>
                        <i className="ri-star-fill text-yellow-400 text-sm"></i>
                        <i className="ri-star-line text-yellow-400 text-sm"></i>
                        <span className="text-sm font-medium text-gray-900 ml-1">4.7</span>
                      </div>
                      <p className="text-xs text-gray-500">(134 reviews)</p>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="flex flex-wrap gap-2">
                      <span className="inline-flex items-center font-medium rounded-full bg-blue-100 text-blue-800 px-2 py-1 text-xs ">European Tours</span>
                      <span className="inline-flex items-center font-medium rounded-full bg-blue-100 text-blue-800 px-2 py-1 text-xs ">Honeymoon Packages</span>
                      <span className="inline-flex items-center font-medium rounded-full bg-blue-100 text-blue-800 px-2 py-1 text-xs ">Family Vacations</span>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span className="flex items-center"><i className="ri-time-line mr-1"></i>Response: &lt; 3 hours</span>
                      <span className="flex items-center"><i className="ri-check-double-line mr-1"></i>756 bookings</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-1.5 text-sm "><i className="ri-chat-3-line mr-2"></i>Message</button>
                      <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-1.5 text-sm "><i className="ri-user-add-line mr-2"></i>Connect</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer p-6 ">
              <div className="flex items-start space-x-4">
                <div className="relative">
                  <img alt="David Wilson" className="w-16 h-16 rounded-full object-cover" src="https://readdy.ai/api/search-image?query=Professional%20male%20adventure%20travel%20specialist%20with%20confident%20expression%20in%20outdoor%20themed%20office%2C%20casual%20business%20attire%2C%20experienced%20and%20adventurous%20appearance&amp;width=100&amp;height=100&amp;seq=agent4&amp;orientation=squarish" />
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center"><i className="ri-check-line text-white text-xs"></i></div>
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">David Wilson</h3>
                      <p className="text-sm text-gray-600">Adventure Seekers</p>
                      <p className="text-sm text-gray-500 flex items-center mt-1"><i className="ri-map-pin-line mr-1"></i>Denver, USA</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center space-x-1">
                        <i className="ri-star-fill text-yellow-400 text-sm"></i>
                        <i className="ri-star-fill text-yellow-400 text-sm"></i>
                        <i className="ri-star-fill text-yellow-400 text-sm"></i>
                        <i className="ri-star-fill text-yellow-400 text-sm"></i>
                        <i className="ri-star-line text-yellow-400 text-sm"></i>
                        <span className="text-sm font-medium text-gray-900 ml-1">4.6</span>
                      </div>
                      <p className="text-xs text-gray-500">(98 reviews)</p>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="flex flex-wrap gap-2">
                      <span className="inline-flex items-center font-medium rounded-full bg-blue-100 text-blue-800 px-2 py-1 text-xs ">Mountain Adventures</span>
                      <span className="inline-flex items-center font-medium rounded-full bg-blue-100 text-blue-800 px-2 py-1 text-xs ">Skiing Tours</span>
                      <span className="inline-flex items-center font-medium rounded-full bg-blue-100 text-blue-800 px-2 py-1 text-xs ">Outdoor Activities</span>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span className="flex items-center"><i className="ri-time-line mr-1"></i>Response: &lt; 4 hours</span>
                      <span className="flex items-center"><i className="ri-check-double-line mr-1"></i>543 bookings</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-1.5 text-sm "><i className="ri-chat-3-line mr-2"></i>Message</button>
                      <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-1.5 text-sm "><i className="ri-user-add-line mr-2"></i>Connect</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-1">
            <div className="sticky top-6 space-y-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200  p-6 ">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Filters</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                    <select className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm pr-8">
                      <option value="all">All Locations</option>
                      <option value="north-america">North America</option>
                      <option value="europe">Europe</option>
                      <option value="asia-pacific">Asia Pacific</option>
                      <option value="latin-america">Latin America</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Specialty</label>
                    <select className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm pr-8">
                      <option value="all">All Specialties</option>
                      <option value="luxury">Luxury Travel</option>
                      <option value="adventure">Adventure Travel</option>
                      <option value="corporate">Corporate Bookings</option>
                      <option value="group">Group Tours</option>
                      <option value="family">Family Vacations</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                    <select className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm pr-8">
                      <option value="all">All Ratings</option>
                      <option value="4.5">4.5+ Stars</option>
                      <option value="4.0">4.0+ Stars</option>
                      <option value="3.5">3.5+ Stars</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Response Time</label>
                    <select className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm pr-8">
                      <option value="all">Any Response Time</option>
                      <option value="1">Within 1 hour</option>
                      <option value="2">Within 2 hours</option>
                      <option value="24">Within 24 hours</option>
                    </select>
                  </div>
                </div>
                <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-4 py-2 text-sm w-full mt-4">Apply Filters</button>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200  p-6 ">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
                <div className="space-y-3">
                  <div className="flex justify-between"><span className="text-sm text-gray-600">Total Agents</span><span className="font-medium">1,247</span></div>
                  <div className="flex justify-between"><span className="text-sm text-gray-600">Online Now</span><span className="font-medium text-green-600">89</span></div>
                  <div className="flex justify-between"><span className="text-sm text-gray-600">Avg Response</span><span className="font-medium">2.3 hours</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MarketPlaseReviewsRatings
