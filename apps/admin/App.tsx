
import React, { useState } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import ProtectedRoute from './src/Routes/ProtecutedRoute.jsx';
import Admin  from "./src/Routes/Admin.jsx"

import LoginPage from './src/features/auth/pages/LoginPage.js';
import SignupPage from './src/features/auth/pages/SignupPage.js';
import Onboarding from './src/features/onboarding/Onboarding.jsx'
import OnboardingFinal from './src/features/onboarding/OnboardingFinal.jsx'

export default function App() {
 
  return (
    <div className="flex min-h-screen bg-[#F7F7F7]"> 
        <main
        className={`flex-1 min-h-screen overflow-auto transition-all duration-300  `}
      >
<Routes>
  {/* Public routes */}
  <Route path="/login" element={<LoginPage />} />
  <Route path="/signup" element={<SignupPage />} />
  <Route path="onboarding" element={<Onboarding />} />
  <Route path="onboardingFinal" element={<OnboardingFinal/>} />

  {/* Protected Admin */}
  <Route
    path="/admin/*"
    element={
      <ProtectedRoute>
        <Admin />
      </ProtectedRoute>
    }
  /> 
  <Route path="/" element={<Navigate to="/login" replace />} />
  <Route path="*" element={<Navigate to="/login" replace />} />
</Routes>
</main>
    </div>
);
}