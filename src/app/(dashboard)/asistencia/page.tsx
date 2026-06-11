import * as React from 'react';
import { obtenerClases } from '@/features/clases/acciones';
import { obtenerHistoricoAsistencias } from '@/features/asistencia/acciones';
import { obtenerPerfilUsuarioActual } from '@/features/autenticacion/acciones';
import { PanelHistoricoAsistencia } from '@/features/asistencia/componentes/panel-historico-asistencia';

export default async function PaginaAsistencia() {
  const { usuario } = await obtenerPerfilUsuarioActual();
  const { clases } = await obtenerClases();
  
  // Por defecto, traer los registros de los últimos 30 días
  const hoy = new Date();
  const hace30Dias = new Date();
  hace30Dias.setDate(hoy.getDate() - 30);
  
  const formatearFecha = (d: Date) => {
    const anio = d.getFullYear();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  };

  const { registros, error } = await obtenerHistoricoAsistencias({
    fechaInicio: formatearFecha(hace30Dias),
    fechaFin: formatearFecha(hoy),
  });

  if (!usuario) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
          Histórico de Asistencia
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium text-sm">
          Filtra, revisa y exporta el historial de control de asistencia por grupos y fechas.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/40 text-sm font-semibold">
          Error al cargar histórico: {error}
        </div>
      )}

      <PanelHistoricoAsistencia
        registrosIniciales={registros}
        clasesActivas={clases}
        rolUsuario={usuario.rol}
      />
    </div>
  );
}
