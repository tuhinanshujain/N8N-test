import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { fetchAdminBootstrap } from "../services/auth.service";
import { getAccessToken } from "../lib/auth";

const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const checkAuth = async () => {
      const token = getAccessToken();
      if (!token) {
        setStatus("unauthenticated");
        return;
      }

      try {
        const profile = await fetchAdminBootstrap();
        if (profile.needsOnboarding) {
          setStatus("needs-onboarding");
          return;
        }
        setStatus("authenticated");
      } catch (error) {
        setStatus("unauthenticated");
      }
    };

    checkAuth();
  }, []);

  if (status === "loading") {
    return <div>Loading...</div>;
  }

  if (status === "unauthenticated") {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (status === "needs-onboarding") {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
};

export default ProtectedRoute;
