import * as React from 'react';
import { obtenerPerfilUsuarioActual } from '@/features/autenticacion/acciones';
import { obtenerEstadisticasGenerales } from '@/features/estadisticas/acciones';
import { obtenerClases } from '@/features/clases/acciones';
import { Tarjeta, TarjetaCabecera, TarjetaTitulo, TarjetaDescripcion, TarjetaContenido, TarjetaPie } from '@/components/ui/tarjeta';
import { Tabla, TablaCabecera, TablaCuerpo, TablaFila, TablaCabeceraCelda, TablaCelda } from '@/components/ui/tabla';
import { Boton } from '@/components/ui/boton';
import { BotonCobrar } from '@/features/configuracion/componentes/boton-cobrar';
import {
  Users,
  BookOpen,
  CalendarCheck,
  CreditCard,
  Plus,
  Play,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';
import Link from 'next/link';

export default async function PaginaDashboard() {
  const { usuario, academia } = await obtenerPerfilUsuarioActual();
  const estadisticas = await obtenerEstadisticasGenerales();
  const { clases } = await obtenerClases();

  if (!usuario || !academia) return null;

  return (
    <div className="space-y-8">
      {/* Saludo de bienvenida */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
          ¡Hola, {usuario.nombre}! 👋
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1.5 font-medium">
          Te encuentras en el panel de gestión de <strong className="text-blue-600 dark:text-blue-400">{academia.nombre}</strong>.
        </p>
      </div>

      {/* Tarjetas de estadísticas agregadas */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Tarjeta className="relative overflow-hidden group">
          <TarjetaCabecera className="flex flex-row items-center justify-between pb-2 space-y-0">
            <TarjetaTitulo className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Alumnos Activos
            </TarjetaTitulo>
            <Users className="w-4 h-4 text-slate-400 dark:text-slate-500" />
          </TarjetaCabecera>
          <TarjetaContenido>
            <div className="text-3xl font-black">{estadisticas.totalAlumnos}</div>
            <p className="text-[11px] font-bold text-slate-400 mt-1 uppercase tracking-wide">
              Registrados en sistema
            </p>
          </TarjetaContenido>
        </Tarjeta>

        <Tarjeta>
          <TarjetaCabecera className="flex flex-row items-center justify-between pb-2 space-y-0">
            <TarjetaTitulo className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Clases Totales
            </TarjetaTitulo>
            <BookOpen className="w-4 h-4 text-slate-400 dark:text-slate-500" />
          </TarjetaCabecera>
          <TarjetaContenido>
            <div className="text-3xl font-black">{estadisticas.totalClases}</div>
            <p className="text-[11px] font-bold text-slate-400 mt-1 uppercase tracking-wide">
              {usuario.rol === 'administrador' ? 'En la academia' : 'Asignadas a ti'}
            </p>
          </TarjetaContenido>
        </Tarjeta>

        <Tarjeta>
          <TarjetaCabecera className="flex flex-row items-center justify-between pb-2 space-y-0">
            <TarjetaTitulo className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Tasa Asistencia
            </TarjetaTitulo>
            <CalendarCheck className="w-4 h-4 text-slate-400 dark:text-slate-500" />
          </TarjetaCabecera>
          <TarjetaContenido>
            <div className="text-3xl font-black">{estadisticas.porcentajeAsistencia}%</div>
            <p className="text-[11px] font-bold text-slate-400 mt-1 uppercase tracking-wide">
              Promedio de asistencia
            </p>
          </TarjetaContenido>
        </Tarjeta>

        <Tarjeta>
          <TarjetaCabecera className="flex flex-row items-center justify-between pb-2 space-y-0">
            <TarjetaTitulo className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Alumnos con Impagos
            </TarjetaTitulo>
            <CreditCard className="w-4 h-4 text-slate-400 dark:text-slate-500" />
          </TarjetaCabecera>
          <TarjetaContenido>
            <div className={`text-3xl font-black ${estadisticas.totalImpagos > 0 ? 'text-red-500 dark:text-red-400' : 'text-slate-800 dark:text-slate-100'}`}>
              {estadisticas.totalImpagos}
            </div>
            <p className="text-[11px] font-bold text-slate-400 mt-1 uppercase tracking-wide">
              Pendientes de cobro
            </p>
          </TarjetaContenido>
        </Tarjeta>
      </div>

      {/* Panel secundario condicional */}
      <div className="grid gap-6 lg:grid-cols-3">
        
        {/* PANEL DE CLASES (Común para admin y profesores) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {usuario.rol === 'administrador' ? 'Clases de la Academia' : 'Mis Clases Asignadas'}
            </h3>
            {usuario.rol === 'administrador' && (
              <Link href="/dashboard/clases">
                <Boton variante="fantasma" tamanio="pequeno" className="text-xs font-semibold space-x-1">
                  <span>Gestionar</span>
                  <ArrowRight className="w-3 h-3" />
                </Boton>
              </Link>
            )}
          </div>

          {clases.length === 0 ? (
            <Tarjeta className="p-8 text-center text-slate-500 dark:text-slate-400">
              <BookOpen className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
              <p className="font-semibold text-sm">No hay clases registradas.</p>
              {usuario.rol === 'administrador' && (
                <Link href="/dashboard/clases">
                  <Boton variante="primario" tamanio="pequeno" className="mt-3">
                    Crear primera clase
                  </Boton>
                </Link>
              )}
            </Tarjeta>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {clases.map((clase) => (
                <Tarjeta key={clase.id} className="hover:shadow-md transition-shadow">
                  <TarjetaCabecera className="pb-3">
                    <TarjetaTitulo className="text-base font-bold truncate">
                      {clase.nombre}
                    </TarjetaTitulo>
                    <TarjetaDescripcion className="text-xs font-semibold block text-blue-600 dark:text-blue-400">
                      {clase.horario}
                    </TarjetaDescripcion>
                  </TarjetaCabecera>
                  <TarjetaContenido className="pb-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 min-h-[32px]">
                      {clase.descripcion || 'Sin descripción.'}
                    </p>
                  </TarjetaContenido>
                  <TarjetaPie className="flex justify-end pt-0 border-t border-slate-50/50 dark:border-slate-800/20 mt-2">
                    <Link href={`/dashboard/clases`}>
                      <Boton variante="secundario" tamanio="pequeno" className="text-xs font-bold flex items-center space-x-1">
                        <Play className="w-3 h-3 text-emerald-600 fill-emerald-600" />
                        <span>Pasar Lista</span>
                      </Boton>
                    </Link>
                  </TarjetaPie>
                </Tarjeta>
              ))}
            </div>
          )}
        </div>

        {/* ACCIONES RÁPIDAS E IMPAGOS */}
        <div className="space-y-6">
          
          {/* SECCIÓN ADMINISTRADOR: Alumnos con Impagos */}
          {usuario.rol === 'administrador' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                <ShieldAlert className="w-5 h-5 text-red-500" />
                <span>Control de Impagos</span>
              </h3>

              {estadisticas.alumnosImpagosListado.length === 0 ? (
                <Tarjeta className="p-6 text-center text-slate-500 dark:text-slate-400">
                  <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1">
                    ¡Todo al día!
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    No hay alumnos con cobros pendientes en este ciclo.
                  </p>
                </Tarjeta>
              ) : (
                <Tarjeta className="p-0 overflow-hidden">
                  <div className="max-h-[320px] overflow-y-auto">
                    <Tabla>
                      <TablaCabecera>
                        <TablaFila>
                          <TablaCabeceraCelda className="text-[10px] uppercase font-bold py-2">Alumno</TablaCabeceraCelda>
                          <TablaCabeceraCelda className="text-[10px] uppercase font-bold py-2 text-right">Acción</TablaCabeceraCelda>
                        </TablaFila>
                      </TablaCabecera>
                      <TablaCuerpo>
                        {estadisticas.alumnosImpagosListado.map((alumno) => (
                          <TablaFila key={alumno.id}>
                            <TablaCelda className="py-2.5">
                              <span className="font-bold text-xs block text-slate-800 dark:text-slate-200">
                                {alumno.nombre} {alumno.apellidos}
                              </span>
                              <span className="text-[10px] text-slate-400 block -mt-0.5">
                                Tel: {alumno.telefono}
                              </span>
                            </TablaCelda>
                            <TablaCelda className="text-right py-2.5">
                              <BotonCobrar alumnoId={alumno.id} />
                            </TablaCelda>
                          </TablaFila>
                        ))}
                      </TablaCuerpo>
                    </Tabla>
                  </div>
                </Tarjeta>
              )}
            </div>
          )}

          {/* ACCIONES RÁPIDAS GENERALES */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Accesos Directos
            </h3>
            <div className="grid grid-cols-1 gap-2.5">
              <Link href="/dashboard/alumnos" className="w-full">
                <Boton variante="secundario" className="w-full justify-start space-x-3 rounded-xl py-5 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500">
                  <Plus className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span className="text-xs font-bold">Añadir / Ver Alumnos</span>
                </Boton>
              </Link>

              {usuario.rol === 'administrador' && (
                <>
                  <Link href="/dashboard/clases" className="w-full">
                    <Boton variante="secundario" className="w-full justify-start space-x-3 rounded-xl py-5 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-500">
                      <Plus className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-xs font-bold">Crear Nueva Clase</span>
                    </Boton>
                  </Link>

                  <Link href="/dashboard/configuracion" className="w-full">
                    <Boton variante="secundario" className="w-full justify-start space-x-3 rounded-xl py-5 border border-slate-200 dark:border-slate-800 hover:border-purple-500 dark:hover:border-purple-500">
                      <CreditCard className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                      <span className="text-xs font-bold">Configurar Cobros / Stripe</span>
                    </Boton>
                  </Link>
                </>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
