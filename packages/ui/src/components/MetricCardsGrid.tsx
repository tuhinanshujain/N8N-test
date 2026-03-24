import React from 'react';
import clsx from 'clsx';

export type MetricCardsGridItem = {
  label: string;
  value: React.ReactNode;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  accentClass: string;
};

export interface MetricCardsGridProps extends React.HTMLAttributes<HTMLDivElement> {
  items: MetricCardsGridItem[];
}

export const MetricCardsGrid: React.FC<MetricCardsGridProps> = ({ items, className, ...rest }) => {
  return (
    <div
      className={clsx(
        'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4',
        className,
      )}
      {...rest}
    >
      {items.map((metric) => (
        <div
          key={metric.label}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4 hover:-translate-y-0.5 hover:shadow-md transition-transform"
        >
          <div
            className={clsx(
              'w-12 h-12 rounded-xl bg-gradient-to-br text-white flex items-center justify-center shadow-inner',
              metric.accentClass,
            )}
          >
            <metric.icon size={22} />
          </div>
          <div>
            <p className="text-sm text-gray-500">{metric.label}</p>
            <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
};
