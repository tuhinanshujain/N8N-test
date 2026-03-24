import React from 'react';
import { Icons } from '../../Icons';
import {SectionEditDrawerProps } from "../types"



export const SectionEditDrawer: React.FC<SectionEditDrawerProps> = ({
  isOpen,
  onClose,
  onSave,
  isSaving,
  title,
  subtitle,
  children,
}) => {
  if (!isOpen) return null;

  const handleSave = () => {
    if (onSave) {
      onSave();
      return;
    }
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[1px]" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-[520px] bg-white shadow-2xl flex flex-col">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-white">
          <div>
            <h2 className="text-lg font-bold text-gray-900">{title}</h2>
            {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <Icons.Close size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#F9FAFB]">
          {children}
        </div>

        <div className="px-6 py-4 bg-white border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <button
            onClick={onClose}
            disabled={Boolean(isSaving)}
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={Boolean(isSaving)}
            className="px-6 py-2 text-sm font-semibold text-white bg-[#FF6A1A] rounded-lg hover:bg-[#e65e15] disabled:opacity-50"
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </>
  );
};
