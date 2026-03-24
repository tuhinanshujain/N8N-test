import React, { useState } from 'react'

function Communication() {
  const [selectedChat, setSelectedChat] = useState(0);
  const [message, setMessage] = useState('');

  const conversations = [
    {
      id: 0,
      name: "Sarah Johnson",
      company: "Global Travel Solutions",
      lastMessage: "Thanks for the booking details. I'll get back to you with the quote by tomorrow.",
      time: "2 hours ago",
      unreadCount: 2,
      isOnline: true,
      avatar: "https://readdy.ai/api/search-image?query=Professional%20female%20travel%20agent%20with%20friendly%20smile%20in%20modern%20office%20setting%2C%20business%20attire%2C%20confident%20and%20approachable%20demeanor%2C%20high%20quality%20portrait%20photography&width=40&height=40&seq=chat1&orientation=squarish"
    },
    {
      id: 1,
      name: "Michael Chen",
      company: "Asia Pacific Adventures",
      lastMessage: "The group tour package looks perfect. Can we schedule a call to discuss?",
      time: "1 day ago",
      unreadCount: 0,
      isOnline: false,
      avatar: "https://readdy.ai/api/search-image?query=Professional%20male%20travel%20agent%20with%20warm%20smile%20in%20modern%20office%20environment%2C%20business%20casual%20attire%2C%20experienced%20and%20trustworthy%20appearance%2C%20high%20quality%20portrait&width=40&height=40&seq=chat2&orientation=squarish"
    },
    {
      id: 2,
      name: "Emma Rodriguez",
      company: "European Escapes",
      lastMessage: "I have some great options for the honeymoon package. Let me share the details.",
      time: "3 days ago",
      unreadCount: 1,
      isOnline: true,
      avatar: "https://readdy.ai/api/search-image?query=Professional%20female%20travel%20consultant%20with%20bright%20smile%20in%20elegant%20office%20space%2C%20sophisticated%20business%20attire%2C%20welcoming%20and%20professional%20demeanor%2C%20high%20quality%20headshot&width=40&height=40&seq=chat3&orientation=squarish"
    }
  ];

  const messages = [
    {
      id: 1,
      text: "Hi! I saw your inquiry about the luxury European tour package. I have some excellent options that might interest you.",
      time: "10:30 AM",
      isOwn: false
    },
    {
      id: 2,
      text: "That sounds great! I'm looking for a 10-day tour for 4 people in September. What would be the best itinerary?",
      time: "10:35 AM",
      isOwn: true
    },
    {
      id: 3,
      text: "Perfect timing! September is ideal for Europe. I recommend starting in Paris, then Rome, Barcelona, and ending in Amsterdam. I can arrange luxury accommodations and private transfers.",
      time: "10:40 AM",
      isOwn: false
    },
    {
      id: 4,
      text: "That itinerary sounds perfect. What would be the estimated cost including flights from New York?",
      time: "10:45 AM",
      isOwn: true
    },
    {
      id: 5,
      text: "Thanks for the booking details. I'll get back to you with the quote by tomorrow.",
      time: "2 hours ago",
      isOwn: false
    }
  ];

  const handleSendMessage = () => {
    if (message.trim()) {
      // Here you would typically send the message to your backend
      console.log('Sending message:', message);
      setMessage('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Chat History</h1>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="px-6 py-3">
        <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
          <div className="flex items-center space-x-2">
            <button className="hover:text-orange-600 cursor-pointer">Home</button>
            <i className="ri-arrow-right-s-line"></i>
          </div>
          <div className="flex items-center space-x-2">
            <button className="hover:text-orange-600 cursor-pointer">Marketplace</button>
            <i className="ri-arrow-right-s-line"></i>
          </div>
          <div className="flex items-center space-x-2">
            <span>Chat History</span>
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
          {/* Conversations Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-full">
              <div className="p-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Conversations</h3>
              </div>
              <div className="overflow-y-auto h-full">
                {conversations.map((conversation) => (
                  <div
                    key={conversation.id}
                    className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                      selectedChat === conversation.id ? 'bg-orange-50 border-orange-200' : ''
                    }`}
                    onClick={() => setSelectedChat(conversation.id)}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="relative">
                        <img
                          alt={conversation.name}
                          className="w-10 h-10 rounded-full object-cover"
                          src={conversation.avatar}
                        />
                        {conversation.isOnline && (
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-medium text-gray-900 truncate">
                            {conversation.name}
                          </h4>
                          <span className="text-xs text-gray-500">{conversation.time}</span>
                        </div>
                        <p className="text-xs text-gray-600 mb-1">{conversation.company}</p>
                        <p className="text-sm text-gray-600 truncate">{conversation.lastMessage}</p>
                        {conversation.unreadCount > 0 && (
                          <div className="flex justify-end mt-2">
                            <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-medium text-white bg-orange-500 rounded-full">
                              {conversation.unreadCount}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-full flex flex-col">
              {/* Chat Header */}
              <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <img
                    alt="Avatar"
                    className="w-10 h-10 rounded-full object-cover"
                    src={conversations[selectedChat]?.avatar}
                  />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {conversations[selectedChat]?.name}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {conversations[selectedChat]?.company}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-1.5 text-sm">
                    <i className="ri-phone-line mr-2"></i>Call
                  </button>
                  <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-1.5 text-sm">
                    <i className="ri-video-line mr-2"></i>Video
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.isOwn ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      msg.isOwn 
                        ? 'bg-orange-500 text-white' 
                        : 'bg-gray-100 text-gray-900'
                    }`}>
                      <p className="text-sm">{msg.text}</p>
                      <p className={`text-xs mt-1 ${
                        msg.isOwn ? 'text-orange-100' : 'text-gray-500'
                      }`}>
                        {msg.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Message Input */}
              <div className="p-4 border-t border-gray-200">
                <div className="flex items-center space-x-3">
                  <button className="p-2 text-gray-500 hover:text-gray-700">
                    <i className="ri-attachment-line"></i>
                  </button>
                  <input
                    placeholder="Type your message..."
                    className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                  />
                  <button
                    onClick={handleSendMessage}
                    className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-1.5 text-sm"
                  >
                    <i className="ri-send-plane-line mr-2"></i>Send
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Communication
