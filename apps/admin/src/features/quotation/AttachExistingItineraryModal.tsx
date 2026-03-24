import React, { useEffect, useMemo, useState } from "react";
import { Itinerary } from "../../types";
import { Icons } from "../Icons";
import { listItineraries } from "../itineraries/itineraries.api";

interface AttachExistingItineraryModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (itinerary: Itinerary) => void;
  title?: string;
  subtitle?: string;
  initialSelectedId?: string;
}

export const AttachExistingItineraryModal: React.FC<AttachExistingItineraryModalProps> = ({
  open,
  onClose,
  onSelect,
  title = "Attach existing itinerary",
  subtitle = "Choose a saved master itinerary to use for this quotation.",
  initialSelectedId
}) => {
  const [loading, setLoading] = useState(true);
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(initialSelectedId ?? "");

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    listItineraries({ page: 1, limit: 200 })
      .then((res) => {
        const rows = (res.items || []).map((item) => ({
          id: item.id,
          title: item.title || item.name || 'Untitled itinerary',
          destination: item.destination || (item.destinations?.[0] ?? ''),
          adults: 0,
          children: 0,
          days: item.dayCount ?? item.days ?? 0,
          totalValue: 0,
          currency: '',
        }));
        setItineraries(rows);
      })
      .catch(() => setItineraries([]))
      .finally(() => setLoading(false));
  }, [open]);

  useEffect(() => {
    if (!open) {
      setSearch("");
      setSelectedId(initialSelectedId ?? "");
    }
  }, [open, initialSelectedId]);

  const filtered = useMemo(() => {
    return itineraries.filter((itn) => {
      if (!search) return true;
      const q = search.toLowerCase();
      const destination = (itn as any).destination || "";
      return (
        (itn.title ?? "").toLowerCase().includes(q) ||
        destination.toLowerCase().includes(q)
      );
    });
  }, [search, itineraries]);
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[80vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <p className="text-sm font-semibold text-gray-900">{title}</p>
            <p className="text-xs text-gray-500">{subtitle}</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <Icons.Close size={16} />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <div className="relative">
            <Icons.Search size={14} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, destination, or tags..."
              className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-100"
            />
          </div>

          <div className="max-h-[55vh] overflow-y-auto pr-1">
            {loading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-16 bg-gray-100 border border-gray-200 rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center text-sm text-gray-500 py-10 border border-dashed border-gray-200 rounded-2xl">
                <p className="font-semibold text-gray-700">No itineraries found</p>
                <p className="text-xs text-gray-500">Try a different keyword or create a new itinerary.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {filtered.map((itn) => (
                  <button
                    key={itn.id}
                    type="button"
                    onClick={() => setSelectedId(itn.id)}
                    className={`w-full text-left rounded-2xl border px-4 py-3 transition ${
                      selectedId === itn.id
                        ? "border-orange-500 bg-orange-50/60"
                        : "border-slate-200 bg-white hover:shadow-sm hover:border-orange-400"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-gray-900">
                          {itn.title || "Untitled itinerary"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {(itn as any).destination || "Destination not set"}
                        </p>
                        <p className="text-[11px] text-gray-500">
                          {(itn as any).nights ?? itn.days?.length ?? 0} nights · {itn.adults} Adults
                          {itn.children ? `, ${itn.children} Children` : ""}
                        </p>
                      </div>
                      <div className="text-right space-y-1">
                        <p className="text-xs uppercase tracking-wide text-gray-500">Total value</p>
                        <p className="text-sm font-semibold text-gray-900">
                          {(itn as any).currency || "USD"} {(itn as any).totalValue ?? 0}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="px-5 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
          <div className="text-xs text-gray-600">
            {selectedId ? `Selected: ${filtered.find((f) => f.id === selectedId)?.title || selectedId}` : "No itinerary selected"}
          </div>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              disabled={!selectedId}
              onClick={() => {
                const chosen = itineraries.find((itn) => itn.id === selectedId);
                if (!chosen) return;
                onSelect(chosen);
              }}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-primary-500 rounded-md hover:bg-primary-600 disabled:opacity-60"
            >
              Attach itinerary
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
