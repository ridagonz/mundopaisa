'use client';

import { useState } from 'react';

const ETIQUETAS: Record<string, { titulo: string; boton: string; ayuda: string }> = {
  tip: {
    titulo: 'Envíanos tu información',
    boton: 'Enviar noticia',
    ayuda: 'Cuéntanos qué pasó, dónde y cuándo. Si tienes fotos o videos, indícalo y te contactamos.',
  },
  pauta: {
    titulo: 'Solicita información comercial',
    boton: 'Solicitar propuesta',
    ayuda: 'Déjanos tus datos y el equipo comercial te enviará las tarifas y formatos disponibles.',
  },
  contacto: {
    titulo: 'Escríbenos',
    boton: 'Enviar mensaje',
    ayuda: 'Respondemos en días hábiles.',
  },
};

export function FormularioContacto({ tipo = 'contacto' }: { tipo?: 'contacto' | 'tip' | 'pauta' }) {
  const [estado, setEstado] = useState<'inicial' | 'enviando' | 'ok' | 'error'>('inicial');
  const [mensajeError, setMensajeError] = useState('');
  const t = ETIQUETAS[tipo] ?? ETIQUETAS.contacto;

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    setEstado('enviando');
    setMensajeError('');

    try {
      const r = await fetch('/api/contacto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: tipo,
          name: datos.get('name'),
          email: datos.get('email'),
          phone: datos.get('phone'),
          subject: datos.get('subject'),
          message: datos.get('message'),
          website: datos.get('website'), // trampa antispam
        }),
      });

      if (!r.ok) {
        const info = (await r.json().catch(() => ({}))) as { error?: string };
        throw new Error(info.error ?? 'No se pudo enviar');
      }
      setEstado('ok');
      e.currentTarget.reset();
    } catch (err) {
      setEstado('error');
      setMensajeError(err instanceof Error ? err.message : 'No se pudo enviar el mensaje.');
    }
  }

  if (estado === 'ok') {
    return (
      <div className="rounded-nota border-l-4 border-verde bg-verde-50 px-5 py-6">
        <p className="font-display text-lg font-extrabold text-verde">Mensaje recibido</p>
        <p className="mt-2 text-sm leading-relaxed text-tinta-700">
          Gracias por escribir a Mundo Paisa. La redacción revisa cada mensaje; si tu información es
          publicable, te contactaremos.
        </p>
        <button type="button" onClick={() => setEstado('inicial')} className="boton-secundario mt-4">
          Enviar otro mensaje
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="rounded-nota border border-tinta-200 p-5 sm:p-6">
      <h2 className="font-display text-xl font-extrabold uppercase tracking-tight text-verde">
        {t.titulo}
      </h2>
      <p className="mt-1 text-sm text-tinta-600">{t.ayuda}</p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="etiqueta-campo">Nombre *</label>
          <input id="name" name="name" required maxLength={120} className="campo" />
        </div>
        <div>
          <label htmlFor="email" className="etiqueta-campo">Correo *</label>
          <input id="email" name="email" type="email" required maxLength={160} className="campo" />
        </div>
        <div>
          <label htmlFor="phone" className="etiqueta-campo">Teléfono o WhatsApp</label>
          <input id="phone" name="phone" maxLength={40} className="campo" />
        </div>
        <div>
          <label htmlFor="subject" className="etiqueta-campo">Asunto</label>
          <input id="subject" name="subject" maxLength={160} className="campo" />
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="message" className="etiqueta-campo">Mensaje *</label>
        <textarea id="message" name="message" required rows={6} maxLength={4000} className="campo resize-y" />
      </div>

      {/* Campo trampa: invisible para personas, atractivo para robots */}
      <div className="absolute left-[-9999px]" aria-hidden>
        <label htmlFor="website">No completar</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {estado === 'error' && (
        <p role="alert" className="mt-4 text-sm font-medium text-urgente">
          {mensajeError}
        </p>
      )}

      <p className="mt-4 text-xs leading-relaxed text-tinta-400">
        Al enviar aceptas nuestra{' '}
        <a href="/institucional/tratamiento-de-datos" className="underline">
          política de tratamiento de datos personales
        </a>
        .
      </p>

      <button type="submit" disabled={estado === 'enviando'} className="boton-primario mt-4">
        {estado === 'enviando' ? 'Enviando…' : t.boton}
      </button>
    </form>
  );
}
