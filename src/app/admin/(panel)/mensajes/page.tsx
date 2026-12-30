import { BotonAccion } from '@/components/admin/FormularioAccion';
import { marcarMensajeLeido } from '@/app/admin/acciones';
import { exigirSesion } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { fechaLarga } from '@/lib/utils';
import type { InboxMessage } from '@/types/db';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Buzón' };

const TIPO: Record<string, { texto: string; clase: string }> = {
  tip: { texto: 'Envío de noticia', clase: 'bg-oro-100 text-oro-700' },
  pauta: { texto: 'Comercial', clase: 'bg-verde-100 text-verde-700' },
  contacto: { texto: 'Contacto', clase: 'bg-tinta-100 text-tinta-600' },
};

export default async function PaginaMensajes() {
  await exigirSesion();
  const supabase = await createClient();
  const { data } = await supabase
    .from('inbox_messages')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  const mensajes = (data ?? []) as InboxMessage[];
  const sinLeer = mensajes.filter((m) => !m.is_read).length;

  return (
    <div>
      <header className="mb-5">
        <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-verde">
          Buzón
        </h1>
        <p className="mt-1 text-sm text-tinta-600">
          {mensajes.length} mensajes · {sinLeer} sin leer
        </p>
      </header>

      {mensajes.length === 0 ? (
        <p className="rounded-nota border border-dashed border-tinta-200 p-12 text-center text-sm text-tinta-400">
          No hay mensajes todavía.
        </p>
      ) : (
        <div className="space-y-3">
          {mensajes.map((m) => {
            const t = TIPO[m.kind] ?? TIPO.contacto;
            return (
              <article
                key={m.id}
                className={`rounded-nota border bg-white p-4 ${
                  m.is_read ? 'border-tinta-200' : 'border-oro'
                }`}
              >
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className={`rounded-nota px-2 py-0.5 font-display text-[10px] font-bold uppercase ${t.clase}`}>
                    {t.texto}
                  </span>
                  <span className="font-display text-sm font-bold text-tinta">{m.name}</span>
                  <a href={`mailto:${m.email}`} className="text-sm text-verde underline">
                    {m.email}
                  </a>
                  {m.phone && <span className="text-sm text-tinta-600">· {m.phone}</span>}
                  <span className="ml-auto text-xs text-tinta-400">{fechaLarga(m.created_at)}</span>
                </div>

                {m.subject && (
                  <p className="font-display text-sm font-semibold text-tinta-800">{m.subject}</p>
                )}
                <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-tinta-700">
                  {m.message}
                </p>

                <div className="mt-3 flex gap-2 border-t border-tinta-100 pt-3">
                  <BotonAccion
                    accion={async () => {
                      'use server';
                      return marcarMensajeLeido(m.id, !m.is_read);
                    }}
                    texto={m.is_read ? 'Marcar sin leer' : 'Marcar leído'}
                  />
                  <a href={`mailto:${m.email}`} className="boton-secundario">
                    Responder
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
