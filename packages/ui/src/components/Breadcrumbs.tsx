import React from 'react';
import clsx from 'clsx';

export type BreadcrumbItem = {
  label: React.ReactNode;
  to?: string;
};

export type BreadcrumbsProps = {
  items: BreadcrumbItem[];
  className?: string;
  separator?: React.ReactNode;
  LinkComponent?: React.ComponentType<{ to: string; className?: string; children: React.ReactNode }>;
};

type BreadcrumbLinkProps = {
  to: string;
  className?: string;
  children: React.ReactNode;
};

const DefaultLink = ({ to, className, children }: BreadcrumbLinkProps) => (
  <a href={to} className={className}>
    {children}
  </a>
);

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  items,
  className,
  separator = '›',
  LinkComponent,
}) => {
  const LinkEl = LinkComponent ?? DefaultLink;

  return (
    <nav aria-label="Breadcrumb" className={clsx('flex items-center text-sm text-gray-500', className)}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <div key={index} className="flex items-center">
            {index > 0 && (
              <span className="mx-2 text-gray-400 flex items-center" aria-hidden="true">
                {separator}
              </span>
            )}

            {isLast ? (
              <span className="font-semibold text-primary-600">{item.label}</span>
            ) : item.to ? (
              <LinkEl to={item.to} className="text-gray-500 hover:text-primary-600 hover:underline">
                {item.label}
              </LinkEl>
            ) : (
              <span className="text-gray-500">{item.label}</span>
            )}
          </div>
        );
      })}
    </nav>
  );
};
