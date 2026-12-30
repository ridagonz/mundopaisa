'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { slugify } from '@/lib/utils';

/**
 * Sube una imagen al bucket "media" de Supabase y devuelve su URL pública.
 * El registro queda también en la tabla media para la galería.
 */
export function SubirImagen({
  valor,
  onChange,
  etiqueta = 'Imagen destacada',
  ayuda,
}: {
  valor: string;
  onChange: (url: string) => void;
  etiqueta?: string;
  ayuda?: string;
}) {
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const entrada = useRef<HTMLInputElement>(null);

  async function subir(archivo: File) {
    setError(null);

    if (archivo.size > 10 * 1024 * 1024) {
      setError('La imagen supera los 10 MB. Compáctala antes de subirla.');
      return;
    }
    if (!archivo.type.startsWith('image/')) {
      setError('El archivo no es una imagen.');
      return;
    }

    setSubiendo(true);
    try {
      const supabase = createClient();
      const extension = archivo.name.split('.').pop()?.toLowerCase() || 'jpg';
      const base = slugify(archivo.name.replace(/\.[^.]+$/, '')) || 'imagen';
      const fecha = new Date();
      const ruta = `noticias/${fecha.getFullYear()}/${String(fecha.getMonth() + 1).padStart(2, '0')}/${Date.now()}-${base}.${extension}`;

      const { error: fallo } = await supabase.storage
        .from('media')
        .upload(ruta, archivo, { cacheControl: '31536000', upsert: false });

      if (fallo) throw new Error(fallo.message);

      const { data } = supabase.storage.from('media').getPublicUrl(ruta);
      const url = data.publicUrl;

      await supabase.from('media').insert({
        path: ruta,
        url,
        mime: archivo.type,
        size_bytes: archivo.size,
      });

      onChange(url);
    } catch (e) {
      setError(
        e instanceof Error
          ? `No se pudo subir: ${e.message}`
          : 'No se pudo subir la imagen.'
      );
    } finally {
      setSubiendo(false);
    }
  }

  return (
    <div>
      <label className="etiqueta-campo">{etiqueta}</label>

      {valor ? (
        <div className="relative overflow-hidden rounded-nota border border-tinta-200">
          <div className="relative aspect-[16/9] w-full bg-tinta-100">
            <Image src={valor} alt="" fill sizes="520px" className="object-cover" unoptimized />
          </div>
          <div className="flex items-center gap-2 border-t border-tinta-200 bg-tinta-50 p-2">
            <button
              type="button"
              onClick={() => entrada.current?.click()}
              className="rounded-nota px-2 py-1 font-display text-[11px] font-bold text-verde hover:bg-verde-50"
            >
              Reemplazar
            </button>
            <button
              type="button"
              onClick={() => onChange('')}
              className="rounded-nota px-2 py-1 font-display text-[11px] font-bold text-urgente hover:bg-urgente-100"
            >
              Quitar
            </button>
            <span className="ml-auto truncate text-[10px] text-tinta-400" title={valor}>
              {valor.split('/').pop()}
            </span>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => entrada.current?.click()}
          disabled={subiendo}
          className="flex h-32 w-full flex-col items-center justify-center gap-1 rounded-nota border-2 border-dashed border-tinta-200 text-sm text-tinta-400 transition-colors hover:border-verde hover:text-verde"
        >
          {subiendo ? (
            <span className="font-display font-semibold">Subiendo…</span>
          ) : (
            <>
              <span className="font-display font-semibold">Subir imagen</span>
              <span className="text-xs">JPG, PNG o WebP · hasta 10 MB</span>
            </>
          )}
        </button>
      )}

      <div className="mt-2">
        <input
          type="url"
          value={valor}
          onChange={(e) => onChange(e.target.value)}
          placeholder="…o pega aquí la URL de una imagen"
          className="campo text-xs"
        />
      </div>

      {ayuda && <p className="mt-1 text-xs text-tinta-400">{ayuda}</p>}
      {error && <p className="mt-1 text-xs font-medium text-urgente">{error}</p>}

      <input
        ref={entrada}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) subir(f);
          e.target.value = '';
        }}
      />
    </div>
  );
}
