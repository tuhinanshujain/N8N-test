import React from 'react';

export interface TenantGuardProps {
  children: React.ReactNode;
  requiredTenant?: string;
  fallback?: React.ReactNode;
}

export const TenantGuard: React.FC<TenantGuardProps> = ({
  children,
  requiredTenant,
  fallback = <div>Access denied: Invalid tenant</div>,
}) => {
  // Tenant guard logic would go here
  // For now, just render children
  return <>{children}</>;
};

export default TenantGuard;
