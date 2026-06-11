'use client';

import * as React from 'react';
import { Academia } from '@/tipos/base-datos';
import {
  actualizarDiaReinicio,
  reiniciarImpagosManual,
  simularSuscripcionStripe,
} from '../acciones';
import { Tarjeta, TarjetaCabecera, TarjetaTitulo, TarjetaDescripcion, TarjetaContenido, TarjetaPie } from '@/components/ui/tarjeta';
import { Boton } from '@/components/ui/boton';
import { Entrada } from '@/components/ui/entrada';
import {
  Settings,
  CreditCard,
  RefreshCw,
  CheckCircle,
  HelpCircle,
  AlertTriangle,
  BadgePercent,
  CalendarDays
} from 'lucide-react';

interface PanelConfiguracionCompletoProps {
  academia: Academia;
}

export function PanelConfiguracionCompleto({ academia }: PanelConfiguracionCompletoProps) {
  // Configuración del día de reinicio
  const [diaReinicio, setDiaReinicio] = React.useState(academia.reinicio_impagos_dia);
  const [cargandoDia, setCargandoDia] = React.useState(false);
  const [msgDia, setMsgDia] = React.useState<{ tipo: 'exito' | 'error'; texto: string } | null>(null);

  // Reinicio manual
  const [cargandoReinicio, setCargandoReinicio] = React.useState(false);

  // Simulación Stripe
  const [planSimulado, setPlanSimulado] = React.useState(academia.stripe_price_id || 'plan_basico_19');
  const [estadoSimulado, setEstadoSimulado] = React.useState<'active' | 'past_due' | 'canceled'>(
    (academia.stripe_status as any) || 'active'
  );
  const [cargandoStripe, setCargandoStripe] = React.useState(false);
  const [msgStripe, setMsgStripe] = React.useState<string | null>(null);

  // Actualizar día de reinicio
  const manejarActualizarDia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (diaReinicio < 1 || diaReinicio > 28) {
      setMsgDia({ tipo: 'error', texto: 'El día debe estar entre 1 y 28.' });
      return;
    }

    setCargandoDia(true);
    setMsgDia(null);

    try {
      const res = await actualizarDiaReinicio(diaReinicio);
      if (res.exito) {
        setMsgDia({ tipo: 'exito', texto: 'Día de reinicio actualizado correctamente.' });
      } else {
        setMsgDia({ tipo: 'error', texto: res.mensaje || 'Error al actualizar.' });
      }
    } catch (error) {
      setMsgDia({ tipo: 'error', texto: 'Error de red.' });
    } finally {
      setCargandoDia(false);
    }
  };

  // Forzar reinicio manual
  const manejarReinicioManual = async () => {
    const confirmacion = confirm(
      '¿Estás seguro de que deseas forzar el reinicio de cobros?\n' +
        'Esto marcará a TODOS los alumnos activos de la academia en estado "IMPAGO" de forma inmediata.'
    );

    if (!confirmacion) return;

    setCargandoReinicio(true);
    try {
      const res = await reiniciarImpagosManual();
      if (res.exito) {
        alert('Se han reiniciado los cobros de todos los alumnos a "impago" correctamente.');
      } else {
        alert(res.mensaje || 'Error al reiniciar cobros.');
      }
    } catch (error) {
      alert('Error de conexión.');
    } finally {
      setCargandoReinicio(false);
    }
  };

  // Ejecutar simulación Stripe
  const manejarSimulacionStripe = async (e: React.FormEvent) => {
    e.preventDefault();
    setCargandoStripe(true);
    setMsgStripe(null);

    try {
      const res = await simularSuscripcionStripe({
        estado: estadoSimulado,
        planId: planSimulado,
      });

      if (res.exito) {
        setMsgStripe('Estado de Stripe simulado y sincronizado en la base de datos.');
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        alert(res.mensaje);
      }
    } catch (error) {
      alert('Error de red.');
    } finally {
      setCargandoStripe(false);
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      
      {/* SECCIÓN 1: Ciclo de Impagos */}
      <div className="space-y-6">
        <Tarjeta>
          <TarjetaCabecera>
            <TarjetaTitulo className="flex items-center space-x-2 text-base font-bold">
              <CalendarDays className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span>Ciclo de Reinicio de Impagos</span>
            </TarjetaTitulo>
            <TarjetaDescripcion className="text-xs">
              Establece el día del mes en el que el sistema restablecerá automáticamente a todos los alumnos activos al estado de "Impago" para iniciar un nuevo ciclo de facturación.
            </TarjetaDescripcion>
          </TarjetaCabecera>
          <TarjetaContenido>
            <form onSubmit={manejarActualizarDia} className="space-y-4">
              {msgDia && (
                <div
                  className={`p-3 text-xs rounded-xl font-semibold border ${
                    msgDia.tipo === 'exito'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30'
                      : 'bg-red-50 text-red-700 border-red-100 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/30'
                  }`}
                >
                  {msgDia.texto}
                </div>
              )}

              <Entrada
                etiqueta="Día del mes para reinicio (1 al 28)"
                type="number"
                min={1}
                max={28}
                value={diaReinicio}
                onChange={(e) => setDiaReinicio(parseInt(e.target.value) || 1)}
                disabled={cargandoDia}
                required
              />

              <div className="flex justify-end">
                <Boton type="submit" tamanio="pequeno" cargando={cargandoDia} className="text-xs font-bold rounded-xl px-4">
                  Actualizar Día
                </Boton>
              </div>
            </form>
          </TarjetaContenido>
        </Tarjeta>

        {/* Acciones Administrativas */}
        <Tarjeta className="border-red-100 dark:border-red-950/40">
          <TarjetaCabecera>
            <TarjetaTitulo className="flex items-center space-x-2 text-base font-bold text-red-600 dark:text-red-400">
              <RefreshCw className="w-5 h-5 animate-spin-reverse" />
              <span>Acción Inmediata de Cobro</span>
            </TarjetaTitulo>
            <TarjetaDescripcion className="text-xs">
              Usa este botón para forzar un reinicio del ciclo de cobros en este momento de forma manual. Esta acción pasará el estado de pago de todos los alumnos activos a "Impago" inmediatamente, sin esperar al día automático programado.
            </TarjetaDescripcion>
          </TarjetaCabecera>
          <TarjetaContenido>
            <Boton
              onClick={manejarReinicioManual}
              variante="peligro"
              className="w-full flex items-center justify-center space-x-2 text-xs font-bold py-3.5 rounded-xl shadow-md"
              cargando={cargandoReinicio}
            >
              <RefreshCw className="w-4 h-4" />
              <span>Forzar Reinicio a Impagos Ahora</span>
            </Boton>
          </TarjetaContenido>
        </Tarjeta>
      </div>

      {/* SECCIÓN 2: Integración con Stripe */}
      <div className="space-y-6">
        
        {/* Estado actual de suscripción de la Academia */}
        <Tarjeta>
          <TarjetaCabecera>
            <TarjetaTitulo className="flex items-center space-x-2 text-base font-bold">
              <CreditCard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span>Estado de la Suscripción (Stripe)</span>
            </TarjetaTitulo>
            <TarjetaDescripcion className="text-xs">
              Datos registrados sobre el tenant en la pasarela de pagos.
            </TarjetaDescripcion>
          </TarjetaCabecera>
          <TarjetaContenido className="space-y-4">
            
            {/* Ficha Visual Estado */}
            <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/15 border border-slate-100 dark:border-slate-800/80">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Estado Actual
                </span>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold mt-1.5 capitalize border ${
                    academia.stripe_status === 'active'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30'
                      : academia.stripe_status === 'trialing'
                      ? 'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/30'
                      : 'bg-red-50 text-red-700 border-red-100 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/30'
                  }`}
                >
                  {academia.stripe_status === 'active'
                    ? 'Activa'
                    : academia.stripe_status === 'trialing'
                    ? 'Prueba Gratuita'
                    : 'Cancelada / Vencida'}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Plan Contratado
                </span>
                <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block mt-1.5">
                  {academia.stripe_price_id === 'plan_premium_39' ? 'Plan Premium (39€/mes)' : 'Plan Básico (19€/mes)'}
                </span>
              </div>
            </div>

            {/* Ficha Periodo */}
            <div className="text-xs space-y-1.5 text-slate-500 dark:text-slate-400 font-medium">
              <div className="flex justify-between">
                <span>ID Cliente Stripe:</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">{academia.stripe_customer_id || 'Ninguno'}</span>
              </div>
              <div className="flex justify-between">
                <span>ID Suscripción:</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">{academia.stripe_subscription_id || 'Ninguna'}</span>
              </div>
              <div className="flex justify-between">
                <span>Fin Período:</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {academia.stripe_period_end
                    ? new Date(academia.stripe_period_end).toLocaleDateString('es-ES', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })
                    : 'N/A'}
                </span>
              </div>
            </div>

          </TarjetaContenido>
        </Tarjeta>

        {/* Simulador de Stripe */}
        <Tarjeta className="border-blue-100 dark:border-blue-900/40 bg-blue-50/5">
          <TarjetaCabecera>
            <TarjetaTitulo className="flex items-center space-x-2 text-sm font-bold text-blue-600 dark:text-blue-400">
              <BadgePercent className="w-5 h-5" />
              <span>Simulador de Integración de Stripe</span>
            </TarjetaTitulo>
            <TarjetaDescripcion className="text-[11px]">
              Dado que la base de datos está totalmente preparada para Stripe, utiliza esta herramienta para probar cómo responde el sistema Next.js a los cambios de estado de pago devueltos por la pasarela.
            </TarjetaDescripcion>
          </TarjetaCabecera>
          <TarjetaContenido>
            <form onSubmit={manejarSimulacionStripe} className="space-y-4">
              {msgStripe && (
                <div className="p-3 text-xs rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30 font-semibold">
                  {msgStripe}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Plan
                  </label>
                  <select
                    className="flex h-9 w-full rounded-xl border border-slate-200 bg-white px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                    value={planSimulado}
                    onChange={(e) => setPlanSimulado(e.target.value)}
                    disabled={cargandoStripe}
                  >
                    <option value="plan_basico_19">Plan Básico (19€/mes)</option>
                    <option value="plan_premium_39">Plan Premium (39€/mes)</option>
                  </select>
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Estado Pago
                  </label>
                  <select
                    className="flex h-9 w-full rounded-xl border border-slate-200 bg-white px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                    value={estadoSimulado}
                    onChange={(e) => setEstadoSimulado(e.target.value as any)}
                    disabled={cargandoStripe}
                  >
                    <option value="active">Activa (active)</option>
                    <option value="past_due">Impago Pendiente (past_due)</option>
                    <option value="canceled">Cancelada (canceled)</option>
                  </select>
                </div>
              </div>

              <Boton
                type="submit"
                variante="secundario"
                className="w-full text-xs font-bold py-2 rounded-xl border border-slate-200 hover:border-blue-500 dark:border-slate-800"
                cargando={cargandoStripe}
              >
                Actualizar Suscripción Simulada
              </Boton>
            </form>
          </TarjetaContenido>
        </Tarjeta>

      </div>
    </div>
  );
}
