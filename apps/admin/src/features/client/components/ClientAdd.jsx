import React from 'react'
import { Link, useNavigate } from 'react-router-dom'

export default function ClientAdd() {
  const navigate = useNavigate()
  return (
<>
<div className="p-6 pt-20">
     <div className=" w-auto flex items-center justify-between fixed top-16 navbar-offset-left-64 right-0 bg-white px-6 py-3 z-20 shadow-sm">
          <div className="flex items-center space-x-2 text-sm ">
          <Link to={"/admin/dashboard"}><span className="text-orange-600 font-semibold">Home</span></Link>
            <i className="ri-arrow-right-s-line text-gray-400 text-xs pt-1"></i>
            <Link to={"/admin/clientsCustomer"}><span className="text-orange-600 font-semibold">Client &amp; Customer</span></Link>
              <i className="ri-arrow-right-s-line text-gray-400 text-xs pt-1"></i>
            <span className="text-orange-600 font-semibold">Add Client</span>
             </div> 
          </div>

  <form className="space-y-6">
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Create Client</h3>
      </div>
      <div className="p-6">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Client ID</label>
            <div className="w-full">
              <div className="relative">
                <input className="w-full pl-3 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200  bg-gray-50" readOnly value="CL-2025-9539" />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Client Type <span className="text-red-500">*</span></label>
            <div className="w-full">
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8  " required>
                <option value="">No options available</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Full Name <span className="text-red-500">*</span></label>
            <div className="w-full">
              <div className="relative">
                <input className="w-full pl-3 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200  " placeholder="Enter full name" required defaultValue="" />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Company Name <span className="text-red-500">*</span></label>
            <div className="w-full">
              <div className="relative">
                <input className="w-full pl-3 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200  " placeholder="Enter company name" required defaultValue="" />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email <span className="text-red-500">*</span></label>
            <div className="w-full">
              <div className="relative">
                <input className="w-full pl-3 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200  " placeholder="Enter email address" required type="email" defaultValue="" />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Phone <span className="text-red-500">*</span></label>
            <div className="w-full">
              <div className="relative">
                <input className="w-full pl-3 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200  " placeholder="Enter phone number" required defaultValue="" />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Alternate Phone</label>
            <div className="w-full">
              <div className="relative">
                <input className="w-full pl-3 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200  " placeholder="Enter alternate phone" defaultValue="" />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nationality <span className="text-red-500">*</span></label>
            <div className="w-full">
              <div className="relative">
                <input className="w-full pl-3 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200  " placeholder="Enter nationality" required defaultValue="" />
              </div>
            </div>
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
            <div className="w-full">
              <div className="relative">
                <input className="w-full pl-3 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200  " placeholder="Enter full address" defaultValue="" />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Language <span className="text-red-500">*</span></label>
            <div className="w-full">
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8  " required>
                <option value="">No options available</option>
              </select>
            </div>
          </div>
          {/* New Fields Start */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Marketing Consent <span className="text-red-500">*</span></label>
            <div className="w-full">
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8" required>
                <option value="">Select...</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Client Loyalty Tier</label>
            <div className="w-full">
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8">
                <option value="">Select...</option>
                <option value="Bronze">Bronze</option>
                <option value="Silver">Silver</option>
                <option value="Gold">Gold</option>
                <option value="Platinum">Platinum</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Total Spend</label>
            <div className="w-full">
              <input className="w-full pl-3 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200" placeholder="Enter total spend (e.g., $10,500.00)" type="number" min="0" step="0.01" defaultValue="" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Client Tags</label>
            <div className="w-full">
              <input className="w-full pl-3 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200" placeholder="E.g., VIP, Frequent Traveler, Corporate" defaultValue="" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Data Retention Consent <span className="text-red-500">*</span></label>
            <div className="w-full">
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8" required>
                <option value="">Select...</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Referral Source</label>
            <div className="w-full">
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8">
                <option value="">Select...</option>
                <option value="Website">Website</option>
                <option value="Partner">Partner</option>
                <option value="Word of Mouth">Word of Mouth</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Account Manager</label>
            <div className="w-full">
              <input className="w-full pl-3 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200" placeholder="Enter agent/team member ID or name" defaultValue="" />
            </div>
          </div>
          {/* New Fields End */}
        </div>
      </div>
    </div>

    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Travel &amp; Proposal Details</h3>
      </div>
      <div className="p-6">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Destinations</label>
            <div className="space-y-2 max-h-32 overflow-y-auto border border-gray-300 rounded-lg p-3">
              <label className="flex items-center space-x-2"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" />
                <span className="text-sm text-gray-700">Europe</span></label>
              <label className="flex items-center space-x-2"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" />
                <span className="text-sm text-gray-700">Asia</span></label>
              <label className="flex items-center space-x-2"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" />
                <span className="text-sm text-gray-700">North America</span></label>
              <label className="flex items-center space-x-2"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" />
                <span className="text-sm text-gray-700">South America</span></label>
              <label className="flex items-center space-x-2"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" />
                <span className="text-sm text-gray-700">Africa</span></label>
              <label className="flex items-center space-x-2"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" />
                <span className="text-sm text-gray-700">Oceania</span></label>
              <label className="flex items-center space-x-2"><input className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" type="checkbox" />
                <span className="text-sm text-gray-700">Middle East</span></label>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Travel Type</label>
            <div className="w-full">
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8  ">
                <option value="">No options available</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Budget</label>
            <div className="flex space-x-2">
              <div className="w-full">
                <div className="relative">
                  <input className="w-full pl-3 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200  flex-1" placeholder="Enter budget" type="number" defaultValue="" />
                </div>
              </div>
              <div className="w-full">
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8  w-24">
                  <option value="">No options available</option>
                </select>
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Visa Assistance</label>
            <div className="flex items-center space-x-4">
              <label className="flex items-center space-x-2"><input className="text-orange-600 focus:ring-orange-500" type="radio" name="visaAssistance" />
                <span className="text-sm text-gray-700">Yes</span></label>
              <label className="flex items-center space-x-2"><input className="text-orange-600 focus:ring-orange-500" type="radio" defaultChecked name="visaAssistance" />
                <span className="text-sm text-gray-700">No</span></label>
            </div>
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Special Requests</label>
            <textarea placeholder="Enter any special requests or notes" rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"></textarea>
          </div>
        </div>
      </div>
    </div>

    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Assignment &amp; Tracking</h3>
      </div>
      <div className="p-6">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Assigned Agent <span className="text-red-500">*</span></label>
            <div className="w-full">
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8  " required>
                <option value="">No options available</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <div className="w-full">
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8  ">
                <option value="">No options available</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
            <div className="flex items-center space-x-2">
              <div className="w-full">
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8  flex-1">
                  <option value="">No options available</option>
                </select>
              </div>
              <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full border bg-yellow-100 text-yellow-700 border-yellow-200">Medium</span>
            </div>
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Internal Notes</label>
            <textarea placeholder="Enter internal notes about this client" rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"></textarea>
          </div>
            <Link to={"/admin/clientsadd"}> <button className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-md px-4 py-2 text-sm">
               <i className="ri-add-line mr-2"></i>
               Save Client
        </button></Link>
        
        </div>
      </div>
    </div>
  </form>
</div>
</>
  )
}





