import { useState, useEffect } from 'react';

export const useOperations = () => {
  const [operations, setOperations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Operations logic will be added here
  }, []);

  return {
    operations,
    loading,
    error,
    setOperations,
    setLoading,
    setError,
  };
};
