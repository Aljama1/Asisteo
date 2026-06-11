'use server';

import { crearClienteServidor } from '@/lib/supabase/servidor';
import { RegistroAsistencia, EstadoAsistencia } from '@/tipos/base-datos';
import { obtenerPerfilUsuarioActual } from '@/features/autenticacion/acciones';
import { revalidatePath } from 'next/cache';

// Obtener los registros de asistencia de una clase en una fecha específica (AAAA-MM-DD)
export async function obtenerAsistenciaDeClaseEnFecha(
  claseId: string,
  fecha: string
): Promise<{ registros: RegistroAsistencia[]; error?: string }> {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { registros: [], error: 'No autorizado' };

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from('registros_asistencia')
    .select('*')
    .eq('clase_id', claseId)
    .eq('fecha', fecha)
    .eq('academia_id', usuario.academia_id);

  if (error) return { registros: [], error: error.message };
  return { registros: data || [] };
}

// Registrar o actualizar la asistencia para múltiples alumnos en una fecha (AAAA-MM-DD)
export async function guardarAsistencias(
  claseId: string,
  fecha: string,
  registros: { alumnoId: string; estado: EstadoAsistencia }[]
) {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { exito: false, mensaje: 'No autorizado' };

  const supabase = await crearClienteServidor();

  // Validar si el profesor tiene asignada esta clase (RLS lo controla, pero es buena práctica validarlo)
  if (usuario.rol === 'profesor') {
    const { data: clase } = await supabase
      .from('clases')
      .select('profesor_id')
      .eq('id', claseId)
      .single();

    if (!clase || clase.profesor_id !== usuario.id) {
      return { exito: false, mensaje: 'No tienes permisos para registrar asistencia en esta clase' };
    }
  }

  if (registros.length === 0) {
    return { exito: true, mensaje: 'No hay registros que guardar' };
  }

  // Mapear los registros al formato de la tabla
  const datosUpsert = registros.map((reg) => ({
    academia_id: usuario.academia_id,
    alumno_id: reg.alumnoId,
    clase_id: claseId,
    fecha: fecha, // Cadena AAAA-MM-DD sin zona horaria
    estado: reg.estado,
  }));

  // Ejecutar el Upsert
  const { error } = await supabase
    .from('registros_asistencia')
    .upsert(datosUpsert, {
      onConflict: 'alumno_id,clase_id,fecha',
    });

  if (error) {
    return { exito: false, mensaje: 'Error al registrar asistencias: ' + error.message };
  }

  revalidatePath('/dashboard/clases');
  revalidatePath('/dashboard/asistencia');
  return { exito: true };
}

// Obtener estadísticas de asistencia agregadas por alumno
export async function obtenerResumenAsistenciaAlumno(
  alumnoId: string
): Promise<{ presente: number; ausente: number; justificado: number; total: number }> {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { presente: 0, ausente: 0, justificado: 0, total: 0 };

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from('registros_asistencia')
    .select('estado')
    .eq('alumno_id', alumnoId)
    .eq('academia_id', usuario.academia_id);

  if (error || !data) return { presente: 0, ausente: 0, justificado: 0, total: 0 };

  const conteo = data.reduce(
    (acumulado, registro) => {
      if (registro.estado === 'presente') acumulado.presente++;
      else if (registro.estado === 'ausente') acumulado.ausente++;
      else if (registro.estado === 'justificado') acumulado.justificado++;
      acumulado.total++;
      return acumulado;
    },
    { presente: 0, ausente: 0, justificado: 0, total: 0 }
  );

  return conteo;
}

// Obtener el historial completo de asistencias de la academia (Para administradores) o de sus clases (Para profesores)
export async function obtenerHistoricoAsistencias(filtro: {
  claseId?: string;
  fechaInicio?: string;
  fechaFin?: string;
}): Promise<{
  registros: (RegistroAsistencia & { alumno_nombre: string; alumno_apellidos: string; clase_nombre: string })[];
  error?: string;
}> {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { registros: [], error: 'No autorizado' };

  const supabase = await crearClienteServidor();

  let consulta = supabase
    .from('registros_asistencia')
    .select(`
      *,
      alumno:alumnos(nombre, apellidos),
      clase:clases(nombre, profesor_id)
    `)
    .eq('academia_id', usuario.academia_id);

  if (filtro.claseId) {
    consulta = consulta.eq('clase_id', filtro.claseId);
  }

  if (filtro.fechaInicio) {
    consulta = consulta.gte('fecha', filtro.fechaInicio);
  }

  if (filtro.fechaFin) {
    consulta = consulta.lte('fecha', filtro.fechaFin);
  }

  // Si es profesor, limitar los resultados a sus clases asignadas
  if (usuario.rol === 'profesor') {
    const { data: misClases } = await supabase
      .from('clases')
      .select('id')
      .eq('profesor_id', usuario.id);
    
    const claseIds = (misClases || []).map(c => c.id);
    if (claseIds.length === 0) {
      return { registros: [] };
    }
    consulta = consulta.in('clase_id', claseIds);
  }

  const { data, error } = await consulta.order('fecha', { ascending: false });

  if (error) return { registros: [], error: error.message };

  const mapeados = (data || []).map((item: any) => ({
    ...item,
    alumno_nombre: item.alumno?.nombre || 'Alumno',
    alumno_apellidos: item.alumno?.apellidos || 'Eliminado',
    clase_nombre: item.clase?.nombre || 'Clase eliminada',
  }));

  return { registros: mapeados };
}
