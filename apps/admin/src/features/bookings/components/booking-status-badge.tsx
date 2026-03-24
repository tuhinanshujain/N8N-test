import React from 'react';

export interface BookingStatusBadgeProps {
  status: string;
  size?: 'small' | 'medium' | 'large';
}

export const BookingStatusBadge: React.FC<BookingStatusBadgeProps> = ({ 
  status, 
  size = 'medium' 
}) => {
  return (
    <div>
      <span>Booking Status: {status}</span>
      <p>Booking status badge component</p>
    </div>
  );
};

export default BookingStatusBadge;
