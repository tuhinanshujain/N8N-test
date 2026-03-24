import React from 'react';
import clsx from 'clsx';

export type StatsGridItem = {
  label: string;
  value: React.ReactNode;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  colorClass: string;
  /** Optional right-aligned badge/pill content */
  badge?: React.ReactNode;
};

export interface StatsGridProps extends React.HTMLAttributes<HTMLDivElement> {
  items: StatsGridItem[];
}

export const StatsGrid: React.FC<StatsGridProps> = ({ items, className, ...rest }) => {
  return (
    <div
      className={clsx('grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4', className)}
      {...rest}
    >
      {items.map((stat, i) => (
        <div
          key={i}
          className="bg-white p-3 sm:p-4 rounded-xl border border-gray-200 flex items-center gap-2 sm:gap-3 shadow-sm transition-all duration-150 hover:shadow-md hover:-translate-y-[1px] hover:border-gray-300"
        >
          <div
            className={clsx(
              'w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-white shrink-0',
              stat.colorClass,
            )}
          >
            <stat.icon size={18} className="sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0 flex-1 flex flex-col justify-center gap-0.5">
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-base sm:text-lg font-bold leading-tight truncate mr-2">
                {stat.value}
              </h4>
              {stat.badge && (
                <div className="flex-shrink-0">
                  {stat.badge}
                </div>
              )}
            </div>
            <p className="text-[11px] sm:text-sm text-gray-600 leading-tight break-words">{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
};
