import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function middleware(solicitud: NextRequest) {
  let respuesta = NextResponse.next({
    request: {
      headers: solicitud.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return solicitud.cookies.getAll();
        },
        setAll(cookiesParaEstablecer) {
          cookiesParaEstablecer.forEach(({ name, value }) =>
            solicitud.cookies.set(name, value)
          );
          respuesta = NextResponse.next({
            request: {
              headers: solicitud.headers,
            },
          });
          cookiesParaEstablecer.forEach(({ name, value, options }) =>
            respuesta.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Obtener el usuario autenticado actual
  const {
    data: { user: usuario },
  } = await supabase.auth.getUser();

  const esRutaDashboard = solicitud.nextUrl.pathname.startsWith('/dashboard');
  const esRutaLogin = solicitud.nextUrl.pathname.startsWith('/login');

  // Redirección si no está autenticado e intenta ir a una ruta protegida
  if (esRutaDashboard && !usuario) {
    const urlDestino = new URL('/login', solicitud.url);
    return NextResponse.redirect(urlDestino);
  }

  // Redirección si está autenticado e intenta ir al login
  if (esRutaLogin && usuario) {
    const urlDestino = new URL('/dashboard', solicitud.url);
    return NextResponse.redirect(urlDestino);
  }

  return respuesta;
}

export const config = {
  // Aplicar middleware a todas las rutas excepto recursos estáticos e imágenes
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
