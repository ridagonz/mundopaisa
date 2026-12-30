import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

/**
 * Refresca la sesión de Supabase en cada petición y bloquea /admin
 * para quien no haya iniciado sesión.
 */
export async function middleware(request: NextRequest) {
  let respuesta = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          respuesta = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            respuesta.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const ruta = request.nextUrl.pathname;
  const esAdmin = ruta.startsWith('/admin');
  const esLogin = ruta === '/admin/acceso';

  if (esAdmin && !esLogin && !user) {
    const destino = request.nextUrl.clone();
    destino.pathname = '/admin/acceso';
    destino.searchParams.set('redirigir', ruta);
    return NextResponse.redirect(destino);
  }

  if (esLogin && user) {
    const destino = request.nextUrl.clone();
    destino.pathname = '/admin';
    destino.search = '';
    return NextResponse.redirect(destino);
  }

  return respuesta;
}

export const config = {
  matcher: [
    /*
     * Todas las rutas salvo archivos estáticos, imágenes optimizadas,
     * el favicon y los endpoints de la API para n8n (autenticados por token).
     */
    '/((?!_next/static|_next/image|favicon.ico|brand/|demo/|api/v1|.*\\.(?:svg|png|jpg|jpeg|webp|avif|gif|ico|xml|txt)$).*)',
  ],
};
