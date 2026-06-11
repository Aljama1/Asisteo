import * as React from 'react';
import { obtenerAlumnos } from '@/features/alumnos/acciones';
import { obtenerPerfilUsuarioActual } from '@/features/autenticacion/acciones';
import { AlumnosListadoCompleto } from '@/features/alumnos/componentes/alumnos-listado-completo';

export default async function PaginaAlumnos() {
  const { usuario } = await obtenerPerfilUsuarioActual();
  const { alumnos, error } = await obtenerAlumnos();

  if (!usuario) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
          Listado de Alumnos
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium text-sm">
          {usuario.rol === 'administrador'
            ? 'Gestiona la información de los estudiantes, sus cobros y asignaciones.'
            : 'Visualiza la información de contacto de los alumnos inscritos.'}
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/40 text-sm font-semibold">
          Error al cargar alumnos: {error}
        </div>
      )}

      <AlumnosListadoCompleto alumnosIniciales={alumnos} rolUsuario={usuario.rol} />
    </div>
  );
}
