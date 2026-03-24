import { useState, useEffect } from 'react';

export const useEnquiry = (id?: string) => {
  const [enquiry, setEnquiry] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (id) {
      // Enquiry logic will be added here
    }
  }, [id]);

  return {
    enquiry,
    loading,
    error,
    setEnquiry,
    setLoading,
    setError,
  };
};
