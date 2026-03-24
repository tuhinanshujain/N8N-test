import React from 'react'

function AppearanceSettings() {
  return (
    <div className="p-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Appearance Settings</h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            {/* Theme */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-4">Theme</h4>
              <div className="space-y-3">
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input className="w-4 h-4 text-orange-600 border-gray-300 focus:ring-orange-500" type="radio" value="light" defaultChecked name="theme" />
                  <div className="w-8 h-8 rounded border-2 bg-white border-gray-200"></div>
                  <span className="text-sm font-medium text-gray-700">Light</span>
                </label>
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input className="w-4 h-4 text-orange-600 border-gray-300 focus:ring-orange-500" type="radio" value="dark" name="theme" />
                  <div className="w-8 h-8 rounded border-2 bg-gray-900 border-gray-700"></div>
                  <span className="text-sm font-medium text-gray-700">Dark</span>
                </label>
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input className="w-4 h-4 text-orange-600 border-gray-300 focus:ring-orange-500" type="radio" value="auto" name="theme" />
                  <div className="w-8 h-8 rounded border-2 bg-gradient-to-r from-white to-gray-900"></div>
                  <span className="text-sm font-medium text-gray-700">Auto</span>
                </label>
              </div>
            </div>

            {/* Accent Color */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-4">Accent Color</h4>
              <div className="grid grid-cols-3 gap-3">
                <label className="flex flex-col items-center space-y-2 cursor-pointer">
                  <input className="sr-only" type="radio" value="orange" defaultChecked name="accentColor" />
                  <div className="w-8 h-8 rounded-full bg-orange-500 ring-2 ring-offset-2 ring-gray-400"></div>
                  <span className="text-xs text-gray-600">Orange</span>
                </label>
                <label className="flex flex-col items-center space-y-2 cursor-pointer">
                  <input className="sr-only" type="radio" value="blue" name="accentColor" />
                  <div className="w-8 h-8 rounded-full bg-blue-500"></div>
                  <span className="text-xs text-gray-600">Blue</span>
                </label>
                <label className="flex flex-col items-center space-y-2 cursor-pointer">
                  <input className="sr-only" type="radio" value="green" name="accentColor" />
                  <div className="w-8 h-8 rounded-full bg-green-500"></div>
                  <span className="text-xs text-gray-600">Green</span>
                </label>
                <label className="flex flex-col items-center space-y-2 cursor-pointer">
                  <input className="sr-only" type="radio" value="purple" name="accentColor" />
                  <div className="w-8 h-8 rounded-full bg-purple-500"></div>
                  <span className="text-xs text-gray-600">Purple</span>
                </label>
                <label className="flex flex-col items-center space-y-2 cursor-pointer">
                  <input className="sr-only" type="radio" value="red" name="accentColor" />
                  <div className="w-8 h-8 rounded-full bg-red-500"></div>
                  <span className="text-xs text-gray-600">Red</span>
                </label>
                <label className="flex flex-col items-center space-y-2 cursor-pointer">
                  <input className="sr-only" type="radio" value="teal" name="accentColor" />
                  <div className="w-8 h-8 rounded-full bg-teal-500"></div>
                  <span className="text-xs text-gray-600">Teal</span>
                </label>
              </div>
            </div>

            {/* Typography */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-4">Typography</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Font Size</label>
                  <div className="space-y-2">
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input className="w-4 h-4 text-orange-600 border-gray-300 focus:ring-orange-500" type="radio" value="small" name="fontSize" />
                      <span className="text-sm text-gray-700">Small</span>
                    </label>
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input className="w-4 h-4 text-orange-600 border-gray-300 focus:ring-orange-500" type="radio" value="medium" defaultChecked name="fontSize" />
                      <span className="text-base text-gray-700">Medium</span>
                    </label>
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input className="w-4 h-4 text-orange-600 border-gray-300 focus:ring-orange-500" type="radio" value="large" name="fontSize" />
                      <span className="text-lg text-gray-700">Large</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Font Family</label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8">
                    <option value="inter">Inter (Default)</option>
                    <option value="roboto">Roboto</option>
                    <option value="opensans">Open Sans</option>
                    <option value="lato">Lato</option>
                    <option value="poppins">Poppins</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Layout */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-4">Layout</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Sidebar Width</label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8">
                    <option value="narrow">Narrow</option>
                    <option value="normal">Normal</option>
                    <option value="wide">Wide</option>
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Compact Mode</label>
                    <p className="text-xs text-gray-500">Reduce spacing for more content</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input className="sr-only peer" type="checkbox" />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Show Breadcrumbs</label>
                    <p className="text-xs text-gray-500">Display navigation breadcrumbs</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input className="sr-only peer" type="checkbox" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                  </label>
                </div>
              </div>
            </div>

            {/* Visual Effects */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-4">Visual Effects</h4>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Smooth Animations</label>
                    <p className="text-xs text-gray-500">Enable transition animations</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input className="sr-only peer" type="checkbox" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Blur Effects</label>
                    <p className="text-xs text-gray-500">Add backdrop blur to modals</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input className="sr-only peer" type="checkbox" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Shadows</label>
                    <p className="text-xs text-gray-500">Show drop shadows on cards</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input className="sr-only peer" type="checkbox" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                  </label>
                </div>
              </div>
            </div>

            {/* Preview */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-4">Preview</h4>
              <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                    <i className="ri-settings-line text-white"></i>
                  </div>
                  <div>
                    <h5 className="font-medium text-gray-900">Sample Card</h5>
                    <p className="text-sm text-gray-600">This is how your interface will look</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button className="px-3 py-1 bg-orange-500 text-white rounded text-sm">Primary</button>
                  <button className="px-3 py-1 border border-gray-300 text-gray-700 rounded text-sm">Secondary</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AppearanceSettings

