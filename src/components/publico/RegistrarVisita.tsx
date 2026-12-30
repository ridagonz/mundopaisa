'use client';

import { useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

/**
 * Suma una visita a la noticia. Una sola vez por sesión del navegador,
 * para que "lo más leído" no se infle al recargar.
 */
export function RegistrarVisita({ articuloId }: { articuloId: string }) {
  useEffect(() => {
    const clave = `mp_visto_${articuloId}`;
    try {
      if (sessionStorage.getItem(clave)) return;
      sessionStorage.setItem(clave, '1');
    } catch {
      /* almacenamiento bloqueado: se registra igual */
    }

    const temporizador = setTimeout(() => {
      const supabase = createClient();
      supabase
        .rpc('register_article_view', { p_article_id: articuloId })
        .then(() => undefined);
    }, 2500); // solo cuenta si el lector permanece en la página

    return () => clearTimeout(temporizador);
  }, [articuloId]);

  return null;
}
