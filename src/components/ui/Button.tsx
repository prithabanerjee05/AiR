import React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  iconLeading?: React.ReactNode;
  iconTrailing?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  iconLeading,
  iconTrailing,
  className,
  disabled,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium transition-all duration-200 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-accent disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]';

  const sizeStyles = {
    sm: 'text-xs px-3 py-1.5 rounded-md gap-1.5',
    md: 'text-sm px-4 py-2.5 rounded-lg gap-2',
    lg: 'text-base px-6 py-3.5 rounded-xl gap-2.5 font-semibold',
  };

  const variantStyles = {
    primary:
      'bg-accent text-white shadow-sm hover:bg-accent-hover active:bg-accent-hover shadow-[0_1px_2px_rgba(0,112,243,0.2)]',
    secondary:
      'bg-background-secondary text-foreground hover:bg-background-tertiary border border-border/80',
    outline:
      'bg-transparent text-foreground border border-border hover:border-border-hover hover:bg-background-secondary',
    ghost:
      'bg-transparent text-foreground-muted hover:text-foreground hover:bg-background-secondary',
  };

  return (
    <button
      className={cn(baseStyles, sizeStyles[size], variantStyles[variant], className)}
      disabled={disabled}
      {...props}
    >
      {iconLeading && <span className="inline-flex shrink-0">{iconLeading}</span>}
      <span>{children}</span>
      {iconTrailing && <span className="inline-flex shrink-0">{iconTrailing}</span>}
    </button>
  );
};
