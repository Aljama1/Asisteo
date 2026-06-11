import * as React from 'react';
import { redirect } from 'next/navigation';
import { obtenerPerfilUsuarioActual, cerrarSesion } from '@/features/autenticacion/acciones';
import { SelectorTema } from '@/components/selector-tema';
import { Boton } from '@/components/ui/boton';
import {
  GraduationCap,
  Users,
  BookOpen,
  CalendarCheck,
  Settings,
  LogOut,
  Shield,
  User as UserIcon,
} from 'lucide-react';
import Link from 'next/link';

interface EnlaceNavegacion {
  nombre: string;
  ruta: string;
  icono: React.ComponentType<{ className?: string }>;
  soloAdmin: boolean;
}

const ENLACES_MENU: EnlaceNavegacion[] = [
  { nombre: 'Inicio / Panel', ruta: '/dashboard', icono: GraduationCap, soloAdmin: false },
  { nombre: 'Alumnos', ruta: '/dashboard/alumnos', icono: Users, soloAdmin: false }, // Los profes pueden ver alumnos para pasar lista
  { nombre: 'Clases', ruta: '/dashboard/clases', icono: BookOpen, soloAdmin: false },
  { nombre: 'Historial Asistencia', ruta: '/dashboard/asistencia', icono: CalendarCheck, soloAdmin: false },
  { nombre: 'Configuración / Cobros', ruta: '/dashboard/configuracion', icono: Settings, soloAdmin: true },
];

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { usuario, academia, error } = await obtenerPerfilUsuarioActual();

  if (!usuario || !academia) {
    redirect('/login');
  }

  // Filtrar enlaces de menú según el rol del usuario
  const enlacesFiltrados = ENLACES_MENU.filter(
    (enlace) => !enlace.soloAdmin || usuario.rol === 'administrador'
  );

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      
      {/* SIDEBAR DESKTOP */}
      <aside className="hidden md:flex flex-col w-64 border-r border-slate-100 bg-white dark:border-slate-800/80 dark:bg-slate-900/60 dark:backdrop-blur-md">
        
        {/* Cabecera del Sidebar */}
        <div className="flex items-center space-x-3 px-6 h-16 border-b border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-blue-600 dark:bg-blue-500 text-white shadow-md shadow-blue-500/10">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-slate-800 dark:text-slate-200 text-sm tracking-tight block">
              Asisteo
            </span>
            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 -mt-1 block max-w-[150px] truncate">
              {academia.nombre}
            </span>
          </div>
        </div>

        {/* Enlaces de navegación */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {enlacesFiltrados.map((enlace) => (
            <Link
              key={enlace.ruta}
              href={enlace.ruta}
              className="flex items-center space-x-3 px-4 py-3 text-sm font-semibold rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-950 dark:hover:text-slate-100 transition-all"
            >
              <enlace.icono className="w-4 h-4 text-slate-400 dark:text-slate-500" />
              <span>{enlace.nombre}</span>
            </Link>
          ))}
        </nav>

        {/* Pie de navegación - Información de Usuario y Logout */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
          <div className="flex items-center space-x-3 px-2">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              {usuario.rol === 'administrador' ? (
                <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              ) : (
                <UserIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200 block truncate">
                {usuario.nombre}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block -mt-0.5">
                {usuario.rol}
              </span>
            </div>
          </div>

          <form action={cerrarSesion}>
            <Boton
              type="submit"
              variante="fantasma"
              className="w-full flex items-center justify-start space-x-3 text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-400 dark:hover:bg-red-950/20 rounded-xl py-2 px-4"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm font-bold">Cerrar Sesión</span>
            </Boton>
          </form>
        </div>
      </aside>

      {/* CONTENEDOR PRINCIPAL */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* CABECERA TOP BAR */}
        <header className="flex items-center justify-between px-6 h-16 border-b border-slate-100 bg-white/70 dark:border-slate-800/80 dark:bg-slate-900/40 dark:backdrop-blur-md">
          <div className="flex items-center space-x-3">
            {/* Logotipo en móviles */}
            <div className="flex md:hidden items-center justify-center w-8 h-8 rounded-lg bg-blue-600 text-white">
              <GraduationCap className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 tracking-tight">
              {academia.nombre}
            </h2>
          </div>

          <div className="flex items-center space-x-4">
            {/* Indicador de suscripción visual para Stripe */}
            <span
              className={`hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                academia.stripe_status === 'active' || academia.stripe_status === 'trialing'
                  ? 'bg-blue-50 text-blue-700 border border-blue-100 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900/50'
                  : 'bg-red-50 text-red-700 border border-red-100 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900/50'
              }`}
            >
              Suscripción: {academia.stripe_status === 'active' ? 'Activa' : academia.stripe_status === 'trialing' ? 'Prueba Gratuita' : 'Inactiva'}
            </span>

            <SelectorTema />
          </div>
        </header>

        {/* NAVEGACIÓN EN MÓVILES (HORIZONTAL SCROLL) */}
        <div className="flex md:hidden border-b border-slate-100 bg-white dark:border-slate-800/80 dark:bg-slate-900/20 overflow-x-auto sin-scrollbar px-4 py-2 space-x-2">
          {enlacesFiltrados.map((enlace) => (
            <Link
              key={enlace.ruta}
              href={enlace.ruta}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-bold rounded-lg text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 hover:text-slate-900 shrink-0"
            >
              <enlace.icono className="w-3.5 h-3.5" />
              <span>{enlace.nombre}</span>
            </Link>
          ))}
        </div>

        {/* CONTENIDO DE LA PÁGINA */}
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
