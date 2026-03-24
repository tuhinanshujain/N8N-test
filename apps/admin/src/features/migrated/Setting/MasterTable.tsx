import React, { useMemo, useState } from 'react';
import { Search, Plus, Pencil, Trash2, X } from 'lucide-react';

export interface MasterColumn {
  header: string;
  accessor: string;
  render?: (row: any) => React.ReactNode;
  width?: string;
}

interface MasterTableProps {
  title: string;
  description?: string;
  columns: MasterColumn[];
  data: any[];
  onAdd?: (value: any) => void;
  onEdit?: (row: any, value: any) => void;
  onDelete?: (row: any) => void;
}

const emptyInitial = (columns: MasterColumn[]) =>
  columns.reduce((acc, c) => ({ ...acc, [c.accessor]: '' }), {});

export const MasterTable: React.FC<MasterTableProps> = ({ title, description, columns, data, onAdd, onEdit, onDelete }) => {
  const [query, setQuery] = useState('');
  const [isModalOpen, setModalOpen] = useState(false);
  const [editRow, setEditRow] = useState<any | null>(null);
  const [formState, setFormState] = useState<any>(emptyInitial(columns));

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    if (!q) return data;
    return data.filter((row) =>
      Object.values(row || {}).some((v) => String(v || '').toLowerCase().includes(q))
    );
  }, [data, query]);

  const openModal = (row?: any) => {
    if (row) {
      setEditRow(row);
      setFormState({ ...emptyInitial(columns), ...row });
    } else {
      setEditRow(null);
      setFormState(emptyInitial(columns));
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditRow(null);
    setFormState(emptyInitial(columns));
  };

  const handleSubmit = () => {
    if (editRow && onEdit) {
      onEdit(editRow, formState);
    } else if (!editRow && onAdd) {
      onAdd(formState);
    }
    closeModal();
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-gray-100">
        <div className="flex flex-col">
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          {description && <p className="text-xs text-gray-500">{description}</p>}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search..."
              className="pl-8 pr-3 py-2 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-slate-50"
            />
          </div>
          {onAdd && (
            <button
              onClick={() => openModal()}
              className="inline-flex items-center gap-2 px-3 py-2 bg-primary-500 text-white text-sm font-semibold rounded-lg shadow-sm hover:bg-primary-600"
            >
              <Plus size={16} /> Add New
            </button>
          )}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.header}
                  className="px-4 py-3 text-left font-semibold"
                  style={col.width ? { width: col.width } : undefined}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map((row, idx) => (
              <tr key={row.id || idx} className="hover:bg-gray-50">
                {columns.map((col) => (
                  <td key={col.header} className="px-4 py-3 text-gray-800">
                    {col.render ? col.render(row) : row[col.accessor]}
                  </td>
                ))}
                {(onEdit || onDelete) && (
                  <td className="px-4 py-3 text-right text-gray-500 flex items-center justify-end gap-2">
                    {onEdit && (
                      <button
                        className="p-1.5 rounded-md hover:bg-gray-100"
                        onClick={() => openModal(row)}
                        title="Edit"
                      >
                        <Pencil size={16} />
                      </button>
                    )}
                    {onDelete && (
                      <button
                        className="p-1.5 rounded-md hover:bg-red-50 text-red-600"
                        onClick={() => onDelete(row)}
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td className="px-4 py-6 text-center text-gray-500" colSpan={columns.length + 1}>
                  No records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px] z-50 flex items-center justify-center px-4">
          <div className="w-full max-w-lg bg-white border border-gray-200 rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  {editRow ? 'Edit' : 'Add'} {title.slice(0, -1)}
                </p>
                <h3 className="text-lg font-bold text-gray-900">{editRow ? 'Update Entry' : 'Create Entry'}</h3>
              </div>
              <button onClick={closeModal} className="p-2 rounded-full hover:bg-gray-100">
                <X size={18} className="text-gray-500" />
              </button>
            </div>
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
              {columns.map((col) => (
                <div key={col.accessor} className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600">{col.header}</label>
                  <input
                    value={formState[col.accessor] ?? ''}
                    onChange={(e) => setFormState({ ...formState, [col.accessor]: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={closeModal} className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={handleSubmit} className="px-4 py-2 rounded-lg bg-primary-500 text-white text-sm font-semibold hover:bg-primary-600">
                {editRow ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MasterTable;
