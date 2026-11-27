'use client';

import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'primary' | 'gold' | 'outline' | 'subtle';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', size = 'md', children, dot, ...props }, ref) => {
    const variantClasses = {
      default: 'bg-muted/10 text-muted border border-muted/20',
      success: 'bg-success/10 text-success-dark border border-success/20',
      warning: 'bg-warning/10 text-warning-dark border border-warning/20',
      error: 'bg-error/10 text-error-dark border border-error/20',
      info: 'bg-primary/10 text-primary-700 border border-primary/20',
      primary: 'bg-primary-600 text-white border border-primary-600',
      gold: 'bg-gold-500 text-ink-900 border border-gold-500',
      outline: 'bg-transparent text-primary-600 border-2 border-primary-600',
      subtle: 'bg-muted/5 text-muted border border-transparent',
    };

    const sizeClasses = {
      sm: 'px-2 py-0.5 text-caption gap-1',
      md: 'px-2.5 py-0.5 text-body-xs gap-1.5',
      lg: 'px-3 py-1 text-body-sm gap-2',
    };

    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center font-medium rounded-full border',
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />}
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';