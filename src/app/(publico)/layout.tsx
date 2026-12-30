import { Encabezado } from '@/components/publico/Encabezado';
import { BarraUltimaHora } from '@/components/publico/BarraUltimaHora';
import { PiePagina } from '@/components/publico/PiePagina';
import { categoriasMenu, ultimaHora } from '@/lib/queries';
import { obtenerAjustes } from '@/lib/site';

export default async function LayoutPublico({ children }: { children: React.ReactNode }) {
  const [categorias, titulares, ajustes] = await Promise.all([
    categoriasMenu(),
    ultimaHora(),
    obtenerAjustes(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[60] focus:rounded-nota focus:bg-verde focus:px-4 focus:py-2 focus:font-display focus:text-sm focus:font-bold focus:text-white"
      >
        Ir al contenido principal
      </a>

      <Encabezado categorias={categorias} ajustes={ajustes} />
      <BarraUltimaHora titulares={titulares} />

      <main id="contenido" className="flex-1">
        {children}
      </main>

      <PiePagina categorias={categorias} ajustes={ajustes} />
    </div>
  );
}
