import * as React from 'react';
import { cn } from '@/lib/utils';

const Tabla = React.forwardRef<HTMLTableElement, React.HTMLAttributes<HTMLTableElement>>(
  ({ className, ...props }, ref) => (
    <div className="relative w-full overflow-auto rounded-xl border border-slate-100 dark:border-slate-800/80 bg-white/50 dark:bg-slate-900/10">
      <table
        ref={ref}
        className={cn('w-full caption-bottom text-sm', className)}
        {...props}
      />
    </div>
  )
);
Tabla.displayName = 'Tabla';

const TablaCabecera = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => (
    <thead ref={ref} className={cn('[&_tr]:border-b bg-slate-50/55 dark:bg-slate-800/15', className)} {...props} />
  )
);
TablaCabecera.displayName = 'TablaCabecera';

const TablaCuerpo = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => (
    <tbody ref={ref} className={cn('[&_tr:last-child]:border-0', className)} {...props} />
  )
);
TablaCuerpo.displayName = 'TablaCuerpo';

const TablaFila = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => (
    <tr
      ref={ref}
      className={cn(
        'border-b border-slate-100 dark:border-slate-800/85 transition-colors hover:bg-slate-50/40 dark:hover:bg-slate-800/10 data-[state=selected]:bg-slate-100',
        className
      )}
      {...props}
    />
  )
);
TablaFila.displayName = 'TablaFila';

const TablaCabeceraCelda = React.forwardRef<HTMLTableCellElement, React.ThHTMLAttributes<HTMLTableCellElement>>(
  ({ className, ...props }, ref) => (
    <th
      ref={ref}
      className={cn(
        'h-12 px-4 text-left align-middle font-medium text-slate-500 dark:text-slate-400 [&:has([role=checkbox])]:pr-0',
        className
      )}
      {...props}
    />
  )
);
TablaCabeceraCelda.displayName = 'TablaCabeceraCelda';

const TablaCelda = React.forwardRef<HTMLTableCellElement, React.TdHTMLAttributes<HTMLTableCellElement>>(
  ({ className, ...props }, ref) => (
    <td
      ref={ref}
      className={cn('p-4 align-middle [&:has([role=checkbox])]:pr-0 dark:text-slate-200', className)}
      {...props}
    />
  )
);
TablaCelda.displayName = 'TablaCelda';

export {
  Tabla,
  TablaCabecera,
  TablaCuerpo,
  TablaFila,
  TablaCabeceraCelda,
  TablaCelda,
};
