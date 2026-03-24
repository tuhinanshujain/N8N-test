import React from 'react';

export interface BookingCreateFormProps {
  onSubmit?: (data: any) => void;
  onCancel?: () => void;
  initialData?: any;
}

export const BookingCreateForm: React.FC<BookingCreateFormProps> = ({ 
  onSubmit, 
  onCancel, 
  initialData 
}) => {
  return (
    <div>
      <h2>Create Booking Form</h2>
      <p>Booking create form component</p>
    </div>
  );
};

export default BookingCreateForm;
