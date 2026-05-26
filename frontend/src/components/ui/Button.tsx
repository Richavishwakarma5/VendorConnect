import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-xl font-medium transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]",
          {
            // Variants
            'bg-gradient-to-r from-indigo-300 to-[#d0bdf4] text-slate-900 font-semibold hover:from-indigo-400 hover:to-indigo-300 focus:ring-indigo-300 shadow-sm shadow-indigo-300/30 rounded-full': variant === 'primary',
            'bg-white text-slate-800 hover:bg-slate-50 border border-slate-200 focus:ring-slate-500 shadow-sm': variant === 'secondary',
            'border border-indigo-200 text-indigo-600 hover:bg-indigo-50 focus:ring-indigo-500': variant === 'outline',
            'text-slate-600 hover:bg-slate-100 focus:ring-slate-500': variant === 'ghost',
            // Sizes
            'h-9 px-4 text-sm': size === 'sm',
            'h-11 px-6 text-base': size === 'md',
            'h-14 px-8 text-lg': size === 'lg',
          },
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';
export { Button };
