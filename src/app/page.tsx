import * as React from 'react';
import Link from 'next/link';
import { SelectorTema } from '@/components/selector-tema';
import {
  GraduationCap,
  Users,
  CheckCircle,
  MessageSquare,
  Shield,
  CreditCard,
  ArrowRight,
} from 'lucide-react';

export default function Home() {
  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 overflow-x-hidden flex flex-col justify-between">
      
      {/* Cabecera / Navbar */}
      <header className="flex items-center justify-between px-6 md:px-12 h-20 bg-white/70 dark:bg-slate-900/40 dark:border-slate-800/80 dark:backdrop-blur-md border-b border-slate-100">
        <div className="flex items-center space-x-2.5">
          <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-500/10">
            <GraduationCap className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-xl tracking-tight text-slate-800 dark:text-slate-100">
            Asisteo
          </span>
        </div>

        <div className="flex items-center space-x-4">
          <SelectorTema />
          <Link href="/login">
            <button className="h-10 px-5 text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 rounded-xl transition-all shadow-md active:scale-98">
              Iniciar Sesión
            </button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl mx-auto px-6 md:px-12 py-16 md:py-24 grid gap-12 lg:grid-cols-12 items-center">
        
        {/* Lado izquierdo - Mensaje Hero */}
        <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
          
          {/* Badge informativo */}
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900/50 uppercase tracking-wider">
            ⚡ Micro-SaaS Multi-tenant MVP
          </span>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black leading-tight text-slate-900 dark:text-slate-50 tracking-tight">
            Gestión inteligente de <span className="bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">asistencias y cobros</span> para tu academia.
          </h1>

          <p className="text-lg text-slate-500 dark:text-slate-400 max-w-xl mx-auto lg:mx-0 font-medium">
            Simplifica el pase de lista de clases, mantén la comunicación inmediata con padres de alumnos por WhatsApp, y automatiza el control de impagos en tu negocio local.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <Link href="/login" className="w-full sm:w-auto">
              <button className="h-12 w-full sm:w-auto px-8 font-extrabold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg shadow-blue-500/10 flex items-center justify-center space-x-2 hover:scale-[1.02] active:scale-98 transition-all">
                <span>Comenzar Ahora</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </Link>
            
            <Link href="/login" className="w-full sm:w-auto">
              <button className="h-12 w-full sm:w-auto px-8 font-bold border border-slate-200 dark:border-slate-800 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800/50 text-slate-800 dark:text-slate-200 rounded-xl transition-all">
                Probar Demo Rápida
              </button>
            </Link>
          </div>

        </div>

        {/* Lado derecho - Malla de Características */}
        <div className="lg:col-span-5 grid gap-4 sm:grid-cols-2">
          
          <div className="p-6 rounded-2xl bg-white border border-slate-100 dark:bg-slate-900/40 dark:border-slate-800/80 shadow-sm space-y-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">
              Control Multi-tenant
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
              Aislamiento total de datos mediante políticas Supabase RLS estrictas en región europea.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-100 dark:bg-slate-900/40 dark:border-slate-800/80 shadow-sm space-y-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400">
              <CheckCircle className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">
              Asistencia 3 Estados
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
              Control de asistencia optimizado en Presente, Ausente y Justificado sin desfase horario.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-100 dark:bg-slate-900/40 dark:border-slate-800/80 shadow-sm space-y-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400">
              <MessageSquare className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">
              Avisos por WhatsApp
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
              Botón instantáneo de notificaciones personalizadas vía WhatsApp Web para las ausencias.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-100 dark:bg-slate-900/40 dark:border-slate-800/80 shadow-sm space-y-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400">
              <CreditCard className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">
              Ciclo de Cobros
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
              Reinicio cíclico automático configurable de impagos y base preparada para Stripe.
            </p>
          </div>

        </div>

      </main>

      {/* Pie de página */}
      <footer className="border-t border-slate-100 dark:border-slate-800/80 py-8 text-center text-xs text-slate-400 dark:text-slate-500 font-medium">
        <p>© {new Date().getFullYear()} Asisteo. Todos los derechos reservados. MVP en Español.</p>
      </footer>

    </div>
  );
}
