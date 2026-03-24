import React from 'react';

export interface BookingsTableProps {
  data?: any[];
  loading?: boolean;
  onViewBooking?: (booking: any) => void;
  onExport?: () => void;
}

export const BookingsTable: React.FC<BookingsTableProps> = ({ 
  data, 
  loading, 
  onViewBooking, 
  onExport 
}) => {
  return (
    <div>
      <h3>Bookings Table</h3>
      <p>Bookings table component</p>
    </div>
  );
};

export default BookingsTable;
