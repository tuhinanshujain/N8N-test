import React from "react";

function OnboardingFinal() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1
                  className="text-2xl font-bold text-gray-900"
                  style={{ fontFamily: "Pacifico, serif" }}
                >
                  Travnet.io
                </h1>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="flex items-center">
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-full bg-[#EA580C] text-white flex items-center justify-center text-sm font-medium">
                    1
                  </div>
                  <div className="w-12 h-px bg-[#EA580C] mx-2"></div>
                  <div className="w-8 h-8 rounded-full bg-[#EA580C] text-white flex items-center justify-center text-sm font-medium">
                    2
                  </div>
                  <div className="w-12 h-px bg-[#EA580C] mx-2"></div>
                  <div className="w-8 h-8 rounded-full bg-[#EA580C] text-white flex items-center justify-center text-sm font-medium">
                    3
                  </div>
                </div>
                <span className="ml-3 text-sm text-gray-600">Step 3 of 3</span>
              </div>
            </div>
            <button className="text-gray-500 hover:text-gray-700 font-medium whitespace-nowrap cursor-pointer">
              Skip Tour
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
        <nav className="text-sm text-gray-500">
          Home &gt; Onboarding &gt; Step 3: Dashboard Tour
        </nav>
      </div>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-32">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            You're all set!
          </h1>
          <p className="text-xl text-gray-600 mb-12">
            Your agency profile is ready, and your Travnet.io account has been
            created. Let's help you get started.
          </p>

          <div className="mb-12">
            <div className="relative inline-block">
              <div className="w-48 h-48 mx-auto bg-gradient-to-br from-[#EA580C] to-orange-600 rounded-full flex items-center justify-center mb-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#EA580C]/20 to-transparent"></div>
                <i className="ri-flight-takeoff-line text-6xl text-white relative z-10"></i>
              </div>

              <div className="absolute -top-4 -left-4 w-4 h-4 bg-yellow-400 rotate-45 animate-bounce"></div>
              <div
                className="absolute -top-2 -right-6 w-3 h-3 bg-blue-400 rotate-12 animate-bounce"
                style={{ animationDelay: "0.5s" }}
              ></div>
              <div
                className="absolute -bottom-2 -left-8 w-3 h-3 bg-green-400 rotate-45 animate-bounce"
                style={{ animationDelay: "1s" }}
              ></div>
              <div
                className="absolute -bottom-4 -right-4 w-4 h-4 bg-purple-400 rotate-12 animate-bounce"
                style={{ animationDelay: "1.5s" }}
              ></div>
              <div
                className="absolute top-8 -right-12 w-2 h-2 bg-pink-400 rounded-full animate-bounce"
                style={{ animationDelay: "0.3s" }}
              ></div>
              <div
                className="absolute -top-8 left-12 w-3 h-3 bg-indigo-400 rotate-45 animate-bounce"
                style={{ animationDelay: "0.8s" }}
              ></div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md max-w-md mx-auto border border-gray-100">
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                Welcome to Travnet.io, Travel Pro Agency!
              </h2>
              <p className="text-gray-600">
                You're ready to start managing your travel business efficiently
                and connect with global opportunities.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <button className="bg-[#EA580C] hover:bg-orange-700 text-white font-semibold py-4 px-8 rounded-lg transition-colors duration-200 flex items-center justify-center whitespace-nowrap cursor-pointer">
              <i className="ri-guide-line text-xl mr-2"></i>Take the Guided Tour
            </button>
            <button className="border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-semibold py-4 px-8 rounded-lg transition-colors duration-200 whitespace-nowrap cursor-pointer">
              Skip Tour
            </button>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md max-w-md mx-auto mb-12 border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center justify-center">
              <i className="ri-checkbox-circle-line text-[#EA580C] text-xl mr-2"></i>
              Setup Complete
            </h3>
            <div className="space-y-3 text-left">
              <div className="flex items-center">
                <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center mr-3">
                  <i className="ri-check-line text-white text-sm"></i>
                </div>
                <span className="text-gray-700">Agency profile set up</span>
              </div>
              <div className="flex items-center">
                <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center mr-3">
                  <i className="ri-check-line text-white text-sm"></i>
                </div>
                <span className="text-gray-700">Team members invited</span>
              </div>
              <div className="flex items-center">
                <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center mr-3">
                  <i className="ri-check-line text-white text-sm"></i>
                </div>
                <span className="text-gray-700">Wallet auto-created</span>
              </div>
              <div className="flex items-center">
                <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center mr-3">
                  <i className="ri-check-line text-white text-sm"></i>
                </div>
                <span className="text-gray-700">
                  Ready to transact in Marketplace
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <button className="text-gray-500 hover:text-gray-700 font-medium py-2 px-4 rounded flex items-center whitespace-nowrap cursor-pointer">
              <i className="ri-arrow-left-line mr-2"></i>Back
            </button>
            <button className="bg-[#EA580C] hover:bg-orange-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors duration-200 whitespace-nowrap cursor-pointer">
              Finish &amp; Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OnboardingFinal;