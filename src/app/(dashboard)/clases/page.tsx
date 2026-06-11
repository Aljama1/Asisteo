import * as React from 'react';
import { obtenerClases, obtenerProfesores } from '@/features/clases/acciones';
import { obtenerAlumnos } from '@/features/alumnos/acciones';
import { obtenerPerfilUsuarioActual } from '@/features/autenticacion/acciones';
import { ClasesListadoYPanel } from '@/features/clases/componentes/clases-listado-y-panel';

export default async function PaginaClases() {
  const { usuario } = await obtenerPerfilUsuarioActual();
  const { clases, error: errorClases } = await obtenerClases();
  const { alumnos, error: errorAlumnos } = await obtenerAlumnos();
  const { profesores, error: errorProfesores } = await obtenerProfesores();

  if (!usuario) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
          Gestión de Clases
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium text-sm">
          {usuario.rol === 'administrador'
            ? 'Crea, modifica y organiza los grupos horarios, asigna profesores e inscribe alumnos.'
            : 'Visualiza tus clases asignadas y realiza el control de asistencia diario.'}
        </p>
      </div>

      {(errorClases || errorAlumnos || errorProfesores) && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/40 text-sm font-semibold">
          Error al cargar información: {errorClases || errorAlumnos || errorProfesores}
        </div>
      )}

      <ClasesListadoYPanel
        clasesIniciales={clases}
        alumnosActivos={alumnos}
        profesoresActivos={profesores}
        rolUsuario={usuario.rol}
      />
    </div>
  );
}
