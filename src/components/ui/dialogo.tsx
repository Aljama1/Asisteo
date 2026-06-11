'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { X } from 'lucide-react';
import { Boton } from './boton';

interface DialogoProps {
  abierto: boolean;
  alCerrar: () => void;
  titulo: string;
  descripcion?: string;
  children: React.ReactNode;
}

export function Dialogo({ abierto, alCerrar, titulo, descripcion, children }: DialogoProps) {
  // Escuchar la tecla de Escape para cerrar el diálogo
  React.useEffect(() => {
    const manejarTecla = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape' && abierto) {
        alCerrar();
      }
    };
    window.addEventListener('keydown', manejarTecla);
    return () => window.removeEventListener('keydown', manejarTecla);
  }, [abierto, alCerrar]);

  // Bloquear el scroll de la página de fondo cuando el diálogo está abierto
  React.useEffect(() => {
    if (abierto) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [abierto]);

  if (!abierto) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm transition-opacity duration-300">
      {/* Fondo clicable */}
      <div className="absolute inset-0" onClick={alCerrar} />

      {/* Contenedor del Diálogo */}
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-6 shadow-xl animate-in fade-in zoom-in-95 duration-200 dark:border-slate-800 dark:bg-slate-900 text-slate-950 dark:text-slate-50 z-10">
        
        {/* Cabecera */}
        <div className="flex items-start justify-between mb-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold tracking-tight">{titulo}</h2>
            {descripcion && (
              <p className="text-sm text-slate-500 dark:text-slate-400">{descripcion}</p>
            )}
          </div>
          <Boton
            variante="fantasma"
            tamanio="icono"
            className="rounded-full w-8 h-8 -mr-2"
            onClick={alCerrar}
            aria-label="Cerrar diálogo"
          >
            <X className="w-4 h-4" />
          </Boton>
        </div>

        {/* Contenido */}
        <div className="max-h-[70vh] overflow-y-auto pr-1">
          {children}
        </div>
      </div>
    </div>
  );
}
