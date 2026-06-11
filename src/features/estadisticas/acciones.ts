'use server';

import { crearClienteServidor } from '@/lib/supabase/servidor';
import { obtenerPerfilUsuarioActual } from '@/features/autenticacion/acciones';

export interface EstadisticasResumen {
  totalAlumnos: number;
  totalClases: number;
  totalImpagos: number;
  porcentajeAsistencia: number;
  alumnosImpagosListado: { id: string; nombre: string; apellidos: string; telefono: string }[];
}

export async function obtenerEstadisticasGenerales(): Promise<EstadisticasResumen> {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) {
    return { totalAlumnos: 0, totalClases: 0, totalImpagos: 0, porcentajeAsistencia: 0, alumnosImpagosListado: [] };
  }

  const supabase = await crearClienteServidor();

  // 1. Obtener total de alumnos activos
  const { count: totalAlumnos } = await supabase
    .from('alumnos')
    .select('*', { count: 'exact', head: true })
    .eq('academia_id', usuario.academia_id)
    .eq('activo', true);

  // 2. Obtener total de clases (filtrado si es profesor)
  let consultaClases = supabase
    .from('clases')
    .select('*', { count: 'exact', head: true })
    .eq('academia_id', usuario.academia_id);

  if (usuario.rol === 'profesor') {
    consultaClases = consultaClases.eq('profesor_id', usuario.id);
  }
  const { count: totalClases } = await consultaClases;

  // 3. Obtener alumnos en estado "impago" (Para administradores)
  let totalImpagos = 0;
  let alumnosImpagosListado: any[] = [];
  
  if (usuario.rol === 'administrador') {
    const { data: impagos, count } = await supabase
      .from('alumnos')
      .select('id, nombre, apellidos, telefono_responsable')
      .eq('academia_id', usuario.academia_id)
      .eq('activo', true)
      .eq('estado_pago', 'impago')
      .order('apellidos', { ascending: true });
    
    totalImpagos = count || 0;
    alumnosImpagosListado = (impagos || []).map(a => ({
      id: a.id,
      nombre: a.nombre,
      apellidos: a.apellidos,
      telefono: a.telefono_responsable
    }));
  }

  // 4. Calcular tasa de asistencia (Presents / Total logs)
  let consultaAsistencia = supabase
    .from('registros_asistencia')
    .select('estado')
    .eq('academia_id', usuario.academia_id);

  if (usuario.rol === 'profesor') {
    // Solo registros de asistencia en clases asignadas al profesor
    const { data: misClases } = await supabase
      .from('clases')
      .select('id')
      .eq('profesor_id', usuario.id);
    
    const claseIds = (misClases || []).map(c => c.id);
    if (claseIds.length > 0) {
      consultaAsistencia = consultaAsistencia.in('clase_id', claseIds);
    } else {
      // Si el profesor no tiene clases, no hay registros de asistencia
      return {
        totalAlumnos: totalAlumnos || 0,
        totalClases: 0,
        totalImpagos: 0,
        porcentajeAsistencia: 100,
        alumnosImpagosListado: []
      };
    }
  }

  const { data: asistencias } = await consultaAsistencia;
  
  let porcentajeAsistencia = 100;
  if (asistencias && asistencias.length > 0) {
    const presentes = asistencias.filter(a => a.estado === 'presente' || a.estado === 'justificado').length;
    porcentajeAsistencia = Math.round((presentes / asistencias.length) * 100);
  }

  return {
    totalAlumnos: totalAlumnos || 0,
    totalClases: totalClases || 0,
    totalImpagos,
    porcentajeAsistencia,
    alumnosImpagosListado
  };
}
