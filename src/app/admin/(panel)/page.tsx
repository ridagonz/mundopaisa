import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { exigirSesion } from '@/lib/auth';
import { loMasLeido } from '@/lib/queries';
import { fechaCorta, formatearNumero, tiempoRelativo, ZONA_HORARIA } from '@/lib/utils';
import { BotonPublicarProgramadas } from '@/components/admin/BotonPublicarProgramadas';

export const dynamic = 'force-dynamic';

function inicioDeHoyEnBogota(): string {
  const ahora = new Date();
  const f = new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA_HORARIA, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(ahora);
  return new Date(`${f}T00:00:00-05:00`).toISOString();
}

function Tarjeta({
  etiqueta,
  valor,
  detalle,
  href,
  acento = false,
}: {
  etiqueta: string;
  valor: number | string;
  detalle?: string;
  href?: string;
  acento?: boolean;
}) {
  const contenido = (
    <div
      className={`rounded-nota border bg-white p-4 transition-colors ${
        acento ? 'border-oro' : 'border-tinta-200'
      } ${href ? 'hover:border-verde' : ''}`}
    >
      <p className="font-display text-[11px] font-bold uppercase tracking-wider text-tinta-400">
        {etiqueta}
      </p>
      <p className="mt-1.5 font-display text-3xl font-extrabold leading-none text-verde">{valor}</p>
      {detalle && <p className="mt-1.5 text-xs text-tinta-400">{detalle}</p>}
    </div>
  );
  return href ? <Link href={href}>{contenido}</Link> : contenido;
}

export default async function PanelResumen() {
  const perfil = await exigirSesion();
  const supabase = await createClient();
  const hoy = inicioDeHoyEnBogota();

  const [
    publicadas, publicadasHoy, enRevision, programadas, borradores, papelera,
    mensajes, ultimas, masLeidas,
  ] = await Promise.all([
    supabase.from('articles').select('id', { count: 'exact', head: true })
      .eq('status', 'published').is('deleted_at', null),
    supabase.from('articles').select('id', { count: 'exact', head: true })
      .eq('status', 'published').is('deleted_at', null).gte('published_at', hoy),
    supabase.from('articles').select('id', { count: 'exact', head: true })
      .eq('status', 'review').is('deleted_at', null),
    supabase.from('articles').select('id', { count: 'exact', head: true })
      .eq('status', 'scheduled').is('deleted_at', null),
    supabase.from('articles').select('id', { count: 'exact', head: true })
      .eq('status', 'draft').is('deleted_at', null),
    supabase.from('articles').select('id', { count: 'exact', head: true })
      .not('deleted_at', 'is', null),
    supabase.from('inbox_messages').select('id', { count: 'exact', head: true }).eq('is_read', false),
    supabase.from('articles')
      .select('id,title,slug,status,published_at,updated_at,views,is_demo')
      .is('deleted_at', null).order('updated_at', { ascending: false }).limit(8),
    loMasLeido(24, 5),
  ]);

  const proximas = await supabase
    .from('articles')
    .select('id,title,scheduled_at')
    .eq('status', 'scheduled')
    .is('deleted_at', null)
    .order('scheduled_at')
    .limit(5);

  const ETIQUETA_ESTADO: Record<string, { texto: string; clase: string }> = {
    published: { texto: 'Publicada', clase: 'bg-verde-100 text-verde-700' },
    draft: { texto: 'Borrador', clase: 'bg-tinta-100 text-tinta-600' },
    review: { texto: 'En revisión', clase: 'bg-oro-100 text-oro-700' },
    scheduled: { texto: 'Programada', clase: 'bg-blue-50 text-blue-700' },
    archived: { texto: 'Archivada', clase: 'bg-tinta-100 text-tinta-400' },
  };

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-verde">
            Hola, {perfil.full_name.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-tinta-600">
            Resumen de la redacción · {fechaCorta(new Date())} (hora de Colombia)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/noticias/nueva" className="boton-primario">Crear noticia</Link>
          <Link href="/admin/importar" className="boton-secundario">Crear desde un enlace</Link>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Tarjeta etiqueta="Publicadas" valor={formatearNumero(publicadas.count ?? 0)} href="/admin/noticias?estado=published" />
        <Tarjeta etiqueta="Publicadas hoy" valor={formatearNumero(publicadasHoy.count ?? 0)} acento />
        <Tarjeta etiqueta="Pendientes de revisión" valor={formatearNumero(enRevision.count ?? 0)} href="/admin/noticias?estado=review" />
        <Tarjeta etiqueta="Programadas" valor={formatearNumero(programadas.count ?? 0)} href="/admin/noticias?estado=scheduled" />
        <Tarjeta etiqueta="Borradores" valor={formatearNumero(borradores.count ?? 0)} href="/admin/noticias?estado=draft" />
        <Tarjeta etiqueta="En papelera" valor={formatearNumero(papelera.count ?? 0)} href="/admin/noticias?papelera=1" />
        <Tarjeta etiqueta="Mensajes sin leer" valor={formatearNumero(mensajes.count ?? 0)} href="/admin/mensajes" />
        <Tarjeta
          etiqueta="Lecturas 24 h"
          valor={formatearNumero(masLeidas.reduce((s, n) => s + Number(n.hits ?? 0), 0))}
          detalle="Medición propia del portal"
        />
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-3">
        {/* Últimas modificaciones */}
        <section className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold uppercase tracking-wide text-verde">
              Trabajo reciente
            </h2>
            <Link href="/admin/noticias" className="font-display text-xs font-semibold text-tinta-400 hover:text-verde">
              Ver todas →
            </Link>
          </div>

          <div className="overflow-hidden rounded-nota border border-tinta-200 bg-white">
            {(ultimas.data ?? []).length === 0 ? (
              <p className="p-6 text-center text-sm text-tinta-400">
                Todavía no hay noticias. Crea la primera.
              </p>
            ) : (
              <ul className="divide-y divide-tinta-100">
                {(ultimas.data as Array<{
                  id: string; title: string; slug: string; status: string;
                  updated_at: string; views: number; is_demo: boolean;
                }>).map((n) => {
                  const e = ETIQUETA_ESTADO[n.status] ?? ETIQUETA_ESTADO.draft;
                  return (
                    <li key={n.id} className="flex items-center gap-3 px-4 py-3">
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/admin/noticias/${n.id}`}
                          className="block truncate font-display text-sm font-semibold text-tinta hover:text-verde"
                        >
                          {n.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-tinta-400">
                          {tiempoRelativo(n.updated_at)} · {formatearNumero(n.views)} lecturas
                          {n.is_demo && ' · demo'}
                        </p>
                      </div>
                      <span className={`shrink-0 rounded-nota px-2 py-1 font-display text-[10px] font-bold uppercase ${e.clase}`}>
                        {e.texto}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        <div className="space-y-6">
          {/* Programadas */}
          <section>
            <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-verde">
              Próximas publicaciones
            </h2>
            <div className="rounded-nota border border-tinta-200 bg-white p-4">
              {(proximas.data ?? []).length === 0 ? (
                <p className="text-sm text-tinta-400">No hay noticias programadas.</p>
              ) : (
                <ul className="space-y-3">
                  {(proximas.data as Array<{ id: string; title: string; scheduled_at: string }>).map((n) => (
                    <li key={n.id}>
                      <Link href={`/admin/noticias/${n.id}`} className="block text-sm font-medium text-tinta hover:text-verde">
                        {n.title}
                      </Link>
                      <p className="text-xs text-tinta-400">{fechaCorta(n.scheduled_at)}</p>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-4 border-t border-tinta-100 pt-3">
                <BotonPublicarProgramadas />
              </div>
            </div>
          </section>

          {/* Más leídas */}
          <section>
            <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-verde">
              Más leídas (24 h)
            </h2>
            <div className="rounded-nota border border-tinta-200 bg-white p-4">
              {masLeidas.length === 0 ? (
                <p className="text-sm text-tinta-400">Aún no hay lecturas registradas.</p>
              ) : (
                <ol className="space-y-2.5">
                  {masLeidas.map((n, i) => (
                    <li key={n.id} className="flex gap-2.5 text-sm">
                      <span className="font-display font-extrabold text-oro">{i + 1}</span>
                      <div className="min-w-0">
                        <Link href={`/noticia/${n.slug}`} target="_blank" className="line-clamp-2 text-tinta hover:text-verde">
                          {n.title}
                        </Link>
                        <span className="text-xs text-tinta-400">{formatearNumero(Number(n.hits))} lecturas</span>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </section>
        </div>
      </div>

      <section className="mt-7 rounded-nota border border-tinta-200 bg-white p-5">
        <h2 className="font-display text-sm font-bold uppercase tracking-wide text-verde">
          Medición de audiencia
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-tinta-600">
          Las cifras de lectura que ves aquí las registra el propio portal en la base de datos. Para
          métricas completas de audiencia (usuarios, origen del tráfico, embudos), configura
          Google Analytics 4 o Google Tag Manager en{' '}
          <Link href="/admin/ajustes" className="font-semibold text-verde underline">
            Ajustes del sitio
          </Link>
          . Mientras no se configure, esos paneles no se muestran.
        </p>
      </section>
    </div>
  );
}
