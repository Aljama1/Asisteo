import * as React from 'react';
import { cn } from '@/lib/utils';

export interface EntradaProps extends React.InputHTMLAttributes<HTMLInputElement> {
  etiqueta?: string;
  error?: string;
}

const Entrada = React.forwardRef<HTMLInputElement, EntradaProps>(
  ({ className, type = 'text', etiqueta, error, id, ...props }, ref) => {
    const inputId = id || React.useId();
    return (
      <div className="flex flex-col space-y-1.5 w-full">
        {etiqueta && (
          <label
            htmlFor={inputId}
            className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            {etiqueta}
          </label>
        )}
        <input
          type={type}
          id={inputId}
          className={cn(
            'flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:bg-slate-955 dark:ring-offset-slate-950 dark:placeholder:text-slate-500 dark:focus-visible:ring-blue-400 dark:text-slate-100',
            { 'border-red-500 focus-visible:ring-red-500 dark:border-red-500': !!error },
            className
          )}
          ref={ref}
          {...props}
        />
        {error && <span className="text-xs font-medium text-red-500">{error}</span>}
      </div>
    );
  }
);
Entrada.displayName = 'Entrada';

export { Entrada };
