'use server';

import { crearClienteServidor } from '@/lib/supabase/servidor';
import { Academia } from '@/tipos/base-datos';
import { obtenerPerfilUsuarioActual } from '@/features/autenticacion/acciones';
import { revalidatePath } from 'next/cache';

// Obtener los datos de configuración de la academia del usuario actual
export async function obtenerConfiguracionAcademia(): Promise<{
  configuracion: Academia | null;
  error?: string;
}> {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { configuracion: null, error: 'No autorizado' };

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from('academias')
    .select('*')
    .eq('id', usuario.academia_id)
    .single();

  if (error) return { configuracion: null, error: error.message };
  return { configuracion: data };
}

// Actualizar el día de reinicio de impagos (Día del mes: 1 al 28)
export async function actualizarDiaReinicio(dia: number) {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { exito: false, mensaje: 'No autorizado' };
  if (usuario.rol !== 'administrador') return { exito: false, mensaje: 'Acceso restringido a administradores' };

  if (dia < 1 || dia > 28) {
    return { exito: false, mensaje: 'El día de reinicio debe estar entre el 1 y el 28' };
  }

  const supabase = await crearClienteServidor();
  const { error } = await supabase
    .from('academias')
    .update({ reinicio_impagos_dia: dia })
    .eq('id', usuario.academia_id);

  if (error) return { exito: false, mensaje: error.message };

  revalidatePath('/dashboard/configuracion');
  return { exito: true };
}

// Reiniciar manualmente los pagos de todos los alumnos activos de la academia a 'impago'
export async function reiniciarImpagosManual() {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { exito: false, mensaje: 'No autorizado' };
  if (usuario.rol !== 'administrador') return { exito: false, mensaje: 'Acceso restringido a administradores' };

  const supabase = await crearClienteServidor();

  // Actualizamos todos los alumnos activos de esta academia a estado 'impago'
  const { error } = await supabase
    .from('alumnos')
    .update({ estado_pago: 'impago' })
    .eq('academia_id', usuario.academia_id)
    .eq('activo', true);

  if (error) {
    return { exito: false, mensaje: 'Error al reiniciar cobros: ' + error.message };
  }

  revalidatePath('/dashboard/alumnos');
  revalidatePath('/dashboard/configuracion');
  return { exito: true };
}

// Simular el cobro de un alumno individualmente (Marcarlo como 'pagado')
export async function registrarCobroManualAlumno(alumnoId: string) {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { exito: false, mensaje: 'No autorizado' };
  if (usuario.rol !== 'administrador') return { exito: false, mensaje: 'Acceso restringido a administradores' };

  const supabase = await crearClienteServidor();
  const { error } = await supabase
    .from('alumnos')
    .update({ estado_pago: 'pagado' })
    .eq('id', alumnoId)
    .eq('academia_id', usuario.academia_id);

  if (error) return { exito: false, mensaje: error.message };

  revalidatePath('/dashboard/alumnos');
  return { exito: true };
}

// Simulación de Stripe: Actualizar el estado de suscripción de la academia para pruebas
export async function simularSuscripcionStripe(datos: {
  estado: 'active' | 'trialing' | 'past_due' | 'canceled';
  planId: string;
}) {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { exito: false, mensaje: 'No autorizado' };
  if (usuario.rol !== 'administrador') return { exito: false, mensaje: 'Acceso restringido a administradores' };

  const supabase = await crearClienteServidor();

  // Generar fecha de expiración simulada (30 días en el futuro)
  const fechaFinPeriodo = new Date();
  fechaFinPeriodo.setDate(fechaFinPeriodo.getDate() + 30);

  const { error } = await supabase
    .from('academias')
    .update({
      stripe_status: datos.estado,
      stripe_price_id: datos.planId,
      stripe_subscription_id: 'sub_simulada_' + Math.random().toString(36).substring(2, 11),
      stripe_customer_id: 'cus_simulado_' + Math.random().toString(36).substring(2, 11),
      stripe_period_end: fechaFinPeriodo.toISOString(),
    })
    .eq('id', usuario.academia_id);

  if (error) return { exito: false, mensaje: error.message };

  revalidatePath('/dashboard/configuracion');
  return { exito: true };
}

// Función que ejecuta el reinicio cíclico automático (Usada por API routes)
// Esta acción busca academias cuyo 'reinicio_impagos_dia' coincide con el día de hoy
export async function ejecutarReinicioImpagosCiclico(diaDelMesActual: number) {
  const supabase = await crearClienteServidor();

  // 1. Obtener todas las academias que deben reiniciarse hoy
  const { data: academiasAReiniciar, error: errorAcademias } = await supabase
    .from('academias')
    .select('id, nombre')
    .eq('reinicio_impagos_dia', diaDelMesActual);

  if (errorAcademias) {
    return { exito: false, error: 'Error al buscar academias: ' + errorAcademias.message };
  }

  if (!academiasAReiniciar || academiasAReiniciar.length === 0) {
    return { exito: true, mensaje: 'No hay academias que requieran reinicio hoy.', diaProcesado: diaDelMesActual };
  }

  const idsAcademias = academiasAReiniciar.map((a) => a.id);

  // 2. Actualizar el estado de pago de todos los alumnos activos de estas academias a 'impago'
  const { error: errorAlumnos } = await supabase
    .from('alumnos')
    .update({ estado_pago: 'impago' })
    .in('academia_id', idsAcademias)
    .eq('activo', true);

  if (errorAlumnos) {
    return { exito: false, error: 'Error al actualizar alumnos: ' + errorAlumnos.message };
  }

  return {
    exito: true,
    mensaje: `Se reiniciaron los pagos con éxito para las siguientes academias: ${academiasAReiniciar
      .map((a) => a.nombre)
      .join(', ')}`,
    academiasProcesadas: academiasAReiniciar.length,
    diaProcesado: diaDelMesActual,
  };
}
