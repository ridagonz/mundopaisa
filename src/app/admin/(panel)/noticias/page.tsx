import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { exigirSesion } from '@/lib/auth';
import { AccionesFila } from '@/components/admin/AccionesFila';
import { cx, fechaCorta, formatearNumero, tiempoRelativo } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const ESTADOS = [
  { valor: '', texto: 'Todas' },
  { valor: 'published', texto: 'Publicadas' },
  { valor: 'draft', texto: 'Borradores' },
  { valor: 'review', texto: 'En revisión' },
  { valor: 'scheduled', texto: 'Programadas' },
  { valor: 'archived', texto: 'Archivadas' },
];

const ETIQUETA_ESTADO: Record<string, { texto: string; clase: string }> = {
  published: { texto: 'Publicada', clase: 'bg-verde-100 text-verde-700' },
  draft: { texto: 'Borrador', clase: 'bg-tinta-100 text-tinta-600' },
  review: { texto: 'En revisión', clase: 'bg-oro-100 text-oro-700' },
  scheduled: { texto: 'Programada', clase: 'bg-blue-50 text-blue-700' },
  archived: { texto: 'Archivada', clase: 'bg-tinta-100 text-tinta-400' },
};

const POR_PAGINA = 20;

export default async function ListadoNoticias({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string; q?: string; papelera?: string; p?: string }>;
}) {
  const perfil = await exigirSesion();
  const { estado = '', q = '', papelera, p = '1' } = await searchParams;
  const pagina = Math.max(1, Number(p) || 1);
  const enPapelera = papelera === '1';

  const supabase = await createClient();
  let consulta = supabase
    .from('articles')
    .select('id,title,slug,status,published_at,scheduled_at,updated_at,views,is_demo,ai_generated,author_name,category:categories(name)', {
      count: 'exact',
    })
    .order('updated_at', { ascending: false })
    .range((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA - 1);

  consulta = enPapelera ? consulta.not('deleted_at', 'is', null) : consulta.is('deleted_at', null);
  if (estado) consulta = consulta.eq('status', estado);
  if (q.trim()) consulta = consulta.ilike('title', `%${q.trim()}%`);

  const { data, count } = await consulta;
  const noticias = (data ?? []) as Array<{
    id: string; title: string; slug: string; status: string;
    published_at: string | null; scheduled_at: string | null; updated_at: string;
    views: number; is_demo: boolean; ai_generated: boolean; author_name: string;
    category: { name: string } | { name: string }[] | null;
  }>;

  const totalPaginas = Math.max(1, Math.ceil((count ?? 0) / POR_PAGINA));
  const parametros = (extra: Record<string, string>) => {
    const sp = new URLSearchParams();
    if (estado) sp.set('estado', estado);
    if (q) sp.set('q', q);
    if (enPapelera) sp.set('papelera', '1');
    Object.entries(extra).forEach(([k, v]) => (v ? sp.set(k, v) : sp.delete(k)));
    return `?${sp.toString()}`;
  };

  return (
    <div>
      <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-verde">
            {enPapelera ? 'Papelera' : 'Noticias'}
          </h1>
          <p className="mt-1 text-sm text-tinta-600">
            {formatearNumero(count ?? 0)} {count === 1 ? 'noticia' : 'noticias'}
          </p>
        </div>
        <Link href="/admin/noticias/nueva" className="boton-primario">Crear noticia</Link>
      </header>

      {/* Filtros */}
      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-nota border border-tinta-200 bg-white p-3">
        <div className="flex flex-wrap gap-1">
          {ESTADOS.map((e) => (
            <Link
              key={e.valor || 'todas'}
              href={`/admin/noticias${e.valor ? `?estado=${e.valor}` : ''}`}
              className={cx(
                'rounded-nota px-2.5 py-1.5 font-display text-xs font-semibold transition-colors',
                !enPapelera && estado === e.valor
                  ? 'bg-verde text-white'
                  : 'text-tinta-600 hover:bg-tinta-100'
              )}
            >
              {e.texto}
            </Link>
          ))}
          <Link
            href="/admin/noticias?papelera=1"
            className={cx(
              'rounded-nota px-2.5 py-1.5 font-display text-xs font-semibold transition-colors',
              enPapelera ? 'bg-urgente text-white' : 'text-tinta-600 hover:bg-tinta-100'
            )}
          >
            Papelera
          </Link>
        </div>

        <form className="ml-auto flex" action="/admin/noticias">
          {estado && <input type="hidden" name="estado" value={estado} />}
          {enPapelera && <input type="hidden" name="papelera" value="1" />}
          <label htmlFor="q" className="sr-only">Buscar por titular</label>
          <input
            id="q"
            name="q"
            defaultValue={q}
            placeholder="Buscar por titular…"
            className="h-9 w-48 rounded-l-nota border border-r-0 border-tinta-200 px-3 text-sm outline-none focus:border-verde"
          />
          <button type="submit" className="rounded-r-nota bg-verde px-3 font-display text-xs font-bold text-white">
            Buscar
          </button>
        </form>
      </div>

      {/* Tabla */}
      <div className="overflow-hidden rounded-nota border border-tinta-200 bg-white">
        {noticias.length === 0 ? (
          <p className="p-10 text-center text-sm text-tinta-400">
            {enPapelera ? 'La papelera está vacía.' : 'No hay noticias con estos filtros.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-tinta-200 bg-tinta-50">
                <tr className="font-display text-[11px] uppercase tracking-wider text-tinta-400">
                  <th className="px-4 py-2.5 font-bold">Titular</th>
                  <th className="px-3 py-2.5 font-bold">Sección</th>
                  <th className="px-3 py-2.5 font-bold">Estado</th>
                  <th className="px-3 py-2.5 font-bold">Fecha</th>
                  <th className="px-3 py-2.5 text-right font-bold">Lecturas</th>
                  <th className="px-4 py-2.5 text-right font-bold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-tinta-100">
                {noticias.map((n) => {
                  const e = ETIQUETA_ESTADO[n.status] ?? ETIQUETA_ESTADO.draft;
                  const cat = Array.isArray(n.category) ? n.category[0] : n.category;
                  return (
                    <tr key={n.id} className="hover:bg-tinta-50">
                      <td className="max-w-[340px] px-4 py-3">
                        <Link
                          href={`/admin/noticias/${n.id}`}
                          className="font-display font-semibold text-tinta hover:text-verde"
                        >
                          {n.title}
                        </Link>
                        <div className="mt-0.5 flex flex-wrap gap-1.5 text-[11px] text-tinta-400">
                          <span>{n.author_name}</span>
                          {n.is_demo && <span className="text-oro-700">· demo</span>}
                          {n.ai_generated && <span className="text-verde-500">· borrador IA</span>}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-tinta-600">{cat?.name ?? '—'}</td>
                      <td className="px-3 py-3">
                        <span className={`rounded-nota px-2 py-1 font-display text-[10px] font-bold uppercase ${e.clase}`}>
                          {e.texto}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-xs text-tinta-400">
                        {n.status === 'scheduled' && n.scheduled_at
                          ? `Programada: ${fechaCorta(n.scheduled_at)}`
                          : n.published_at
                            ? fechaCorta(n.published_at)
                            : tiempoRelativo(n.updated_at)}
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums text-tinta-600">
                        {formatearNumero(n.views)}
                      </td>
                      <td className="px-4 py-3">
                        <AccionesFila
                          id={n.id}
                          slug={n.slug}
                          estado={n.status}
                          enPapelera={enPapelera}
                          rol={perfil.role}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Paginación */}
      {totalPaginas > 1 && (
        <div className="mt-5 flex items-center justify-center gap-2">
          {pagina > 1 && (
            <Link href={`/admin/noticias${parametros({ p: String(pagina - 1) })}`} className="boton-secundario">
              ← Anterior
            </Link>
          )}
          <span className="font-display text-sm text-tinta-600">
            Página {pagina} de {totalPaginas}
          </span>
          {pagina < totalPaginas && (
            <Link href={`/admin/noticias${parametros({ p: String(pagina + 1) })}`} className="boton-secundario">
              Siguiente →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
