
import React, { useEffect, useState } from 'react';
import { Icons } from '../../Icons';
import { StatusChangeModalProps } from '../types';

export const StatusChangeModal: React.FC<StatusChangeModalProps> = ({ isOpen, onClose, currentStatus, onStatusChange }) => {
  const [nextStatus, setNextStatus] = useState(currentStatus);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (isOpen) {
      setNextStatus(currentStatus);
      setNote('');
    }
  }, [currentStatus, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!nextStatus) {
      return;
    }
    onStatusChange?.(nextStatus, note || undefined);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-md rounded-xl shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
            <h3 className="font-bold text-gray-900">Change Status</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><Icons.Close size={20} /></button>
        </div>

        <div className="p-5 space-y-4">
            <div className="flex items-center gap-4 text-sm">
                <div className="flex-1">
                    <span className="block text-xs text-gray-500 mb-1">Current</span>
                    <span className="px-2 py-1 bg-gray-100 rounded text-gray-700 font-medium">{currentStatus}</span>
                </div>
                <Icons.ArrowRightLeft size={16} className="text-gray-300" />
                <div className="flex-1">
                    <span className="block text-xs text-gray-500 mb-1">New Status</span>
                    <select
                        value={nextStatus}
                        onChange={(event) => setNextStatus(event.target.value)}
                        className="w-full px-2 py-1 bg-white border border-gray-300 rounded text-gray-900 font-medium focus:ring-2 focus:ring-primary-500"
                    >
                        <option>New</option>
                        <option>Follow-Up</option>
                        <option>Quoted</option>
                        <option>Quotation Sent</option>
                        <option>In Progress</option>
                        <option>Converted</option>
                        <option>Closed</option>
                        <option>Lost</option>
                    </select>
                </div>
            </div>

            <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">Reason / Comment <span className="text-red-500">*</span></label>
                <textarea 
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    rows={3} 
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none resize-none"
                    placeholder="Add context for this change..."
                ></textarea>
            </div>

            <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">Next Follow-Up (Optional)</label>
                <input type="datetime-local" className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
            </div>

            <div className="flex items-center gap-2 pt-2">
                <input type="checkbox" id="notify" className="rounded border-gray-300 text-primary-500 focus:ring-primary-500" />
                <label htmlFor="notify" className="text-sm text-gray-600">Notify client via Email/WhatsApp</label>
            </div>
        </div>

        <div className="px-5 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
            <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800">Cancel</button>
            <button onClick={handleSave} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 hover:bg-primary-600 rounded-lg shadow-sm">Save Change</button>
        </div>
      </div>
    </div>
  );
};
