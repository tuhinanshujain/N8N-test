import React from 'react';

export interface AccountSummaryProps {
  data?: any;
}

export const AccountSummary: React.FC<AccountSummaryProps> = ({ data }) => {
  return (
    <div>
      <h3>Account Summary</h3>
      <p>Account summary component</p>
    </div>
  );
};

export default AccountSummary;