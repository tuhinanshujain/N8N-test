import { useState, useEffect } from 'react';

export const useEnquiries = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Enquiries logic will be added here
  }, []);

  return {
    enquiries,
    loading,
    error,
    setEnquiries,
    setLoading,
    setError,
  };
};
