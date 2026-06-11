import * as React from 'react';
import { cn } from '@/lib/utils';

export interface BotonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: 'primario' | 'secundario' | 'peligro' | 'fantasma' | 'exito' | 'alerta';
  tamanio?: 'defecto' | 'pequeno' | 'grande' | 'icono';
  cargando?: boolean;
}

const Boton = React.forwardRef<HTMLButtonElement, BotonProps>(
  ({ className, variante = 'primario', tamanio = 'defecto', cargando, children, ...props }, ref) => {
    return (
      <button
        className={cn(
          'inline-flex items-center justify-center rounded-xl font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
          // Variantes
          {
            'bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/10 focus-visible:ring-blue-500':
              variante === 'primario',
            'bg-slate-100 text-slate-900 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 focus-visible:ring-slate-500':
              variante === 'secundario',
            'bg-red-600 text-white hover:bg-red-700 shadow-md shadow-red-500/10 focus-visible:ring-red-500':
              variante === 'peligro',
            'bg-emerald-600 text-white hover:bg-emerald-700 shadow-md shadow-emerald-500/10 focus-visible:ring-emerald-500':
              variante === 'exito',
            'bg-amber-500 text-white hover:bg-amber-600 shadow-md shadow-amber-500/10 focus-visible:ring-amber-500':
              variante === 'alerta',
            'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 focus-visible:ring-slate-500':
              variante === 'fantasma',
          },
          // Tamaños
          {
            'h-10 px-4 py-2 text-sm': tamanio === 'defecto',
            'h-8 px-3 py-1.5 text-xs rounded-lg': tamanio === 'pequeno',
            'h-12 px-6 py-3 text-base': tamanio === 'grande',
            'h-10 w-10 p-0': tamanio === 'icono',
          },
          className
        )}
        ref={ref}
        disabled={cargando || props.disabled}
        {...props}
      >
        {cargando ? (
          <svg
            className="mr-2 h-4 w-4 animate-spin text-current"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        ) : null}
        {children}
      </button>
    );
  }
);
Boton.displayName = 'Boton';

export { Boton };
