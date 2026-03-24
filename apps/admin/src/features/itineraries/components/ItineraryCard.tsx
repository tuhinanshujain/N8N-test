import React from "react";
import { Icons } from "../../Icons";
import { Link } from "react-router-dom";

export interface ItineraryCardModel {
  id: string;
  name: string;
  destinations: string[];
  days: number;
  nights: number;
  status: string;
  createdBy?: string;
  updatedAt?: string;
  tags?: string[];
  destinationSummary?: string;
  durationLabel?: string;
}

interface ItineraryCardProps {
  itinerary: ItineraryCardModel;
  onView?: () => void;
  onEdit?: () => void;
  onDuplicate?: () => void;
  onShare?: () => void;
}

export const ItineraryCard: React.FC<ItineraryCardProps> = ({ itinerary, onView, onEdit, onDuplicate, onShare }) => {
  const destinationText = itinerary.destinationSummary || itinerary.destinations?.join(", ");
  const durationText = itinerary.durationLabel || `${itinerary.days}D / ${itinerary.nights}N`;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col justify-between shadow-sm">
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">{itinerary.name}</h3>
          <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full border border-gray-200 text-gray-700">
            {itinerary.status}
          </span>
        </div>
        <p className="text-xs text-gray-500">
          {destinationText || "Destination not set"} • {durationText}
        </p>
        {itinerary.tags?.length ? (
          <div className="flex flex-wrap gap-1 mt-1">
            {itinerary.tags.map((tag) => (
              <span key={tag} className="px-2 py-[2px] rounded-full bg-slate-100 text-[11px] text-slate-600">
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <div className="mt-3 flex items-center justify-between text-[11px] text-gray-500">
        <span>{itinerary.createdBy ? `Created by ${itinerary.createdBy}` : ""}</span>
        {itinerary.updatedAt && <span>Updated {itinerary.updatedAt}</span>}
      </div>

      <div className="mt-3 flex items-center justify-between">
        <Link to={"/admin/itineraries/ITY-2025-001"}><button
          className="px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
        >
          View
        </button></Link>
        <div className="flex items-center gap-1">
          <button onClick={onView} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50">
            <Icons.Preview size={14} />
          </button>
          <button onClick={onEdit} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50">
            <Icons.Edit size={14} />
          </button>
          <button onClick={onDuplicate} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50">
            <Icons.Copy size={14} />
          </button>
          <button onClick={onShare} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50">
            <Icons.Share size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};
