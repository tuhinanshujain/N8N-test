import React from 'react';
import clsx from 'clsx';
import { Button as UiButton, Card as UiCard, type ButtonProps } from '@travnet/ui';

type OpsButtonVariant = 'default' | 'outline' | 'ghost';
type OpsButtonSize = 'sm' | 'md' | 'icon';
type OpsButtonProps = Omit<ButtonProps, 'variant' | 'size'> & {
  variant?: OpsButtonVariant;
  size?: OpsButtonSize;
};

export const Card = React.memo(({
  className = '',
  children,
  hoverable = false
}: {
  className?: string;
  children: React.ReactNode;
  hoverable?: boolean;
}) => (
  <UiCard
    unstyled
    className={clsx('bg-white rounded-2xl border border-slate-200', hoverable && 'shadow-sm transition-all hover:shadow-md', className)}
  >
    {children}
  </UiCard>
));

export const CardHeader = React.memo(({ className = '', children }: { className?: string; children: React.ReactNode }) => (
  <div className={clsx('px-4 py-3', className)}>{children}</div>
));

export const CardTitle = React.memo(({ className = '', children }: { className?: string; children: React.ReactNode }) => (
  <div className={clsx('text-base font-semibold text-slate-900', className)}>{children}</div>
));

export const CardContent = React.memo(({ className = '', children }: { className?: string; children: React.ReactNode }) => (
  <div className={clsx('p-4', className)}>{children}</div>
));

export const Separator = React.memo(({ className = '' }: { className?: string }) => (
  <div className={clsx('h-px w-full bg-slate-200', className)} />
));

export const Badge = React.memo(({ className = '', children }: { className?: string; children: React.ReactNode }) => (
  <span className={clsx('inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium', className)}>{children}</span>
));

export const Button = React.memo(({ className = '', children, variant = 'default', size = 'md', ...props }: OpsButtonProps) => {
  const base = 'rounded-md font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
  const variants: Record<OpsButtonVariant, string> = {
    default: 'bg-slate-900 text-white hover:bg-slate-800',
    outline: 'border border-slate-200 text-slate-700 bg-white hover:bg-slate-50',
    ghost: 'bg-transparent text-slate-700 hover:bg-slate-100'
  };
  const sizes: Record<OpsButtonSize, string> = {
    md: 'px-3 py-2 text-sm',
    sm: 'px-2.5 py-1.5 text-xs',
    icon: 'h-9 w-9 inline-flex items-center justify-center'
  };

  return (
    <UiButton unstyled className={clsx(base, variants[variant], sizes[size], className)} {...props}>
      {children}
    </UiButton>
  );
});

export const Input = React.memo((props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input
    {...props}
    className={clsx(
      'h-9 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300',
      props.className
    )}
  />
));

export const Select = React.memo((props: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select
    {...props}
    className={clsx(
      'h-9 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300',
      props.className
    )}
  />
));

export const Table = React.memo(({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <table className={clsx('w-full border-collapse', className)}>{children}</table>
));

export const TableHeader = React.memo(({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <thead className={className}>{children}</thead>
));

export const TableBody = React.memo(({ children }: { children: React.ReactNode }) => <tbody>{children}</tbody>);

export const TableRow = React.memo(({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <tr className={clsx(className)}>{children}</tr>
));

export const TableHead = React.memo(({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <th className={clsx('px-4 py-2 text-left font-medium text-slate-600', className)}>{children}</th>
));

export const TableCell = React.memo(({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <td className={clsx('px-4 py-3 align-top', className)}>{children}</td>
));
