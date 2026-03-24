import React from 'react';
import clsx from 'clsx';

export type CardProps = React.HTMLAttributes<HTMLDivElement> & {
  unstyled?: boolean;
};

export const Card = React.forwardRef<HTMLDivElement, CardProps>(({ className, unstyled = false, ...props }, ref) => {
  return <div ref={ref} className={clsx(unstyled ? undefined : 'tv-card', className)} {...props} />;
});

Card.displayName = 'Card';
