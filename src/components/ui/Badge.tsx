import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'accent' | 'neutral' | 'success';
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'accent',
  className,
  children,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium tracking-wide uppercase';

  const variantStyles = {
    accent: 'bg-accent/10 text-accent border border-accent/20',
    neutral: 'bg-background-secondary text-foreground-muted border border-border',
    success: 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20',
  };

  return (
    <span className={cn(baseStyles, variantStyles[variant], className)} {...props}>
      {children}
    </span>
  );
};
