import * as React from 'react';
import { cn } from '@/lib/utils';

export interface OpcionSeleccion {
  valor: string;
  etiqueta: string;
}

export interface SeleccionProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  etiqueta?: string;
  opciones: OpcionSeleccion[];
  error?: string;
}

const Seleccion = React.forwardRef<HTMLSelectElement, SeleccionProps>(
  ({ className, etiqueta, opciones, error, id, ...props }, ref) => {
    const selectId = id || React.useId();
    return (
      <div className="flex flex-col space-y-1.5 w-full">
        {etiqueta && (
          <label
            htmlFor={selectId}
            className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            {etiqueta}
          </label>
        )}
        <select
          id={selectId}
          className={cn(
            'flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:bg-slate-955 dark:ring-offset-slate-950 dark:focus-visible:ring-blue-400 dark:text-slate-100',
            { 'border-red-500 focus-visible:ring-red-500': !!error },
            className
          )}
          ref={ref}
          {...props}
        >
          {opciones.map((opcion) => (
            <option key={opcion.valor} value={opcion.valor}>
              {opcion.etiqueta}
            </option>
          ))}
        </select>
        {error && <span className="text-xs font-medium text-red-500">{error}</span>}
      </div>
    );
  }
);
Seleccion.displayName = 'Seleccion';

export { Seleccion };
