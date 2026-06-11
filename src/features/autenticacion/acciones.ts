'use server';

import { crearClienteServidor } from '@/lib/supabase/servidor';
import { RolUsuario, Usuario, Academia } from '@/tipos/base-datos';
import { revalidatePath } from 'next/cache';

// Acción para iniciar sesión
export async function iniciarSesion(correo: string, contrasenia: string) {
  const supabase = await crearClienteServidor();
  
  const { data, error } = await supabase.auth.signInWithPassword({
    email: correo,
    password: contrasenia,
  });

  if (error) {
    return { exito: false, mensaje: error.message };
  }

  // Validar si tiene perfil en la tabla de usuarios
  const { data: perfil, error: errorPerfil } = await supabase
    .from('usuarios')
    .select('rol, academia_id')
    .eq('id', data.user.id)
    .single();

  if (errorPerfil || !perfil) {
    // Si no tiene perfil, cerramos sesión para no dejarlo en limbo
    await supabase.auth.signOut();
    return { 
      exito: false, 
      mensaje: 'Usuario autenticado en Auth, pero sin perfil en la base de datos de la academia.' 
    };
  }

  revalidatePath('/dashboard');
  return { exito: true, rol: perfil.rol, academiaId: perfil.academia_id };
}

// Acción para cerrar sesión
export async function cerrarSesion() {
  const supabase = await crearClienteServidor();
  await supabase.auth.signOut();
  revalidatePath('/');
}

// Obtener el perfil y la academia del usuario actual
export async function obtenerPerfilUsuarioActual(): Promise<{
  usuario: Usuario | null;
  academia: Academia | null;
  error?: string;
}> {
  const supabase = await crearClienteServidor();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { usuario: null, academia: null };
  }

  const { data: usuario, error: errorUsuario } = await supabase
    .from('usuarios')
    .select('*')
    .eq('id', user.id)
    .single();

  if (errorUsuario || !usuario) {
    return { usuario: null, academia: null, error: 'Perfil de usuario no encontrado.' };
  }

  const { data: academia, error: errorAcademia } = await supabase
    .from('academias')
    .select('*')
    .eq('id', usuario.academia_id)
    .single();

  if (errorAcademia || !academia) {
    return { usuario, academia: null, error: 'Academia no encontrada.' };
  }

  return { usuario, academia };
}

// Acción para crear una nueva academia y su respectivo administrador
export async function registrarAcademiaYAdministrador(
  nombreAcademia: string,
  nombreAdmin: string,
  correo: string,
  contrasenia: string
) {
  const supabase = await crearClienteServidor();

  // 1. Crear el usuario en Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: correo,
    password: contrasenia,
    options: {
      data: {
        nombre: nombreAdmin,
      }
    }
  });

  if (authError || !authData.user) {
    return { exito: false, mensaje: authError?.message || 'Error al crear el usuario de autenticación.' };
  }

  const usuarioId = authData.user.id;

  // Usamos el cliente de Supabase para insertar la academia y el perfil
  // 2. Crear la academia
  const { data: academiaData, error: academiaError } = await supabase
    .from('academias')
    .insert({
      nombre: nombreAcademia,
      reinicio_impagos_dia: 1, // Por defecto el día 1
      stripe_status: 'trialing' // Estado inicial de prueba
    })
    .select()
    .single();

  if (academiaError || !academiaData) {
    return { exito: false, mensaje: 'Error al registrar la academia: ' + academiaError?.message };
  }

  // 3. Crear el perfil de administrador
  const { error: perfilError } = await supabase
    .from('usuarios')
    .insert({
      id: usuarioId,
      email: correo,
      nombre: nombreAdmin,
      rol: 'administrador',
      academia_id: academiaData.id,
      activo: true
    });

  if (perfilError) {
    // Nota: en producción haríamos un rollback o borraríamos la academia/auth user
    return { exito: false, mensaje: 'Error al crear el perfil de administrador: ' + perfilError.message };
  }

  return { exito: true, mensaje: 'Academia y cuenta administrador creadas con éxito.' };
}
