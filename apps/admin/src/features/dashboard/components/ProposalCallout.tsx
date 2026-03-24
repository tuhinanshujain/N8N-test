import React from 'react';
import { Button } from '@travnet/ui';

export const ProposalCallout: React.FC = () => {
  return (
    <div className="bg-gradient-to-br from-primary-500 to-orange-400 text-white rounded-2xl shadow-md p-6">
      <h4 className="text-lg font-bold mb-1">Build a proposal</h4>
      <p className="text-sm text-white/90 mb-4">Jump to Itinerary & Quotation Builder to craft a client-ready deck.</p>
      <Button variant="outline" size="md" className="bg-white text-primary-600 hover:text-primary-700">
        Go to Itineraries
      </Button>
    </div>
  );
};
