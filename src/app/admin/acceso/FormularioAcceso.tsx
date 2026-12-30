'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export function FormularioAcceso({ redirigir }: { redirigir?: string }) {
  const router = useRouter();
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setCargando(true);
    setError(null);

    const supabase = createClient();
    const { error: fallo } = await supabase.auth.signInWithPassword({
      email: correo.trim(),
      password: clave,
    });

    if (fallo) {
      setError(
        fallo.message.includes('Invalid login')
          ? 'Correo o contraseña incorrectos.'
          : `No se pudo iniciar sesión: ${fallo.message}`
      );
      setCargando(false);
      return;
    }

    router.push(redirigir && redirigir.startsWith('/admin') ? redirigir : '/admin');
    router.refresh();
  }

  return (
    <form onSubmit={entrar} className="space-y-4">
      <div>
        <label htmlFor="correo" className="etiqueta-campo">Correo electrónico</label>
        <input
          id="correo"
          type="email"
          required
          autoComplete="email"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          className="campo"
          placeholder="redaccion@mundopaisa.co"
        />
      </div>

      <div>
        <label htmlFor="clave" className="etiqueta-campo">Contraseña</label>
        <input
          id="clave"
          type="password"
          required
          autoComplete="current-password"
          value={clave}
          onChange={(e) => setClave(e.target.value)}
          className="campo"
        />
      </div>

      {error && (
        <p role="alert" className="rounded-nota bg-urgente-100 px-3 py-2 text-sm text-urgente-700">
          {error}
        </p>
      )}

      <button type="submit" disabled={cargando} className="boton-primario w-full">
        {cargando ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  );
}
