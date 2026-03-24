import { useState, useEffect } from 'react';

export const useAccount = (id?: string) => {
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (id) {
      // Account logic will be added here
    }
  }, [id]);

  return {
    account,
    loading,
    error,
    setAccount,
    setLoading,
    setError,
  };
};
