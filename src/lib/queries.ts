import { createPublicClient } from '@/lib/supabase/server';
import { ARTICLE_CARD_COLUMNS } from '@/types/db';
import type { ArticleCard, ArticleFull, BreakingItem, Category, HomeBlock, Ad, AdSlot, SitePage } from '@/types/db';

/**
 * Consultas del portal público. Todas usan el cliente anónimo:
 * las políticas RLS garantizan que solo se devuelva contenido publicado.
 */

type Fila = Record<string, unknown> & { category?: unknown };

function normalizar(fila: Fila): ArticleCard {
  const cat = Array.isArray(fila.category) ? fila.category[0] : fila.category;
  return { ...(fila as unknown as ArticleCard), category: (cat as ArticleCard['category']) ?? null };
}

export async function ultimasNoticias(limite = 12, desplazamiento = 0): Promise<ArticleCard[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from('articles')
    .select(ARTICLE_CARD_COLUMNS)
    .eq('status', 'published')
    .is('deleted_at', null)
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false })
    .range(desplazamiento, desplazamiento + limite - 1);

  if (error) return [];
  return (data ?? []).map((f) => normalizar(f as Fila));
}

export async function noticiasPorCategoria(
  slugCategoria: string,
  limite = 8,
  desplazamiento = 0
): Promise<ArticleCard[]> {
  const supabase = createPublicClient();
  const { data: cat } = await supabase.from('categories').select('id').eq('slug', slugCategoria).maybeSingle();
  if (!cat) return [];

  const { data, error } = await supabase
    .from('articles')
    .select(ARTICLE_CARD_COLUMNS)
    .eq('status', 'published')
    .eq('category_id', (cat as { id: string }).id)
    .is('deleted_at', null)
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false })
    .range(desplazamiento, desplazamiento + limite - 1);

  if (error) return [];
  return (data ?? []).map((f) => normalizar(f as Fila));
}

/**
 * Las cinco noticias del carrusel. Toma las posiciones fijadas en el
 * administrador y completa los huecos con lo más reciente, sin repetir.
 */
export async function noticiasDestacadas(): Promise<ArticleCard[]> {
  const supabase = createPublicClient();

  const { data: slots } = await supabase
    .from('featured_slots')
    .select(`position, article:articles(${ARTICLE_CARD_COLUMNS})`)
    .order('position');

  const fijadas: ArticleCard[] = [];
  for (const s of (slots ?? []) as Array<{ position: number; article: unknown }>) {
    const a = Array.isArray(s.article) ? s.article[0] : s.article;
    if (!a) continue;
    const art = normalizar(a as Fila);
    // El RLS ya filtra las no publicadas: llegan como null.
    if (art?.id) fijadas.push(art);
  }

  if (fijadas.length >= 5) return fijadas.slice(0, 5);

  const recientes = await ultimasNoticias(12);
  const usados = new Set(fijadas.map((a) => a.id));
  const relleno = recientes.filter((a) => !usados.has(a.id)).slice(0, 5 - fijadas.length);
  return [...fijadas, ...relleno].slice(0, 5);
}

/** Ranking de lectura de las últimas 24 horas (RPC most_read). */
export async function loMasLeido(horas = 24, limite = 5) {
  const supabase = createPublicClient();
  const { data, error } = await supabase.rpc('most_read', { p_hours: horas, p_limit: limite });
  if (error || !data) return [];
  return data as Array<{
    id: string; title: string; slug: string; cover_url: string | null;
    published_at: string | null; category_name: string | null; category_slug: string | null; hits: number;
  }>;
}

export async function categoriasMenu(): Promise<Category[]> {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('position');
  return (data ?? []) as Category[];
}

export async function categoriaPorSlug(slug: string): Promise<Category | null> {
  const supabase = createPublicClient();
  const { data } = await supabase.from('categories').select('*').eq('slug', slug).maybeSingle();
  return (data as Category) ?? null;
}

export async function ultimaHora(): Promise<BreakingItem[]> {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from('breaking_items')
    .select('*, article:articles(slug)')
    .eq('is_active', true)
    .order('position')
    .limit(12);

  return ((data ?? []) as Array<BreakingItem & { article?: { slug: string } | null }>)
    .filter((i) => !i.expires_at || new Date(i.expires_at) > new Date())
    .map((i) => ({
      ...i,
      url: i.url ?? (i.article?.slug ? `/noticia/${i.article.slug}` : null),
    }));
}

export async function bloquesHome(): Promise<HomeBlock[]> {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from('home_blocks')
    .select('*, category:categories(slug,name)')
    .eq('is_active', true)
    .order('position');
  return (data ?? []) as unknown as HomeBlock[];
}

export async function noticiaPorSlug(slug: string): Promise<ArticleFull | null> {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from('articles')
    .select('*, category:categories(*), article_tags(tag:tags(*))')
    .eq('slug', slug)
    .eq('status', 'published')
    .is('deleted_at', null)
    .maybeSingle();

  if (!data) return null;
  const fila = data as Record<string, unknown>;
  const relaciones = (fila.article_tags ?? []) as Array<{ tag: unknown }>;
  const cat = Array.isArray(fila.category) ? fila.category[0] : fila.category;

  return {
    ...(fila as unknown as ArticleFull),
    category: (cat as ArticleFull['category']) ?? null,
    tags: relaciones.map((r) => r.tag).filter(Boolean) as ArticleFull['tags'],
  };
}

/** Noticias relacionadas: misma categoría primero, luego lo más reciente. */
export async function noticiasRelacionadas(
  articuloId: string,
  categoriaId: string | null,
  limite = 4
): Promise<ArticleCard[]> {
  const supabase = createPublicClient();
  let lista: ArticleCard[] = [];

  if (categoriaId) {
    const { data } = await supabase
      .from('articles')
      .select(ARTICLE_CARD_COLUMNS)
      .eq('status', 'published')
      .eq('category_id', categoriaId)
      .is('deleted_at', null)
      .neq('id', articuloId)
      .lte('published_at', new Date().toISOString())
      .order('published_at', { ascending: false })
      .limit(limite);
    lista = (data ?? []).map((f) => normalizar(f as Fila));
  }

  if (lista.length < limite) {
    const extra = await ultimasNoticias(limite + 4);
    const usados = new Set([articuloId, ...lista.map((a) => a.id)]);
    lista = [...lista, ...extra.filter((a) => !usados.has(a.id))].slice(0, limite);
  }
  return lista;
}

export async function buscarNoticias(consulta: string, limite = 20, desplazamiento = 0) {
  const supabase = createPublicClient();
  const termino = consulta.trim();
  if (!termino) return [];

  const { data } = await supabase
    .from('articles')
    .select(ARTICLE_CARD_COLUMNS)
    .eq('status', 'published')
    .is('deleted_at', null)
    .lte('published_at', new Date().toISOString())
    .or(`title.ilike.%${termino}%,dek.ilike.%${termino}%`)
    .order('published_at', { ascending: false })
    .range(desplazamiento, desplazamiento + limite - 1);

  return (data ?? []).map((f) => normalizar(f as Fila));
}

export async function noticiasPorEtiqueta(slugEtiqueta: string, limite = 20): Promise<ArticleCard[]> {
  const supabase = createPublicClient();
  const { data: tag } = await supabase.from('tags').select('id').eq('slug', slugEtiqueta).maybeSingle();
  if (!tag) return [];

  const { data } = await supabase
    .from('article_tags')
    .select(`article:articles(${ARTICLE_CARD_COLUMNS})`)
    .eq('tag_id', (tag as { id: string }).id)
    .limit(limite);

  return ((data ?? []) as Array<{ article: unknown }>)
    .map((r) => (Array.isArray(r.article) ? r.article[0] : r.article))
    .filter(Boolean)
    .map((a) => normalizar(a as Fila))
    .filter((a) => a.published_at)
    .sort((a, b) => (b.published_at ?? '').localeCompare(a.published_at ?? ''));
}

/** Noticias con video, para la sección de formato vertical 9:16. */
export async function noticiasConVideo(limite = 8): Promise<ArticleCard[]> {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from('articles')
    .select(ARTICLE_CARD_COLUMNS)
    .eq('status', 'published')
    .is('deleted_at', null)
    .not('video_url', 'is', null)
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false })
    .limit(limite);
  return (data ?? []).map((f) => normalizar(f as Fila));
}

/** Anuncio activo de una posición. Devuelve null si no hay campaña vigente. */
export async function anuncioDeEspacio(slot: AdSlot): Promise<Ad | null> {
  const supabase = createPublicClient();
  const ahora = new Date().toISOString();
  const { data } = await supabase
    .from('ads')
    .select('*')
    .eq('slot', slot)
    .eq('is_active', true)
    .or(`start_at.is.null,start_at.lte.${ahora}`)
    .or(`end_at.is.null,end_at.gte.${ahora}`)
    .limit(1);
  return ((data ?? [])[0] as Ad) ?? null;
}

export async function paginaPorSlug(slug: string): Promise<SitePage | null> {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from('pages')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();
  return (data as SitePage) ?? null;
}

/** Todas las noticias publicadas, para sitemaps y RSS. */
export async function noticiasParaSitemap(limite = 2000) {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from('articles')
    .select('slug,title,published_at,updated_at,cover_url,category:categories(slug,name)')
    .eq('status', 'published')
    .is('deleted_at', null)
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false })
    .limit(limite);
  return (data ?? []) as unknown as Array<{
    slug: string; title: string; published_at: string; updated_at: string;
    cover_url: string | null; category: { slug: string; name: string } | null;
  }>;
}
