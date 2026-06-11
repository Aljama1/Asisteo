'use server';

import { crearClienteServidor } from '@/lib/supabase/servidor';
import { Clase, Usuario } from '@/tipos/base-datos';
import { obtenerPerfilUsuarioActual } from '@/features/autenticacion/acciones';
import { revalidatePath } from 'next/cache';

// Obtener las clases según el rol del usuario actual
export async function obtenerClases(): Promise<{ clases: Clase[]; error?: string }> {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { clases: [], error: 'No autorizado' };

  const supabase = await crearClienteServidor();
  let consulta = supabase
    .from('clases')
    .select('*')
    .eq('academia_id', usuario.academia_id);

  // Si es profesor, restringir solo a sus clases asignadas
  if (usuario.rol === 'profesor') {
    consulta = consulta.eq('profesor_id', usuario.id);
  }

  const { data, error } = await consulta.order('nombre', { ascending: true });

  if (error) return { clases: [], error: error.message };
  return { clases: data || [] };
}

// Obtener una clase específica por su ID
export async function obtenerClasePorId(id: string): Promise<{ clase: Clase | null; error?: string }> {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { clase: null, error: 'No autorizado' };

  const supabase = await crearClienteServidor();
  
  let consulta = supabase
    .from('clases')
    .select('*')
    .eq('id', id)
    .eq('academia_id', usuario.academia_id);

  // Si es profesor, verificar que sea el asignado
  if (usuario.rol === 'profesor') {
    consulta = consulta.eq('profesor_id', usuario.id);
  }

  const { data, error } = await consulta.single();

  if (error) return { clase: null, error: error.message };
  return { clase: data };
}

// Crear una nueva clase (Administrador)
export async function crearClase(datos: {
  nombre: string;
  descripcion?: string;
  horario: string;
  profesor_id: string;
}) {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { exito: false, mensaje: 'No autorizado' };
  if (usuario.rol !== 'administrador') return { exito: false, mensaje: 'Acceso restringido a administradores' };

  const supabase = await crearClienteServidor();
  const { error } = await supabase.from('clases').insert({
    nombre: datos.nombre,
    descripcion: datos.descripcion || null,
    horario: datos.horario,
    profesor_id: datos.profesor_id,
    academia_id: usuario.academia_id,
  });

  if (error) return { exito: false, mensaje: error.message };

  revalidatePath('/dashboard/clases');
  return { exito: true };
}

// Actualizar una clase (Administrador)
export async function actualizarClase(
  id: string,
  datos: {
    nombre: string;
    descripcion?: string;
    horario: string;
    profesor_id: string;
  }
) {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { exito: false, mensaje: 'No autorizado' };
  if (usuario.rol !== 'administrador') return { exito: false, mensaje: 'Acceso restringido a administradores' };

  const supabase = await crearClienteServidor();
  const { error } = await supabase
    .from('clases')
    .update({
      nombre: datos.nombre,
      descripcion: datos.descripcion || null,
      horario: datos.horario,
      profesor_id: datos.profesor_id,
    })
    .eq('id', id)
    .eq('academia_id', usuario.academia_id);

  if (error) return { exito: false, mensaje: error.message };

  revalidatePath('/dashboard/clases');
  return { exito: true };
}

// Eliminar una clase físicamente (Administrador)
export async function eliminarClase(id: string) {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { exito: false, mensaje: 'No autorizado' };
  if (usuario.rol !== 'administrador') return { exito: false, mensaje: 'Acceso restringido a administradores' };

  const supabase = await crearClienteServidor();
  const { error } = await supabase
    .from('clases')
    .delete()
    .eq('id', id)
    .eq('academia_id', usuario.academia_id);

  if (error) return { exito: false, mensaje: error.message };

  revalidatePath('/dashboard/clases');
  return { exito: true };
}

// Obtener el listado de profesores de la academia (Para el formulario de crear/editar clase)
export async function obtenerProfesores(): Promise<{ profesores: Usuario[]; error?: string }> {
  const { usuario } = await obtenerPerfilUsuarioActual();
  if (!usuario) return { profesores: [], error: 'No autorizado' };

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from('usuarios')
    .select('*')
    .eq('academia_id', usuario.academia_id)
    .eq('rol', 'profesor')
    .eq('activo', true)
    .order('nombre', { ascending: true });

  if (error) return { profesores: [], error: error.message };
  return { profesores: data || [] };
}
