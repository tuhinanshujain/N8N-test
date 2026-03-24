import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Icons } from './Icons';
import { Breadcrumbs } from '@travnet/ui';

type BreadcrumbItem = {
  path: string;
  label: string;
  isLast?: boolean;
};

export const Breadcrumb: React.FC = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  const breadcrumbItems: BreadcrumbItem[] = [];

  // Always add Home as the first breadcrumb
  breadcrumbItems.push({
    path: '/admin',
    label: 'Home',
    isLast: pathnames.length === 0
  });

  // Add other path segments
  let currentPath = '/admin';
  pathnames.forEach((name, index) => {
    currentPath += `/${name}`;
    const isLast = index === pathnames.length - 1;
    
    // Skip 'admin' as we already added 'Home'
    if (name === 'admin') return;

    // Preserve common entity IDs (e.g. ENQ-1001, ITY-2025-001) as-is
    let label = /^[A-Z]{2,}-[A-Z0-9-]+$/.test(name)
      ? name
      : name
          .split('-')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ');

    // Special case for IDs (numeric or UUIDs)
    if (/^\d+$/.test(name) || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(name)) {
      if (pathnames[index - 1] === 'enquiries') {
        label = 'Details';
      } else if (pathnames[index - 1] === 'edit') {
        label = 'Edit';
      } else if (pathnames[index - 1] === 'new') {
        label = 'New';
      }
    }

    breadcrumbItems.push({
      path: currentPath,
      label,
      isLast
    });
  });

  return (
    <Breadcrumbs
      className="flex items-center gap-0"
      separator={<Icons.ChevronRight size={12} className="text-gray-400" />}
      LinkComponent={Link}
      items={breadcrumbItems.map((item, index) => ({
        to: item.isLast ? undefined : item.path,
        label:
          index === 0 ? (
            <span className="inline-flex items-center gap-1">
              <Icons.Home size={14} className="text-gray-400" />
              <span>{item.label}</span>
            </span>
          ) : (
            item.label
          ),
      }))}
    />
  );
};
