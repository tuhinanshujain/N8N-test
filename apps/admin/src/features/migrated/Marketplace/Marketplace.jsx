import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function Marketplace() {
  const navigate =useNavigate()

  const [isChatOpen, setIsChatOpen] = useState(false)
  const [chatInfo, setChatInfo] = useState({ seller: '', title: '', subtitle: '' })
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')

  const openChat = (info) => {
    setChatInfo(info)
    setMessages([
      {
        id: 1,
        from: 'agent',
        text: `Hello! Thanks for your interest in our ${info.title} listing. How can I help you?`,
        time: '2:30 PM',
      },
    ])
    setIsChatOpen(true)
  }

  const sendMessage = (e) => {
    e.preventDefault()
    if (!draft.trim()) return
    setMessages((prev) => [
      ...prev,
      { id: prev.length + 1, from: 'you', text: draft.trim(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
    ])
    setDraft('')
  }


  const cllick =()=>{
    navigate("/admin/marketplace/inventory")
  }
  return (
    <div>
      {/* ye message ke liye hai  */}
      {isChatOpen && (
        <div className="fixed bottom-24 right-6 w-80 bg-white border border-gray-200 rounded-lg shadow-xl z-50">
          <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-700 font-semibold">{chatInfo.seller?.slice(0,2) || 'AG'}</div>
              <div>
                <div className="text-sm font-semibold text-gray-900">{chatInfo.seller}</div>
                <div className="text-xs text-gray-500 truncate max-w-[10rem]">{chatInfo.title || chatInfo.subtitle}</div>
              </div>
              <span className="ml-2 inline-flex items-center text-xs text-green-600"><span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span>Online</span>
            </div>
            <div className="flex items-center space-x-2">
              <button className="text-gray-400 hover:text-gray-600"><i className="ri-external-link-line"></i></button>
              <button onClick={() => setIsChatOpen(false)} className="text-gray-400 hover:text-gray-600"><i className="ri-close-line"></i></button>
            </div>
          </div>
          <div className="p-4 space-y-3 max-h-64 overflow-y-auto">
            {messages.map((m) => (
              <div key={m.id} className={m.from === 'you' ? 'text-right' : 'text-left'}>
                <div className={m.from === 'you' ? 'inline-block bg-orange-600 text-white px-3 py-2 rounded-lg text-sm' : 'inline-block bg-gray-100 text-gray-800 px-3 py-2 rounded-lg text-sm'}>{m.text}</div>
                <div className="text-[10px] text-gray-400 mt-1">{m.time}</div>
              </div>
            ))}
          </div>
          <form onSubmit={sendMessage} className="px-3 py-3 border-t border-gray-200 flex items-center space-x-2">
            <button type="button" className="text-gray-400"><i className="ri-emotion-line"></i></button>
            <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Type your message..." className="flex-1 text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500" />
            <button type="submit" className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"><i className="ri-send-plane-2-line"></i></button>
          </form>
        </div>
      )}
      <div onClick={()=>cllick()} className="bg-white rounded-lg border border-gray-200 shadow-sm mb-4 sticky top-20 z-20">
        <div className="flex items-center border-b border-gray-200">
          <button className="flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-all duration-200 whitespace-nowrap cursor-pointer border-orange-500 text-orange-600 bg-orange-50"><i className="ri-apps-line text-sm"></i><span>All Services</span></button>
          <button className="flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-all duration-200 whitespace-nowrap cursor-pointer border-transparent text-gray-600 hover:text-orange-600 hover:border-orange-300"><i className="ri-hotel-line text-sm"></i><span>Hotels</span></button>
          <button className="flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-all duration-200 whitespace-nowrap cursor-pointer border-transparent text-gray-600 hover:text-orange-600 hover:border-orange-300"><i className="ri-plane-line text-sm"></i><span>Flights</span></button>
          <button className="flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-all duration-200 whitespace-nowrap cursor-pointer border-transparent text-gray-600 hover:text-orange-600 hover:border-orange-300"><i className="ri-car-line text-sm"></i><span>Transfers</span></button>
          <button className="flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-all duration-200 whitespace-nowrap cursor-pointer border-transparent text-gray-600 hover:text-orange-600 hover:border-orange-300"><i className="ri-camera-line text-sm"></i><span>Sightseeing</span></button>
          <button className="flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-all duration-200 whitespace-nowrap cursor-pointer border-transparent text-gray-600 hover:text-orange-600 hover:border-orange-300"><i className="ri-shield-check-line text-sm"></i><span>Insurance</span></button>
        </div>
        <div className="p-3 border-b border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <label className="text-sm text-gray-600">Destination:</label>
                <input placeholder="City or location" className="border border-gray-300 rounded px-3 py-1 text-sm w-40" type="text" />
              </div>
              <div className="flex items-center space-x-2">
                <label className="text-sm text-gray-600">Dates:</label>
                <input className="border border-gray-300 rounded px-2 py-1 text-sm" type="date" />
                <span className="text-gray-400">to</span>
                <input className="border border-gray-300 rounded px-2 py-1 text-sm" type="date" />
              </div>
              <div className="flex items-center space-x-2">
                <label className="text-sm text-gray-600">Price Range:</label>
                <input min="0" max="1000" className="w-24" type="range" defaultValue="1000" />
                <span className="text-sm text-gray-600">$1000</span>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <label className="flex items-center space-x-2 text-sm"><input className="rounded border-gray-300" type="checkbox" /><span className="text-gray-600">Verified Sellers Only</span></label>
              <div className="flex items-center space-x-2">
                <label className="text-sm text-gray-600">Sort:</label>
                <select className="border border-gray-300 rounded px-2 py-1 text-sm pr-8">
                  <option value="newest">Newest</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="expiring">Soonest Expiring</option>
                </select>
              </div>
              <button className="text-sm text-orange-600 hover:text-orange-700 cursor-pointer">More Filters</button>
            </div>
          </div>
        </div>
      </div>
      <div onClick={()=>cllick()} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
          <div className="relative h-48 bg-gray-100">
            <img alt="Taj Mahal Palace – Deluxe Room" className="w-full h-full object-cover object-top" src="https://readdy.ai/api/search-image?query=luxury%20hotel%20room%20with%20elegant%20decor%2C%20marble%20bathroom%2C%20city%20view%2C%20premium%20bedding%2C%20modern%20amenities%2C%20warm%20lighting%2C%20sophisticated%20interior%20design&width=300&height=200&seq=htl001&orientation=landscape" />
            <div className="absolute top-3 left-3 flex items-center space-x-1"><div className="w-6 h-6 flex items-center justify-center rounded-full bg-blue-100"><i className="ri-hotel-line text-xs text-blue-600"></i></div></div>
            <div className="absolute top-3 right-3 flex flex-col space-y-1"><span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">Verified</span><span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">New</span></div>
          </div>
          <div className="p-4">
            <div className="mb-3"><h3 className="font-semibold text-gray-900 text-sm leading-tight mb-1 line-clamp-2">Taj Mahal Palace – Deluxe Room</h3></div>
            <div className="space-y-1 mb-3 text-xs text-gray-600">
              <div className="flex items-center"><i className="ri-map-pin-line mr-1"></i><span>Mumbai Colaba</span></div>
              <div className="flex items-center"><i className="ri-calendar-line mr-1"></i><span>15–20 Oct 2025</span></div>
              <div className="flex items-center justify-between">
                <div className="flex items-center"><i className="ri-group-line mr-1"></i><span>5 rooms</span></div>
                <span className="text-gray-500">Non-refundable</span>
              </div>
            </div>
            <div className="mb-3 pb-3 border-b border-gray-100">
              <div className="flex items-baseline"><span className="text-lg font-bold text-gray-900">$120</span><span className="text-sm text-gray-600 ml-1">/night</span></div>
              <span className="text-xs text-gray-500">Incl. taxes</span>
            </div>
            <div className="mb-3 text-xs">
              <div className="flex items-center justify-between"><span className="font-medium text-gray-900">Premium Travel Co.</span><div className="flex items-center"><i className="ri-star-fill text-yellow-400 mr-1"></i><span className="text-gray-600">4.6</span></div></div>
              <span className="text-gray-500">Usually replies &lt; 30m</span>
            </div>
            <div className="flex space-x-2"><button onClick={() => openChat({ seller: 'Premium Travel Co.', title: 'Taj Mahal Palace – Deluxe Room', subtitle: 'Hotels' })} className="flex-1 bg-orange-600 text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-orange-700 transition-colors cursor-pointer">Chat</button><button className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer">View</button><button className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors cursor-pointer">Book</button></div>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
          <div className="relative h-48 bg-gray-100">
            <img alt="Air India – DEL to BOM" className="w-full h-full object-cover object-top" src="https://readdy.ai/api/search-image?query=modern%20aircraft%20interior%20with%20comfortable%20seats%2C%20clean%20cabin%2C%20airline%20service%2C%20professional%20aviation%2C%20blue%20and%20white%20color%20scheme%2C%20premium%20travel%20experience&width=300&height=200&seq=flt002&orientation=landscape" />
            <div className="absolute top-3 left-3 flex items-center space-x-1"><div className="w-6 h-6 flex items-center justify-center rounded-full bg-sky-100"><i className="ri-plane-line text-xs text-sky-600"></i></div></div>
            <div className="absolute top-3 right-3 flex flex-col space-y-1"><span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">Verified</span></div>
          </div>
          <div className="p-4">
            <div className="mb-3"><h3 className="font-semibold text-gray-900 text-sm leading-tight mb-1 line-clamp-2">Air India – DEL to BOM</h3></div>
            <div className="space-y-1 mb-3 text-xs text-gray-600">
              <div className="flex items-center"><i className="ri-map-pin-line mr-1"></i><span>DEL → BOM</span></div>
              <div className="flex items-center"><i className="ri-calendar-line mr-1"></i><span>22 Oct 2025, 14:30</span></div>
              <div className="flex items-center justify-between"><div className="flex items-center"><i className="ri-group-line mr-1"></i><span>20 seats</span></div><span className="text-gray-500">Refundable (–10% fee)</span></div>
            </div>
            <div className="mb-3 pb-3 border-b border-gray-100"><div className="flex items-baseline"><span className="text-lg font-bold text-gray-900">$85</span><span className="text-sm text-gray-600 ml-1">/seat</span></div><span className="text-xs text-gray-500">Incl. taxes</span></div>
            <div className="mb-3 text-xs"><div className="flex items-center justify-between"><span className="font-medium text-gray-900">Sky Connect Agency</span><div className="flex items-center"><i className="ri-star-fill text-yellow-400 mr-1"></i><span className="text-gray-600">4.3</span></div></div><span className="text-gray-500">Usually replies &lt; 1h</span></div>
            <div className="flex space-x-2"><button onClick={() => openChat({ seller: 'Sky Connect Agency', title: 'Air India – DEL to BOM', subtitle: 'Flights' })} className="flex-1 bg-orange-600 text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-orange-700 transition-colors cursor-pointer">Chat</button><button className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer">View</button><button className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors cursor-pointer">Book</button></div>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
          <div className="relative h-48 bg-gray-100">
            <img alt="Airport Transfer – Luxury SUV" className="w-full h-full object-cover object-top" src="https://readdy.ai/api/search-image?query=luxury%20black%20SUV%20vehicle%2C%20professional%20chauffeur%20service%2C%20airport%20transfer%2C%20premium%20transportation%2C%20clean%20modern%20car%20interior%2C%20city%20background&width=300&height=200&seq=trf003&orientation=landscape" />
            <div className="absolute top-3 left-3 flex items-center space-x-1"><div className="w-6 h-6 flex items-center justify-center rounded-full bg-green-100"><i className="ri-car-line text-xs text-green-600"></i></div></div>
            <div className="absolute top-3 right-3 flex flex-col space-y-1"><span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">Verified</span><span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">Expiring Soon</span></div>
          </div>
          <div className="p-4">
            <div className="mb-3"><h3 className="font-semibold text-gray-900 text-sm leading-tight mb-1 line-clamp-2">Airport Transfer – Luxury SUV</h3></div>
            <div className="space-y-1 mb-3 text-xs text-gray-600">
              <div className="flex items-center"><i className="ri-map-pin-line mr-1"></i><span>Mumbai Airport → Hotel</span></div>
              <div className="flex items-center"><i className="ri-calendar-line mr-1"></i><span>15 Oct 2025</span></div>
              <div className="flex items-center justify-between"><div className="flex items-center"><i className="ri-group-line mr-1"></i><span>3 vehicles</span></div><span className="text-gray-500">Private transfer</span></div>
            </div>
            <div className="mb-3 pb-3 border-b border-gray-100"><div className="flex items-baseline"><span className="text-lg font-bold text-gray-900">$45</span><span className="text-sm text-gray-600 ml-1">/trip</span></div><span className="text-xs text-gray-500">Incl. taxes</span></div>
            <div className="mb-3 text-xs"><div className="flex items-center justify-between"><span className="font-medium text-gray-900">Elite Transfers</span><div className="flex items-center"><i className="ri-star-fill text-yellow-400 mr-1"></i><span className="text-gray-600">4.8</span></div></div><span className="text-gray-500">Usually replies &lt; 15m</span></div>
            <div className="flex space-x-2"><button onClick={() => openChat({ seller: 'Elite Transfers', title: 'Airport Transfer – Luxury SUV', subtitle: 'Transfers' })} className="flex-1 bg-orange-600 text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-orange-700 transition-colors cursor-pointer">Chat</button><button className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer">View</button><button className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors cursor-pointer">Book</button></div>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
          <div className="relative h-48 bg-gray-100">
            <img alt="Red Fort Guided Tour" className="w-full h-full object-cover object-top" src="https://readdy.ai/api/search-image?query=Red%20Fort%20Delhi%20historical%20monument%2C%20Mughal%20architecture%2C%20red%20sandstone%20walls%2C%20tourists%20exploring%2C%20guided%20tour%20group%2C%20Indian%20heritage%20site%2C%20clear%20blue%20sky&width=300&height=200&seq=sgt004&orientation=landscape" />
            <div className="absolute top-3 left-3 flex items-center space-x-1"><div className="w-6 h-6 flex items-center justify-center rounded-full bg-purple-100"><i className="ri-camera-line text-xs text-purple-600"></i></div></div>
            <div className="absolute top-3 right-3 flex flex-col space-y-1"><span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">Verified</span></div>
          </div>
          <div className="p-4">
            <div className="mb-3"><h3 className="font-semibold text-gray-900 text-sm leading-tight mb-1 line-clamp-2">Red Fort Guided Tour</h3></div>
            <div className="space-y-1 mb-3 text-xs text-gray-600">
              <div className="flex items-center"><i className="ri-map-pin-line mr-1"></i><span>Delhi</span></div>
              <div className="flex items-center"><i className="ri-calendar-line mr-1"></i><span>18 Oct 2025, 10:00 AM</span></div>
              <div className="flex items-center justify-between"><div className="flex items-center"><i className="ri-group-line mr-1"></i><span>10 tickets</span></div><span className="text-gray-500">Instant confirmation</span></div>
            </div>
            <div className="mb-3 pb-3 border-b border-gray-100"><div className="flex items-baseline"><span className="text-lg font-bold text-gray-900">$25</span><span className="text-sm text-gray-600 ml-1">/ticket</span></div><span className="text-xs text-gray-500">Incl. taxes</span></div>
            <div className="mb-3 text-xs"><div className="flex items-center justify-between"><span className="font-medium text-gray-900">Heritage Tours India</span><div className="flex items-center"><i className="ri-star-fill text-yellow-400 mr-1"></i><span className="text-gray-600">4.7</span></div></div><span className="text-gray-500">Usually replies &lt; 45m</span></div>
            <div className="flex space-x-2"><button onClick={() => openChat({ seller: 'Heritage Tours India', title: 'Red Fort Guided Tour', subtitle: 'Sightseeing' })} className="flex-1 bg-orange-600 text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-orange-700 transition-colors cursor-pointer">Chat</button><button className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer">View</button><button className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors cursor-pointer">Book</button></div>
          </div>
        </div>
      </div>
      <div onClick={()=>cllick()} className="flex items-center justify-between mt-2 bg-white rounded-lg border border-gray-200 px-6 py-2">
        <div className="text-sm text-gray-600">Showing 1–16 of 284 listings</div>
        <div className="flex items-center space-x-2"><button className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">Previous</button><button className="px-3 py-2 text-sm bg-orange-600 text-white rounded-lg cursor-pointer">1</button><button className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">2</button><button className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">3</button><span className="px-2 text-gray-400">...</span><button className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">Next</button></div>
        <div className="flex items-center space-x-2 text-sm text-gray-600"><span>Page size:</span><select className="border border-gray-300 rounded px-2 py-1 pr-8"><option value="16">16</option><option value="32">32</option><option value="48">48</option></select></div>
      </div>
      <div onClick={()=>cllick()} className="mt-4 bottom-0 left-64 right-0 bg-white border-t border-gray-200 px-6 py-3 z-30">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">Last marketplace sync: 2 mins ago</div>
          <div className="flex items-center space-x-3"><button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 text-sm">Transactions</button>
          <Link
             to="/admin/marketplace/post"><button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-4 py-2 text-sm"><i className="ri-add-line mr-2"></i>Post Inventory</button></Link></div>
        </div>
      </div>
    </div>
  )
}

export default Marketplace
