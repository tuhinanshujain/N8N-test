import React from 'react';

const NotificationSettings: React.FC = () => {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Notification Settings</h3>
        <button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-2 text-sm">
          <i className="ri-save-line mr-2"></i>Save All Settings
        </button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-white border border-gray-200 rounded-lg p-2">
            <button className="w-full text-left p-3 rounded-lg mb-1 transition-colors flex items-center space-x-3 bg-orange-50 text-orange-600 border border-orange-200">
              <i className="ri-mail-line"></i><span className="text-sm font-medium">Email Notifications</span>
            </button>
            <button className="w-full text-left p-3 rounded-lg mb-1 transition-colors flex items-center space-x-3 text-gray-700 hover:bg-gray-50">
              <i className="ri-notification-3-line"></i><span className="text-sm font-medium">Push Notifications</span>
            </button>
            <button className="w-full text-left p-3 rounded-lg mb-1 transition-colors flex items-center space-x-3 text-gray-700 hover:bg-gray-50">
              <i className="ri-message-3-line"></i><span className="text-sm font-medium">SMS Notifications</span>
            </button>
            <button className="w-full text-left p-3 rounded-lg mb-1 transition-colors flex items-center space-x-3 text-gray-700 hover:bg-gray-50">
              <i className="ri-alarm-warning-line"></i><span className="text-sm font-medium">System Alerts</span>
            </button>
          </div>
        </div>
        <div className="lg:col-span-3">
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h4 className="font-medium text-gray-900">Email Notification Preferences</h4>
                <p className="text-sm text-gray-600 mt-1">Configure when and how you receive email notifications</p>
              </div>
              <button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-2 py-1 text-xs">
                <i className="ri-settings-3-line mr-2"></i>Email Settings
              </button>
            </div>
            {[
              { label: 'Booking Confirmations', desc: 'Receive emails when bookings are confirmed', checked: true, schedule: true },
              { label: 'Booking Cancellations', desc: 'Receive emails when bookings are cancelled', checked: true, schedule: true },
              { label: 'Payment Received', desc: 'Receive emails when payments are processed', checked: true, schedule: true },
              { label: 'New User Registrations', desc: 'Receive emails when new users register', checked: false, schedule: false },
              { label: 'System Updates', desc: 'Receive emails about system updates and maintenance', checked: true, schedule: true },
              { label: 'Marketing Communications', desc: 'Receive promotional emails and newsletters', checked: false, schedule: false },
            ].map((item) => (
              <div key={item.label} className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input className="sr-only peer" type="checkbox" defaultChecked={item.checked} />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                      </label>
                      <div>
                        <h5 className="text-sm font-medium text-gray-900">{item.label}</h5>
                        <p className="text-xs text-gray-500">{item.desc}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <select className="px-3 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8" disabled={!item.schedule}>
                      <option value="immediate">Immediate</option>
                      <option value="hourly">Hourly</option>
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Emails Sent Today</p>
              <p className="text-2xl font-bold text-blue-600">127</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center"><i className="ri-mail-line text-blue-600 text-xl"></i></div>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Push Notifications</p>
              <p className="text-2xl font-bold text-green-600">45</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center"><i className="ri-notification-3-line text-green-600 text-xl"></i></div>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">SMS Sent</p>
              <p className="text-2xl font-bold text-purple-600">8</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center"><i className="ri-message-3-line text-purple-600 text-xl"></i></div>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">System Alerts</p>
              <p className="text-2xl font-bold text-red-600">3</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center"><i className="ri-alarm-warning-line text-red-600 text-xl"></i></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationSettings;
