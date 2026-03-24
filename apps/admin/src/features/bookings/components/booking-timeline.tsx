import React from 'react';

export interface BookingTimelineProps {
  booking: any;
  events?: any[];
}

export const BookingTimeline: React.FC<BookingTimelineProps> = ({ 
  booking, 
  events 
}) => {
  return (
    <div>
      <h3>Booking Timeline</h3>
      <p>Booking timeline component</p>
    </div>
  );
};

export default BookingTimeline;
