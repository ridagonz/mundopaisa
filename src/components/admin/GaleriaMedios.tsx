'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { fechaCorta, slugify } from '@/lib/utils';
import type { MediaItem } from '@/types/db';

export function GaleriaMedios({ medios }: { medios: MediaItem[] }) {
  const router = useRouter();
  const entrada = useRef<HTMLInputElement>(null);
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiado, setCopiado] = useState<string | null>(null);

  async function subir(archivos: FileList) {
    setSubiendo(true);
    setError(null);
    const supabase = createClient();

    for (const archivo of Array.from(archivos)) {
      if (archivo.size > 25 * 1024 * 1024) {
        setError(`«${archivo.name}» supera los 25 MB.`);
        continue;
      }
      const extension = archivo.name.split('.').pop()?.toLowerCase() || 'bin';
      const base = slugify(archivo.name.replace(/\.[^.]+$/, '')) || 'archivo';
      const f = new Date();
      const ruta = `biblioteca/${f.getFullYear()}/${String(f.getMonth() + 1).padStart(2, '0')}/${Date.now()}-${base}.${extension}`;

      const { error: fallo } = await supabase.storage
        .from('media')
        .upload(ruta, archivo, { cacheControl: '31536000' });

      if (fallo) {
        setError(`No se pudo subir «${archivo.name}»: ${fallo.message}`);
        continue;
      }

      const { data } = supabase.storage.from('media').getPublicUrl(ruta);
      await supabase.from('media').insert({
        path: ruta,
        url: data.publicUrl,
        mime: archivo.type,
        size_bytes: archivo.size,
      });
    }

    setSubiendo(false);
    router.refresh();
  }

  async function eliminar(m: MediaItem) {
    if (!confirm('¿Eliminar este archivo? Dejará de verse en las noticias que lo usen.')) return;
    const supabase = createClient();
    await supabase.storage.from('media').remove([m.path]);
    await supabase.from('media').delete().eq('id', m.id);
    router.refresh();
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => entrada.current?.click()}
          disabled={subiendo}
          className="boton-primario"
        >
          {subiendo ? 'Subiendo…' : 'Subir archivos'}
        </button>
        <span className="text-xs text-tinta-400">
          JPG, PNG, WebP, AVIF, GIF, MP4 o WebM · hasta 25 MB por archivo
        </span>
        <input
          ref={entrada}
          type="file"
          multiple
          accept="image/*,video/mp4,video/webm"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) subir(e.target.files);
            e.target.value = '';
          }}
        />
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-nota bg-urgente-100 px-3 py-2 text-sm text-urgente-700">
          {error}
        </p>
      )}

      {medios.length === 0 ? (
        <p className="rounded-nota border border-dashed border-tinta-200 p-12 text-center text-sm text-tinta-400">
          Todavía no hay archivos subidos.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {medios.map((m) => {
            const esVideo = m.mime?.startsWith('video/');
            return (
              <figure key={m.id} className="overflow-hidden rounded-nota border border-tinta-200 bg-white">
                <div className="relative aspect-[4/3] bg-tinta-100">
                  {esVideo ? (
                    <div className="flex h-full items-center justify-center font-display text-xs font-bold uppercase text-tinta-400">
                      Video
                    </div>
                  ) : (
                    <Image src={m.url} alt={m.alt ?? ''} fill sizes="280px" className="object-cover" unoptimized />
                  )}
                </div>
                <figcaption className="p-2">
                  <p className="truncate text-[11px] text-tinta-600" title={m.path}>
                    {m.path.split('/').pop()}
                  </p>
                  <p className="text-[10px] text-tinta-400">
                    {fechaCorta(m.created_at)}
                    {m.size_bytes ? ` · ${Math.round(m.size_bytes / 1024)} KB` : ''}
                  </p>
                  <div className="mt-1.5 flex gap-1">
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(m.url);
                        setCopiado(m.id);
                        setTimeout(() => setCopiado(null), 2000);
                      }}
                      className="flex-1 rounded-nota bg-verde px-1.5 py-1 font-display text-[10px] font-bold text-white"
                    >
                      {copiado === m.id ? '¡Copiado!' : 'Copiar URL'}
                    </button>
                    <button
                      type="button"
                      onClick={() => eliminar(m)}
                      className="rounded-nota border border-tinta-200 px-1.5 py-1 font-display text-[10px] font-bold text-urgente"
                    >
                      Borrar
                    </button>
                  </div>
                </figcaption>
              </figure>
            );
          })}
        </div>
      )}
    </div>
  );
}
