import React from 'react'

function InventoryDetail() {
  return (
    <div className="space-y-4">
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm px-4 py-4 sm:px-5 sm:py-5">
        <div className="flex items-center justify-between">
          <div>
            <a className="flex items-center space-x-2 text-gray-600 hover:text-orange-600 cursor-pointer mb-2" href="#" data-discover="true">
              {/* <i className="ri-arrow-left-line"></i>
              <span>Back to Marketplace</span> */}
            </a>
            <h3 className="text-lg font-semibold text-gray-900">Inventory Detail</h3>
            <p className="text-sm text-gray-500 mt-1">Detailed information about the selected inventory item</p>
          </div>
          <div className="flex items-center space-x-3">
            <button className="font-medium rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-gray-100 text-gray-700 hover:bg-gray-200 px-4 py-2 text-sm whitespace-nowrap">
              Chat with Seller
            </button>
            <button className="font-medium rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-4 py-2 text-sm whitespace-nowrap">
              Book Now
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 mb-8">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-4">
            <div className="w-16 h-16 bg-orange-600 rounded-full flex items-center justify-center">
              <span className="text-white text-xl font-bold">ST</span>
            </div>
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <h2 className="text-xl font-bold text-gray-900">SkyTravels Pvt Ltd</h2>
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium flex items-center"><i className="ri-verified-badge-fill mr-1"></i>Verified Seller</span>
              </div>
              <div className="flex items-center space-x-4 mb-3">
                <div className="flex items-center"><i className="ri-star-fill text-yellow-400 mr-1"></i><span className="font-semibold">4.6</span><span className="text-gray-600 ml-1">(127 reviews)</span></div>
                <div className="text-gray-600">Response time: <span className="font-medium">&lt; 1h</span></div>
                <div className="text-gray-600">Member since <span className="font-medium">2010</span></div>
              </div>
              <p className="text-gray-700 max-w-2xl">Operating since 2010, specializes in pre-purchased hotel allotments and FIT packages. Trusted by 500+ travel agents across India.</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">View All Agent Offers</button>
            <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"><i className="ri-heart-line mr-2"></i>Follow Agent</button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm mb-8">
        <div className="relative h-96 bg-gray-100 rounded-t-lg overflow-hidden">
          <img alt="Taj Mahal Palace – Deluxe Room" className="w-full h-full object-cover object-top cursor-pointer" src="https://readdy.ai/api/search-image?query=luxury%20hotel%20room%20with%20elegant%20decor%2C%20marble%20bathroom%2C%20city%20view%2C%20premium%20bedding%2C%20modern%20amenities%2C%20warm%20lighting%2C%20sophisticated%20interior%20design&width=800&height=500&seq=htl001a&orientation=landscape" />
          <button className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-all cursor-pointer"><i className="ri-arrow-left-line"></i></button>
          <button className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-all cursor-pointer"><i className="ri-arrow-right-line"></i></button>
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
            <button className="w-2 h-2 rounded-full transition-all cursor-pointer bg-white"></button>
            <button className="w-2 h-2 rounded-full transition-all cursor-pointer bg-white bg-opacity-50"></button>
            <button className="w-2 h-2 rounded-full transition-all cursor-pointer bg-white bg-opacity-50"></button>
          </div>
        </div>
        <div className="p-6">
          <div className="mb-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center"><i className="ri-hotel-line text-blue-600"></i></div>
                  <h3 className="text-2xl font-bold text-gray-900">Taj Mahal Palace – Deluxe Room</h3>
                </div>
                <p className="text-lg text-gray-600 mb-2">3 Nights Package</p>
                <div className="flex items-center space-x-6 text-gray-600">
                  <div className="flex items-center"><i className="ri-map-pin-line mr-2"></i><span>Mumbai Colaba</span></div>
                  <div className="flex items-center"><i className="ri-calendar-line mr-2"></i><span>15–20 Oct 2025</span></div>
                  <div className="flex items-center"><i className="ri-group-line mr-2"></i><span>5 rooms</span></div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-gray-900">$120</div>
                <div className="text-gray-600">per night</div>
                <div className="text-sm text-gray-500 mt-1">Non-refundable | Taxes Included | Prepaid</div>
              </div>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-start space-x-2"><i className="ri-information-line text-blue-600 mt-0.5"></i>
                <div>
                  <h4 className="font-medium text-blue-900 mb-1">Seller Notes</h4>
                  <p className="text-blue-800">Includes breakfast | Early check-in on request</p>
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Service Details</h4>
              <div className="space-y-3">
                <div className="flex justify-between"><span className="text-gray-600">Category:</span><span className="font-medium">5-Star Deluxe</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Room Type:</span><span className="font-medium">Deluxe Ocean View</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Meal Plan:</span><span className="font-medium">Breakfast Included</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Amenities:</span><span className="font-medium">WiFi, AC, Minibar, Safe</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Check-in:</span><span className="font-medium">3:00 PM</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Check-out:</span><span className="font-medium">12:00 PM</span></div>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Policies</h4>
              <div className="space-y-3">
                <div className="flex justify-between"><span className="text-gray-600">Cancellation:</span><span className="font-medium">Non-refundable</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Validity:</span><span className="font-medium">Valid until 31 Dec 2025</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Restrictions:</span><span className="font-medium">Subject to availability</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Payment:</span><span className="font-medium">Full payment required</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Modification:</span><span className="font-medium">No modifications allowed</span></div>
              </div>
            </div>
          </div>
          <div className="sticky bottom-0 bg-white border-t border-gray-200 -mx-6 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="text-2xl font-bold text-gray-900">$120/night</div>
                <div className="text-gray-600">Non-refundable | Taxes Included | Prepaid</div>
              </div>
              <div className="flex items-center space-x-3">
                <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"><i className="ri-heart-line mr-2"></i>Save to Wishlist</button>
                <button className="border border-orange-600 text-orange-600 px-6 py-2 rounded-lg hover:bg-orange-50 transition-colors cursor-pointer font-medium">Chat Seller</button>
                <button className="bg-orange-600 text-white px-6 py-2 rounded-lg hover:bg-orange-700 transition-colors cursor-pointer font-medium">Book via Wallet Escrow</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Other Offers by SkyTravels Pvt Ltd</h3>
          <button className="text-orange-600 hover:text-orange-700 font-medium cursor-pointer">View All Offers</button>
        </div>
        <div className="flex items-center space-x-1 mb-6 bg-gray-100 rounded-lg p-1">
          <button className="flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all cursor-pointer bg-white text-orange-600 shadow-sm"><i className="ri-hotel-line text-sm"></i><span>Hotels</span></button>
          <button className="flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all cursor-pointer text-gray-600 hover:text-orange-600"><i className="ri-plane-line text-sm"></i><span>Flights</span></button>
          <button className="flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all cursor-pointer text-gray-600 hover:text-orange-600"><i className="ri-car-line text-sm"></i><span>Transfers</span></button>
          <button className="flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all cursor-pointer text-gray-600 hover:text-orange-600"><i className="ri-camera-line text-sm"></i><span>Sightseeing</span></button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-all cursor-pointer">
            <div className="h-32 bg-gray-100">
              <img alt="Holiday Inn Mumbai – Superior Room" className="w-full h-full object-cover object-top" src="https://readdy.ai/api/search-image?query=modern%20business%20hotel%20room%2C%20comfortable%20bedding%2C%20city%20view%2C%20professional%20hospitality%2C%20clean%20design&width=300&height=200&seq=htl002&orientation=landscape" />
            </div>
            <div className="p-4">
              <h4 className="font-medium text-gray-900 mb-2 line-clamp-2">Holiday Inn Mumbai – Superior Room</h4>
              <p className="text-sm text-gray-600 mb-2">18–22 Oct 2025</p>
              <div className="flex items-center justify-between">
                <div><span className="font-bold text-gray-900">$85</span><span className="text-sm text-gray-600">/night</span></div>
                <div className="flex space-x-2"><button className="text-orange-600 hover:text-orange-700 text-sm font-medium cursor-pointer">View</button><button className="text-orange-600 hover:text-orange-700 text-sm font-medium cursor-pointer">Chat</button></div>
              </div>
            </div>
          </div>
          <div className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-all cursor-pointer">
            <div className="h-32 bg-gray-100">
              <img alt="The Oberoi – Premium Suite" className="w-full h-full object-cover object-top" src="https://readdy.ai/api/search-image?query=luxury%20hotel%20suite%20with%20ocean%20view%2C%20premium%20furnishing%2C%20elegant%20decor%2C%20spacious%20living%20area&width=300&height=200&seq=htl003&orientation=landscape" />
            </div>
            <div className="p-4">
              <h4 className="font-medium text-gray-900 mb-2 line-clamp-2">The Oberoi – Premium Suite</h4>
              <p className="text-sm text-gray-600 mb-2">25–30 Oct 2025</p>
              <div className="flex items-center justify-between">
                <div><span className="font-bold text-gray-900">$280</span><span className="text-sm text-gray-600">/night</span></div>
                <div className="flex space-x-2"><button className="text-orange-600 hover:text-orange-700 text-sm font-medium cursor-pointer">View</button><button className="text-orange-600 hover:text-orange-700 text-sm font-medium cursor-pointer">Chat</button></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className=" bottom-0 left-64 right-0 bg-white border-t border-gray-200 px-6 py-3 z-30">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">Last updated: 3h ago</div>
          <div className="flex items-center space-x-3">
            <button className="border border-orange-600 text-orange-600 px-4 py-2 rounded-lg hover:bg-orange-50 transition-colors cursor-pointer font-medium">Chat Seller</button>
            <button className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors cursor-pointer font-medium">Book Now</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default InventoryDetail
