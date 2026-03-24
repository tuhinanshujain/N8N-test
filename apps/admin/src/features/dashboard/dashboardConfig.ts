import type React from 'react';

export type Metric = {
  label: string;
  value: string;
  icon: React.ComponentType<any>;
  accent: string;
};

export type Highlight = {
  title: string;
  meta: string;
  tone: keyof typeof toneBadge;
};

export type Task = {
  title: string;
  due: string;
  icon: React.ComponentType<any>;
  tone: keyof typeof toneBadge;
};

export const toneBadge = {
  blue: 'bg-blue-50 text-blue-700 border-blue-100',
  green: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  orange: 'bg-orange-50 text-orange-700 border-orange-100',
  purple: 'bg-purple-50 text-purple-700 border-purple-100',
} as const;
