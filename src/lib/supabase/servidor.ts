import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { SupabaseClient } from '@supabase/supabase-js';

// Función para crear el cliente de Supabase para componentes del servidor, Server Actions y rutas API
export async function crearClienteServidor(): Promise<SupabaseClient<any>> {
  const storeCookies = await cookies();

  return createServerClient<any>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return storeCookies.getAll();
        },
        setAll(cookiesParaEstablecer) {
          try {
            cookiesParaEstablecer.forEach(({ name, value, options }) =>
              storeCookies.set(name, value, options)
            );
          } catch {
            // Esto puede fallar si se llama desde un componente de servidor
          }
        },
      },
    }
  );
}
