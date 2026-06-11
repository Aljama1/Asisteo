import * as React from 'react';
import { redirect } from 'next/navigation';
import { obtenerConfiguracionAcademia } from '@/features/configuracion/acciones';
import { obtenerPerfilUsuarioActual } from '@/features/autenticacion/acciones';
import { PanelConfiguracionCompleto } from '@/features/configuracion/componentes/panel-configuracion-completo';

export default async function PaginaConfiguracion() {
  const { usuario } = await obtenerPerfilUsuarioActual();

  // Redirigir a profesores fuera de configuración (solo admin)
  if (!usuario || usuario.rol !== 'administrador') {
    redirect('/dashboard');
  }

  const { configuracion, error } = await obtenerConfiguracionAcademia();

  if (!configuracion) {
    return (
      <div className="p-4 rounded-xl bg-red-50 text-red-600 font-semibold border border-red-100 text-sm">
        Error al cargar la configuración de la academia.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
          Configuración y Facturación
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium text-sm">
          Configura los ciclos de cobro de tus alumnos y gestiona tu suscripción a la plataforma Asisteo.
        </p>
      </div>

      <PanelConfiguracionCompleto academia={configuracion} />
    </div>
  );
}
