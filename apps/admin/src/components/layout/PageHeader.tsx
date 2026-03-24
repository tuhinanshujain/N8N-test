import React from "react";

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  icon?: React.ComponentType<any>;
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  subtitle,
  eyebrow,
  icon: Icon,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={
        className ??
        "bg-white/90 backdrop-blur rounded-2xl border border-gray-200 shadow-sm p-5 flex flex-wrap gap-3 items-center justify-between"
      }
    >
      <div className="flex items-center gap-3">
        {Icon && (
          <div className="w-11 h-11 rounded-xl bg-primary-500 text-white flex items-center justify-center shadow-md">
            <Icon size={22} />
          </div>
        )}
        <div>
          {eyebrow && (
            <p className="text-xs font-semibold uppercase text-gray-400">{eyebrow}</p>
          )}
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
      </div>

      {actions && <div className="flex items-center gap-3 flex-wrap">{actions}</div>}
    </div>
  );
}
