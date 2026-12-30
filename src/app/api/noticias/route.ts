import { NextResponse } from 'next/server';
import { ultimasNoticias, noticiasPorCategoria } from '@/lib/queries';

/** Paginación del botón "Cargar más" del portal público. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limite = Math.min(Number(searchParams.get('limit') ?? 9) || 9, 24);
  const desplazamiento = Math.max(Number(searchParams.get('offset') ?? 0) || 0, 0);
  const categoria = searchParams.get('categoria');

  const noticias = categoria
    ? await noticiasPorCategoria(categoria, limite, desplazamiento)
    : await ultimasNoticias(limite, desplazamiento);

  return NextResponse.json(
    { noticias },
    { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120' } }
  );
}
