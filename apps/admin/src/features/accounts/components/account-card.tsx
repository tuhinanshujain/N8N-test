import React from 'react';

export interface AccountCardProps {
  account?: any;
  onView?: (account: any) => void;
  onEdit?: (account: any) => void;
  onDelete?: (account: any) => void;
}

export const AccountCard: React.FC<AccountCardProps> = ({ 
  account, 
  onView, 
  onEdit, 
  onDelete 
}) => {
  return (
    <div>
      <h3>Account Card</h3>
      <p>Account card component</p>
    </div>
  );
};

export default AccountCard;
