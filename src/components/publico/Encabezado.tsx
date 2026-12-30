'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Logo } from '@/components/marca/Logo';
import { BotonCompartir } from './BotonCompartir';
import {
  IconoBuscar, IconoMenu, IconoCerrar,
  IconoInstagram, IconoFacebook, IconoTikTok,
} from './Iconos';
import { cx, ZONA_HORARIA } from '@/lib/utils';
import type { Category, SiteSettings } from '@/types/db';

function fechaDeHoy() {
  const f = new Intl.DateTimeFormat('es-CO', {
    timeZone: ZONA_HORARIA, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).format(new Date());
  return f.charAt(0).toUpperCase() + f.slice(1);
}

export function Encabezado({
  categorias,
  ajustes,
}: {
  categorias: Category[];
  ajustes: SiteSettings;
}) {
  const [compacto, setCompacto] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [buscadorAbierto, setBuscadorAbierto] = useState(false);
  const [consulta, setConsulta] = useState('');
  const [hoy, setHoy] = useState('');
  const router = useRouter();
  const ruta = usePathname();
  const campoBusqueda = useRef<HTMLInputElement>(null);

  useEffect(() => setHoy(fechaDeHoy()), []);

  // Encabezado compacto al desplazarse
  useEffect(() => {
    let ticking = false;
    const alDesplazar = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setCompacto(window.scrollY > 140);
        ticking = false;
      });
    };
    window.addEventListener('scroll', alDesplazar, { passive: true });
    return () => window.removeEventListener('scroll', alDesplazar);
  }, []);

  useEffect(() => {
    setMenuAbierto(false);
    setBuscadorAbierto(false);
  }, [ruta]);

  useEffect(() => {
    document.body.style.overflow = menuAbierto ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuAbierto]);

  useEffect(() => {
    if (buscadorAbierto) campoBusqueda.current?.focus();
  }, [buscadorAbierto]);

  const enMenu = categorias.filter((c) => c.show_in_menu);

  function buscar(e: React.FormEvent) {
    e.preventDefault();
    const q = consulta.trim();
    if (q.length < 2) return;
    router.push(`/buscar?q=${encodeURIComponent(q)}`);
    setBuscadorAbierto(false);
    setMenuAbierto(false);
  }

  const redes = [
    { href: ajustes.instagram, Icono: IconoInstagram, nombre: 'Instagram' },
    { href: ajustes.facebook, Icono: IconoFacebook, nombre: 'Facebook' },
    { href: ajustes.tiktok, Icono: IconoTikTok, nombre: 'TikTok' },
  ].filter((r) => r.href);

  return (
    <>
      {/* ---------- Franja superior ---------- */}
      <div className="hidden bg-verde-900 text-white/70 lg:block">
        <div className="contenedor-portal flex h-9 items-center justify-between text-[12px]">
          <span className="font-medium">{hoy || '\u00A0'}</span>
          <div className="flex items-center gap-4">
            {redes.map(({ href, Icono, nombre }) => (
              <a
                key={nombre}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={nombre}
                className="transition-colors hover:text-oro"
              >
                <Icono size={16} />
              </a>
            ))}
            <span className="h-4 w-px bg-white/20" />
            <Link href="/institucional/envianos-una-noticia" className="transition-colors hover:text-oro">
              Envíanos una noticia
            </Link>
            <Link href="/institucional/pauta-con-nosotros" className="transition-colors hover:text-oro">
              Pauta con nosotros
            </Link>
          </div>
        </div>
      </div>

      {/* ---------- Cabecera principal ---------- */}
      <header className="border-b border-tinta-100 bg-white">
        <div className="contenedor-portal flex items-center justify-between gap-4 py-4 lg:py-5">
          <button
            type="button"
            onClick={() => setMenuAbierto(true)}
            aria-label="Abrir menú"
            className="-ml-2 flex h-10 w-10 items-center justify-center rounded-nota text-verde lg:hidden"
          >
            <IconoMenu size={24} />
          </button>

          <Logo tamano={58} />

          <div className="flex items-center gap-2">
            <form onSubmit={buscar} className="hidden items-center lg:flex">
              <label htmlFor="buscar-escritorio" className="sr-only">
                Buscar noticias
              </label>
              <input
                id="buscar-escritorio"
                type="search"
                value={consulta}
                onChange={(e) => setConsulta(e.target.value)}
                placeholder="Buscar noticias…"
                className="h-10 w-56 rounded-l-nota border border-r-0 border-tinta-200 px-3 text-sm outline-none transition focus:border-verde"
              />
              <button
                type="submit"
                aria-label="Buscar"
                className="flex h-10 w-11 items-center justify-center rounded-r-nota bg-verde text-white transition-colors hover:bg-verde-600"
              >
                <IconoBuscar size={18} />
              </button>
            </form>

            <button
              type="button"
              onClick={() => setBuscadorAbierto((v) => !v)}
              aria-label="Buscar"
              className="flex h-10 w-10 items-center justify-center rounded-nota text-verde lg:hidden"
            >
              <IconoBuscar size={21} />
            </button>

            <div className="hidden lg:block">
              <BotonCompartir
                variante="icono"
                className="!text-verde hover:!bg-verde-50"
              />
            </div>
          </div>
        </div>

        {buscadorAbierto && (
          <form onSubmit={buscar} className="contenedor-portal pb-4 lg:hidden">
            <div className="flex">
              <label htmlFor="buscar-movil" className="sr-only">Buscar noticias</label>
              <input
                id="buscar-movil"
                ref={campoBusqueda}
                type="search"
                value={consulta}
                onChange={(e) => setConsulta(e.target.value)}
                placeholder="Buscar noticias…"
                className="h-11 flex-1 rounded-l-nota border border-r-0 border-tinta-200 px-3 text-base outline-none focus:border-verde"
              />
              <button type="submit" className="flex h-11 w-12 items-center justify-center rounded-r-nota bg-verde text-white">
                <IconoBuscar size={19} />
              </button>
            </div>
          </form>
        )}
      </header>

      {/* ---------- Navegación de categorías ---------- */}
      <nav className="hidden bg-verde lg:block" aria-label="Secciones">
        <div className="contenedor-portal">
          <ul className="flex items-stretch gap-0 overflow-x-auto sin-barra">
            <li>
              <Link
                href="/"
                className={cx(
                  'flex h-11 items-center px-3 font-display text-[13px] font-bold uppercase tracking-wide text-white/90 transition-colors hover:bg-verde-700 hover:text-oro',
                  ruta === '/' && 'bg-verde-700 text-oro'
                )}
              >
                Inicio
              </Link>
            </li>
            {enMenu.map((c) => {
              const activa = ruta === `/${c.slug}`;
              return (
                <li key={c.id}>
                  <Link
                    href={`/${c.slug}`}
                    className={cx(
                      'flex h-11 items-center whitespace-nowrap px-3 font-display text-[13px] font-bold uppercase tracking-wide text-white/90 transition-colors hover:bg-verde-700 hover:text-oro',
                      activa && 'bg-verde-700 text-oro'
                    )}
                  >
                    {c.name}
                  </Link>
                </li>
              );
            })}
            <li className="ml-auto">
              <Link
                href="/videos"
                className={cx(
                  'flex h-11 items-center gap-1.5 whitespace-nowrap bg-oro px-4 font-display text-[13px] font-extrabold uppercase tracking-wide text-verde-900 transition-colors hover:bg-oro-300',
                  ruta === '/videos' && 'bg-oro-300'
                )}
              >
                Videos
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      {/* ---------- Cabecera compacta fija ---------- */}
      <div
        className={cx(
          'fixed inset-x-0 top-0 z-40 border-b border-verde-700 bg-verde shadow-barra transition-transform duration-200',
          compacto ? 'translate-y-0' : '-translate-y-full'
        )}
        aria-hidden={!compacto}
      >
        <div className="contenedor-portal flex h-14 items-center gap-3">
          <button
            type="button"
            onClick={() => setMenuAbierto(true)}
            aria-label="Abrir menú"
            className="flex h-9 w-9 items-center justify-center rounded-nota text-white lg:hidden"
            tabIndex={compacto ? 0 : -1}
          >
            <IconoMenu size={22} />
          </button>

          <Link href="/" className="flex shrink-0 items-center gap-2" tabIndex={compacto ? 0 : -1}>
            <Image
              src="/brand/logo-mundopaisa.webp"
              alt="Mundo Paisa"
              width={34}
              height={34}
              className="rounded-full ring-1 ring-white/20"
            />
            <span className="font-display text-base font-extrabold uppercase tracking-tight text-white">
              Mundo<span className="text-oro">Paisa</span>
            </span>
          </Link>

          <ul className="hidden flex-1 items-center gap-0 overflow-hidden lg:flex">
            {enMenu.slice(0, 8).map((c) => (
              <li key={c.id}>
                <Link
                  href={`/${c.slug}`}
                  tabIndex={compacto ? 0 : -1}
                  className="whitespace-nowrap px-2.5 font-display text-xs font-bold uppercase tracking-wide text-white/80 transition-colors hover:text-oro"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>

          <div className="ml-auto flex items-center gap-1">
            <Link
              href="/buscar"
              aria-label="Buscar"
              tabIndex={compacto ? 0 : -1}
              className="flex h-9 w-9 items-center justify-center rounded-nota text-white/90 transition-colors hover:bg-white/10 hover:text-oro"
            >
              <IconoBuscar size={18} />
            </Link>
            <BotonCompartir variante="icono" />
          </div>
        </div>
      </div>

      {/* ---------- Menú lateral móvil ---------- */}
      {menuAbierto && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setMenuAbierto(false)}
            className="absolute inset-0 bg-verde-900/60"
          />
          <div className="absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-tinta-100 px-4 py-4">
              <Logo tamano={42} compacto />
              <button
                type="button"
                onClick={() => setMenuAbierto(false)}
                aria-label="Cerrar menú"
                className="flex h-10 w-10 items-center justify-center rounded-nota text-tinta-600"
              >
                <IconoCerrar size={22} />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto py-2" aria-label="Secciones">
              <Link href="/" className="block border-b border-tinta-50 px-5 py-3.5 font-display text-sm font-bold uppercase tracking-wide text-verde">
                Inicio
              </Link>
              {enMenu.map((c) => (
                <Link
                  key={c.id}
                  href={`/${c.slug}`}
                  className="block border-b border-tinta-50 px-5 py-3.5 font-display text-sm font-bold uppercase tracking-wide text-tinta-800 transition-colors hover:bg-verde-50 hover:text-verde"
                >
                  {c.name}
                </Link>
              ))}
              <Link href="/videos" className="block border-b border-tinta-50 bg-oro-50 px-5 py-3.5 font-display text-sm font-extrabold uppercase tracking-wide text-oro-700">
                Videos
              </Link>
            </nav>

            <div className="border-t border-tinta-100 px-5 py-4">
              <p className="mb-3 font-display text-xs font-bold uppercase tracking-wider text-tinta-400">
                Síguenos
              </p>
              <div className="flex gap-2">
                {redes.map(({ href, Icono, nombre }) => (
                  <a
                    key={nombre}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={nombre}
                    className="flex h-10 w-10 items-center justify-center rounded-nota bg-verde text-white"
                  >
                    <Icono size={19} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
