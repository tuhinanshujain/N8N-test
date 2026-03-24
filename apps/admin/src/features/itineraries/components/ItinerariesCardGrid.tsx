import React from "react";
import { useNavigate } from "react-router-dom";
import { ItineraryCard, ItineraryCardModel } from "./ItineraryCard";

interface ItinerariesCardGridProps {
  itineraries: ItineraryCardModel[];
  onDuplicate?: (itinerary: ItineraryCardModel) => void;
  onShare?: (itinerary: ItineraryCardModel) => void;
}

export const ItinerariesCardGrid: React.FC<ItinerariesCardGridProps> = ({ itineraries, onDuplicate, onShare }) => {
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {itineraries.map((itn) => (
        <ItineraryCard
          key={itn.id}
          itinerary={itn}
          onView={() => navigate(`/itineraries/${encodeURIComponent(itn.id)}`)}
          onEdit={() => navigate(`/itineraries/${encodeURIComponent(itn.id)}`)}
          onDuplicate={() => onDuplicate?.(itn)}
          onShare={() => onShare?.(itn)}
        />
      ))}
    </div>
  );
};
