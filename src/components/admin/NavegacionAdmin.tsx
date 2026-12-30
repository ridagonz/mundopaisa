'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { ETIQUETA_ROL } from '@/lib/roles';
import { IconoMenu, IconoCerrar } from '@/components/publico/Iconos';
import { cx } from '@/lib/utils';
import type { Profile } from '@/types/db';

type Enlace = { href: string; texto: string; soloRoles?: Array<Profile['role']> };

const GRUPOS: Array<{ titulo: string; enlaces: Enlace[] }> = [
  {
    titulo: 'Redacción',
    enlaces: [
      { href: '/admin', texto: 'Resumen' },
      { href: '/admin/noticias', texto: 'Noticias' },
      { href: '/admin/noticias/nueva', texto: 'Crear noticia' },
      { href: '/admin/importar', texto: 'Crear desde un enlace' },
      { href: '/admin/medios', texto: 'Imágenes y videos' },
    ],
  },
  {
    titulo: 'Portada',
    enlaces: [
      { href: '/admin/carrusel', texto: 'Carrusel principal', soloRoles: ['admin', 'editor'] },
      { href: '/admin/ultima-hora', texto: 'Última hora', soloRoles: ['admin', 'editor'] },
      { href: '/admin/bloques', texto: 'Bloques del home', soloRoles: ['admin', 'editor'] },
      { href: '/admin/categorias', texto: 'Categorías', soloRoles: ['admin', 'editor'] },
    ],
  },
  {
    titulo: 'Negocio',
    enlaces: [
      { href: '/admin/publicidad', texto: 'Publicidad', soloRoles: ['admin', 'editor'] },
      { href: '/admin/mensajes', texto: 'Buzón' },
    ],
  },
  {
    titulo: 'Configuración',
    enlaces: [
      { href: '/admin/paginas', texto: 'Páginas del medio', soloRoles: ['admin', 'editor'] },
      { href: '/admin/usuarios', texto: 'Usuarios', soloRoles: ['admin'] },
      { href: '/admin/api', texto: 'API y n8n', soloRoles: ['admin'] },
      { href: '/admin/ajustes', texto: 'Ajustes del sitio', soloRoles: ['admin'] },
    ],
  },
];

export function NavegacionAdmin({ perfil }: { perfil: Profile }) {
  const ruta = usePathname();
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);

  async function salir() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/admin/acceso');
    router.refresh();
  }

  const activo = (href: string) =>
    href === '/admin' ? ruta === '/admin' : ruta === href || ruta.startsWith(`${href}/`);

  const contenido = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 border-b border-white/10 px-4 py-4">
        <Image
          src="/brand/logo-mundopaisa.webp"
          alt=""
          width={36}
          height={36}
          className="rounded-full"
        />
        <div className="min-w-0">
          <p className="font-display text-sm font-extrabold uppercase tracking-tight text-white">
            Mundo<span className="text-oro">Paisa</span>
          </p>
          <p className="font-display text-[10px] uppercase tracking-[0.12em] text-white/40">Panel</p>
        </div>
        <button
          type="button"
          onClick={() => setAbierto(false)}
          className="ml-auto text-white/60 lg:hidden"
          aria-label="Cerrar menú"
        >
          <IconoCerrar size={20} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Secciones del panel">
        {GRUPOS.map((grupo) => {
          const visibles = grupo.enlaces.filter(
            (e) => !e.soloRoles || e.soloRoles.includes(perfil.role)
          );
          if (!visibles.length) return null;

          return (
            <div key={grupo.titulo} className="mb-5">
              <p className="mb-1.5 px-2 font-display text-[10px] font-bold uppercase tracking-[0.14em] text-oro/70">
                {grupo.titulo}
              </p>
              <ul className="space-y-0.5">
                {visibles.map((e) => (
                  <li key={e.href}>
                    <Link
                      href={e.href}
                      onClick={() => setAbierto(false)}
                      className={cx(
                        'block rounded-nota px-2.5 py-2 text-sm transition-colors',
                        activo(e.href)
                          ? 'bg-oro font-semibold text-verde-900'
                          : 'text-white/75 hover:bg-white/10 hover:text-white'
                      )}
                    >
                      {e.texto}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="mb-2 px-1">
          <p className="truncate font-display text-sm font-semibold text-white">{perfil.full_name}</p>
          <p className="font-display text-[10px] uppercase tracking-wider text-oro">
            {ETIQUETA_ROL[perfil.role]}
          </p>
        </div>
        <div className="flex gap-1.5">
          <Link
            href="/"
            target="_blank"
            className="flex-1 rounded-nota border border-white/15 px-2 py-1.5 text-center font-display text-[11px] font-semibold text-white/70 transition-colors hover:border-oro hover:text-oro"
          >
            Ver portal
          </Link>
          <button
            type="button"
            onClick={salir}
            className="flex-1 rounded-nota border border-white/15 px-2 py-1.5 font-display text-[11px] font-semibold text-white/70 transition-colors hover:border-urgente hover:text-urgente"
          >
            Salir
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Barra superior móvil */}
      <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-tinta-200 bg-white px-4 py-3 lg:hidden">
        <button type="button" onClick={() => setAbierto(true)} aria-label="Abrir menú" className="text-verde">
          <IconoMenu size={22} />
        </button>
        <span className="font-display text-sm font-extrabold uppercase tracking-tight text-verde">
          Panel Mundo Paisa
        </span>
      </div>

      {/* Barra lateral fija en escritorio */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[246px] bg-verde-900 lg:block">
        {contenido}
      </aside>

      {/* Cajón móvil */}
      {abierto && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Cerrar"
            onClick={() => setAbierto(false)}
            className="absolute inset-0 bg-black/50"
          />
          <aside className="absolute inset-y-0 left-0 w-[270px] bg-verde-900">{contenido}</aside>
        </div>
      )}
    </>
  );
}
