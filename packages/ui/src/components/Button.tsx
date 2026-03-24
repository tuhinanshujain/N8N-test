import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import clsx from 'clsx';

const buttonVariants = cva('tv-btn', {
  variants: {
    variant: {
      default: 'tv-btn--default',
      outline: 'tv-btn--outline',
      destructive: 'tv-btn--destructive',
    },
    size: {
      sm: 'tv-btn--sm',
      md: 'tv-btn--md',
      lg: 'tv-btn--lg',
      icon: 'tv-btn--icon',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'md',
  },
});

export type ButtonProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'disabled'> &
  VariantProps<typeof buttonVariants> & {
    loading?: boolean;
    disabled?: boolean;
    unstyled?: boolean;
  };

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading = false, disabled = false, unstyled = false, children, ...props }, ref) => {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        className={clsx(unstyled ? undefined : buttonVariants({ variant, size }), className)}
        disabled={isDisabled}
        {...props}
      >
        {loading ? <span className="tv-spinner" aria-hidden="true" /> : null}
        <span className="tv-btn__content">{children}</span>
      </button>
    );
  }
);

Button.displayName = 'Button';
