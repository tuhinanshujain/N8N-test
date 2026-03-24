import { useState, useEffect } from 'react';

export const useAccounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Accounts logic will be added here
  }, []);

  return {
    accounts,
    loading,
    error,
    setAccounts,
    setLoading,
    setError,
  };
};
