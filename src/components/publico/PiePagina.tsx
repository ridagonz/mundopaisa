import Link from 'next/link';
import Image from 'next/image';
import { IconoInstagram, IconoFacebook, IconoTikTok, IconoYouTube, IconoX } from './Iconos';
import { PAGINAS_INSTITUCIONALES } from '@/lib/site';
import type { Category, SiteSettings } from '@/types/db';

export function PiePagina({
  categorias,
  ajustes,
}: {
  categorias: Category[];
  ajustes: SiteSettings;
}) {
  const anio = new Date().getFullYear();

  const redes = [
    { href: ajustes.instagram, Icono: IconoInstagram, nombre: 'Instagram' },
    { href: ajustes.facebook, Icono: IconoFacebook, nombre: 'Facebook' },
    { href: ajustes.tiktok, Icono: IconoTikTok, nombre: 'TikTok' },
    { href: ajustes.youtube, Icono: IconoYouTube, nombre: 'YouTube' },
    { href: ajustes.x, Icono: IconoX, nombre: 'X' },
  ].filter((r) => r.href);

  const mitad = Math.ceil(PAGINAS_INSTITUCIONALES.length / 2);

  return (
    <footer className="mt-14 border-t-4 border-oro bg-verde-900 text-white/75">
      <div className="contenedor-portal grid gap-10 py-12 lg:grid-cols-12">
        {/* Marca */}
        <div className="lg:col-span-4">
          <div className="flex items-center gap-3">
            <Image
              src="/brand/logo-mundopaisa.webp"
              alt="Mundo Paisa"
              width={64}
              height={64}
              className="rounded-full"
            />
            <div>
              <p className="font-display text-xl font-extrabold uppercase tracking-tight text-white">
                Mundo<span className="text-oro">Paisa</span>
              </p>
              <p className="font-display text-[11px] uppercase tracking-[0.12em] text-white/50">
                {ajustes.tagline}
              </p>
            </div>
          </div>

          <p className="mt-5 max-w-sm text-sm leading-relaxed">{ajustes.description}</p>

          {redes.length > 0 && (
            <div className="mt-6">
              <p className="mb-3 font-display text-[11px] font-bold uppercase tracking-[0.14em] text-oro">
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
                    className="flex h-10 w-10 items-center justify-center rounded-nota border border-white/15 text-white/80 transition-colors hover:border-oro hover:bg-oro hover:text-verde-900"
                  >
                    <Icono size={19} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Secciones */}
        <nav className="lg:col-span-3" aria-label="Secciones del portal">
          <p className="mb-4 font-display text-[11px] font-bold uppercase tracking-[0.14em] text-oro">
            Secciones
          </p>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm lg:grid-cols-1">
            {categorias.filter((c) => c.show_in_menu).map((c) => (
              <li key={c.id}>
                <Link href={`/${c.slug}`} className="transition-colors hover:text-oro">
                  {c.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/videos" className="transition-colors hover:text-oro">
                Videos
              </Link>
            </li>
          </ul>
        </nav>

        {/* Institucional */}
        <nav className="lg:col-span-5" aria-label="Información institucional">
          <p className="mb-4 font-display text-[11px] font-bold uppercase tracking-[0.14em] text-oro">
            El medio
          </p>
          <div className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            <ul className="space-y-2">
              {PAGINAS_INSTITUCIONALES.slice(0, mitad).map((p) => (
                <li key={p.slug}>
                  <Link href={`/institucional/${p.slug}`} className="transition-colors hover:text-oro">
                    {p.titulo}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="space-y-2">
              {PAGINAS_INSTITUCIONALES.slice(mitad).map((p) => (
                <li key={p.slug}>
                  <Link href={`/institucional/${p.slug}`} className="transition-colors hover:text-oro">
                    {p.titulo}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/rss.xml" className="transition-colors hover:text-oro">
                  Feed RSS
                </Link>
              </li>
            </ul>
          </div>

          {ajustes.contact_email && (
            <p className="mt-6 text-sm">
              Escríbenos a{' '}
              <a
                href={`mailto:${ajustes.contact_email}`}
                className="font-semibold text-oro underline underline-offset-2"
              >
                {ajustes.contact_email}
              </a>
            </p>
          )}
        </nav>
      </div>

      <div className="border-t border-white/10">
        <div className="contenedor-portal flex flex-col items-center justify-between gap-3 py-5 text-xs text-white/50 sm:flex-row">
          <p>
            © {anio} {ajustes.site_name}. Todos los derechos reservados.
          </p>
          <p className="flex items-center gap-2">
            <span>Medellín, Antioquia · Colombia</span>
            <span aria-hidden>·</span>
            <Link href="/admin" className="transition-colors hover:text-oro">
              Acceso redacción
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
