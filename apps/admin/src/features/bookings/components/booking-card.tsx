import React from 'react';

export interface BookingCardProps {
  booking: any;
  onView?: (booking: any) => void;
  onEdit?: (booking: any) => void;
  onDelete?: (booking: any) => void;
}

export const BookingCard: React.FC<BookingCardProps> = ({ 
  booking, 
  onView, 
  onEdit, 
  onDelete 
}) => {
  return (
    <div>
      <h3>Booking Card</h3>
      <p>Booking card component</p>
    </div>
  );
};

export default BookingCard;
