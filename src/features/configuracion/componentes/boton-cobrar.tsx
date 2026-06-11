'use client';

import * as React from 'react';
import { registrarCobroManualAlumno } from '../acciones';
import { Boton } from '@/components/ui/boton';
import { Check } from 'lucide-react';

interface BotonCobrarProps {
  alumnoId: string;
}

export function BotonCobrar({ alumnoId }: BotonCobrarProps) {
  const [cargando, setCargando] = React.useState(false);

  const manejarCobro = async () => {
    if (!confirm('¿Marcar a este alumno como "PAGADO" para el ciclo actual?')) {
      return;
    }

    setCargando(true);
    try {
      const resultado = await registrarCobroManualAlumno(alumnoId);
      if (!resultado.exito) {
        alert(resultado.mensaje || 'Error al registrar el cobro.');
      }
    } catch (error) {
      alert('Error de conexión con el servidor.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <Boton
      variante="exito"
      tamanio="pequeno"
      onClick={manejarCobro}
      cargando={cargando}
      className="flex items-center space-x-1 hover:scale-105"
    >
      <Check className="w-3.5 h-3.5" />
      <span className="text-[11px] font-bold">Cobrar</span>
    </Boton>
  );
}
