'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { IniciarSesionForm } from '@/features/autenticacion/componentes/iniciar-sesion-form';
import { RegistrarAcademiaForm } from '@/features/autenticacion/componentes/registrar-academia-form';
import { SelectorTema } from '@/components/selector-tema';
import { GraduationCap } from 'lucide-react';

export default function PaginaLogin() {
  const [pestaña, setPestaña] = React.useState<'login' | 'registro'>('login');
  const router = useRouter();

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center p-4 bg-gradient-to-br from-slate-50 via-slate-100 to-blue-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 transition-colors duration-300">
      {/* Botón de tema flotante */}
      <div className="absolute top-4 right-4">
        <SelectorTema />
      </div>

      <div className="w-full max-w-md space-y-6">
        {/* Logotipo */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-600 dark:bg-blue-500 text-white shadow-lg shadow-blue-500/20">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 dark:from-slate-100 dark:to-slate-300 bg-clip-text text-transparent">
            Asisteo
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
            Gestión inteligente de asistencias y cobros para academias
          </p>
        </div>

        {/* Card Principal */}
        <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-xl shadow-slate-200/50 dark:border-slate-800/80 dark:bg-slate-900/50 dark:backdrop-blur-md dark:shadow-none">
          {/* Selector de pestañas */}
          <div className="flex p-1 mb-6 rounded-xl bg-slate-100 dark:bg-slate-800/50">
            <button
              onClick={() => setPestaña('login')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                pestaña === 'login'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-500 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              onClick={() => setPestaña('registro')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                pestaña === 'registro'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-500 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Registrar Academia
            </button>
          </div>

          {/* Formularios */}
          {pestaña === 'login' ? (
            <IniciarSesionForm alExito={(rol) => router.push('/dashboard')} />
          ) : (
            <RegistrarAcademiaForm alExito={() => setPestaña('login')} />
          )}
        </div>
      </div>
    </div>
  );
}
