import React from "react";

export interface PageShellProps {
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
}

export function PageShell({ children, className, contentClassName }: PageShellProps) {
  return (
    <div className={className ?? "min-h-full bg-surface"}>
      <div className={contentClassName ?? "p-4"}>{children}</div>
    </div>
  );
}
