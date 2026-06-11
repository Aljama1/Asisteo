import * as React from 'react';
import { cn } from '@/lib/utils';

const Tarjeta = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'rounded-2xl border border-slate-100 bg-white text-slate-950 shadow-sm transition-all dark:border-slate-800/80 dark:bg-slate-900/40 dark:backdrop-blur-md dark:text-slate-50',
        className
      )}
      {...props}
    />
  )
);
Tarjeta.displayName = 'Tarjeta';

const TarjetaCabecera = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex flex-col space-y-1.5 p-6', className)}
      {...props}
    />
  )
);
TarjetaCabecera.displayName = 'TarjetaCabecera';

const TarjetaTitulo = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn('text-lg font-semibold leading-none tracking-tight', className)}
      {...props}
    />
  )
);
TarjetaTitulo.displayName = 'TarjetaTitulo';

const TarjetaDescripcion = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      className={cn('text-sm text-slate-500 dark:text-slate-400', className)}
      {...props}
    />
  )
);
TarjetaDescripcion.displayName = 'TarjetaDescripcion';

const TarjetaContenido = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('p-6 pt-0', className)} {...props} />
  )
);
TarjetaContenido.displayName = 'TarjetaContenido';

const TarjetaPie = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex items-center p-6 pt-0', className)}
      {...props}
    />
  )
);
TarjetaPie.displayName = 'TarjetaPie';

export {
  Tarjeta,
  TarjetaCabecera,
  TarjetaTitulo,
  TarjetaDescripcion,
  TarjetaContenido,
  TarjetaPie,
};
