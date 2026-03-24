import React from 'react';
import { Customer } from '../customers.types';

export interface CustomerCardProps {
  customer: Customer;
  onView?: (customer: Customer) => void;
  onEdit?: (customer: Customer) => void;
  onDelete?: (customer: Customer) => void;
}

export const CustomerCard: React.FC<CustomerCardProps> = ({ 
  customer, 
  onView, 
  onEdit, 
  onDelete 
}) => {
  return (
    <div>
      <h3>{customer.firstName} {customer.lastName}</h3>
      <p>Customer card component</p>
    </div>
  );
};

export default CustomerCard;
