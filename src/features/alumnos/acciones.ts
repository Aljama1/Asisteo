'use server';

import { crearClienteServidor } from '@/lib/supabase/servidor';
import { Alumno, EstadoPagoAlumno } from '@/tipos/base-datos';
import { obtenerPerfilUsuarioActual } from '@/features/autenticacion/acciones';
import { revalidatePath } from 'next/cache';

// Obtener todos los alumnos activos de la academia del usuario actual
export async function obtenerAlumnos(): Promise<{ alumnos: Alumno[]; error?: string }> {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { alumnos: [], error: 'No autorizado' };

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from('alumnos')
    .select('*')
    .eq('academia_id', usuario.academia_id)
    .eq('activo', true)
    .order('apellidos', { ascending: true });

  if (error) return { alumnos: [], error: error.message };
  return { alumnos: data || [] };
}

// Obtener un alumno específico por ID
export async function obtenerAlumnoPorId(id: string): Promise<{ alumno: Alumno | null; error?: string }> {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { alumno: null, error: 'No autorizado' };

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from('alumnos')
    .select('*')
    .eq('id', id)
    .eq('academia_id', usuario.academia_id)
    .single();

  if (error) return { alumno: null, error: error.message };
  return { alumno: data };
}

// Crear un nuevo alumno
export async function crearAlumno(datos: {
  nombre: string;
  apellidos: string;
  email?: string;
  telefono_responsable: string;
}) {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { exito: false, mensaje: 'No autorizado' };
  if (usuario.rol !== 'administrador') return { exito: false, mensaje: 'Acceso restringido a administradores' };

  const supabase = await crearClienteServidor();
  const { error } = await supabase.from('alumnos').insert({
    nombre: datos.nombre,
    apellidos: datos.apellidos,
    email: datos.email || null,
    telefono_responsable: datos.telefono_responsable,
    estado_pago: 'pagado', // Pago al día por defecto al registrar
    academia_id: usuario.academia_id,
    activo: true,
  });

  if (error) return { exito: false, mensaje: error.message };

  revalidatePath('/dashboard/alumnos');
  return { exito: true };
}

// Actualizar los datos de un alumno
export async function actualizarAlumno(
  id: string,
  datos: {
    nombre: string;
    apellidos: string;
    email?: string;
    telefono_responsable: string;
  }
) {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { exito: false, mensaje: 'No autorizado' };
  if (usuario.rol !== 'administrador') return { exito: false, mensaje: 'Acceso restringido a administradores' };

  const supabase = await crearClienteServidor();
  const { error } = await supabase
    .from('alumnos')
    .update({
      nombre: datos.nombre,
      apellidos: datos.apellidos,
      email: datos.email || null,
      telefono_responsable: datos.telefono_responsable,
    })
    .eq('id', id)
    .eq('academia_id', usuario.academia_id);

  if (error) return { exito: false, mensaje: error.message };

  revalidatePath('/dashboard/alumnos');
  return { exito: true };
}

// Borrado lógico de un alumno (Soft Delete) para preservar históricos
export async function eliminarAlumnoLogico(id: string) {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { exito: false, mensaje: 'No autorizado' };
  if (usuario.rol !== 'administrador') return { exito: false, mensaje: 'Acceso restringido a administradores' };

  const supabase = await crearClienteServidor();
  
  // Realizar actualización para marcar como inactivo y guardar fecha de borrado
  const { error } = await supabase
    .from('alumnos')
    .update({
      activo: false,
      eliminado_en: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('academia_id', usuario.academia_id);

  if (error) return { exito: false, mensaje: error.message };

  // Opcional: Eliminar la asignación de este alumno en las clases asociadas
  await supabase
    .from('alumnos_clases')
    .delete()
    .eq('alumno_id', id)
    .eq('academia_id', usuario.academia_id);

  revalidatePath('/dashboard/alumnos');
  revalidatePath('/dashboard/clases');
  return { exito: true };
}

// Cambiar el estado de pago del alumno (PAGADO / IMPAGO)
export async function cambiarEstadoPagoAlumno(id: string, nuevoEstado: EstadoPagoAlumno) {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { exito: false, mensaje: 'No autorizado' };
  if (usuario.rol !== 'administrador') return { exito: false, mensaje: 'Acceso restringido a administradores' };

  const supabase = await crearClienteServidor();
  const { error } = await supabase
    .from('alumnos')
    .update({ estado_pago: nuevoEstado })
    .eq('id', id)
    .eq('academia_id', usuario.academia_id);

  if (error) return { exito: false, mensaje: error.message };

  revalidatePath('/dashboard/alumnos');
  return { exito: true };
}

// Obtener los alumnos inscritos en una clase específica
export async function obtenerAlumnosInscritosEnClase(claseId: string): Promise<{
  alumnos: Alumno[];
  error?: string;
}> {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { alumnos: [], error: 'No autorizado' };

  const supabase = await crearClienteServidor();

  // Traer los alumnos asignados a la clase que estén activos (soft delete check)
  const { data, error } = await supabase
    .from('alumnos_clases')
    .select('alumno:alumnos(*)')
    .eq('clase_id', claseId)
    .eq('academia_id', usuario.academia_id);

  if (error) return { alumnos: [], error: error.message };

  // Filtrar alumnos válidos y activos
  const alumnosValidos = (data || [])
    .map((item: any) => item.alumno as Alumno)
    .filter((alumno) => alumno && alumno.activo);

  return { alumnos: alumnosValidos };
}

// Inscribir un alumno en una clase
export async function inscribirAlumnoEnClase(alumnoId: string, claseId: string) {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { exito: false, mensaje: 'No autorizado' };
  if (usuario.rol !== 'administrador') return { exito: false, mensaje: 'Acceso restringido a administradores' };

  const supabase = await crearClienteServidor();
  const { error } = await supabase.from('alumnos_clases').insert({
    alumno_id: alumnoId,
    clase_id: claseId,
    academia_id: usuario.academia_id,
  });

  if (error) return { exito: false, mensaje: 'El alumno ya está inscrito en esta clase o error: ' + error.message };

  revalidatePath('/dashboard/clases');
  return { exito: true };
}

// Desinscribir un alumno de una clase
export async function desinscribirAlumnoDeClase(alumnoId: string, claseId: string) {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { exito: false, mensaje: 'No autorizado' };
  if (usuario.rol !== 'administrador') return { exito: false, mensaje: 'Acceso restringido a administradores' };

  const supabase = await crearClienteServidor();
  const { error } = await supabase
    .from('alumnos_clases')
    .delete()
    .eq('alumno_id', alumnoId)
    .eq('clase_id', claseId)
    .eq('academia_id', usuario.academia_id);

  if (error) return { exito: false, mensaje: error.message };

  revalidatePath('/dashboard/clases');
  return { exito: true };
}
