'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useActionState, useEffect, useState } from 'react';
import { EditorRico } from './EditorRico';
import { SubirImagen } from './SubirImagen';
import { guardarNoticia, type Resultado } from '@/app/admin/acciones';
import { PERMISOS } from '@/lib/roles';
import { cx, slugify, aInputLocal, textoPlano } from '@/lib/utils';
import type { Article, Category, Tag, UserRole, ArticleStatus } from '@/types/db';

type Props = {
  noticia?: Article & { tags?: Tag[] };
  categorias: Category[];
  rol: UserRole;
  autorPorDefecto: string;
};

const PESTANAS = [
  { id: 'contenido', texto: 'Contenido' },
  { id: 'multimedia', texto: 'Multimedia' },
  { id: 'seo', texto: 'SEO y fuentes' },
] as const;

export function EditorNoticia({ noticia, categorias, rol, autorPorDefecto }: Props) {
  const router = useRouter();
  const parametros = useSearchParams();
  const esNueva = !noticia;
  // Al crear, la página se reemplaza por la de edición: el aviso viaja en la URL.
  const [avisoCreacion, setAvisoCreacion] = useState(parametros.get('creada') === '1');

  const [estado, accion, pendiente] = useActionState<Resultado | null, FormData>(
    guardarNoticia,
    null
  );

  const [pestana, setPestana] = useState<(typeof PESTANAS)[number]['id']>('contenido');
  const [titulo, setTitulo] = useState(noticia?.title ?? '');
  const [slug, setSlug] = useState(noticia?.slug ?? '');
  const [slugTocado, setSlugTocado] = useState(Boolean(noticia?.slug));
  const [dek, setDek] = useState(noticia?.dek ?? '');
  const [cuerpo, setCuerpo] = useState(noticia?.body ?? '');
  const [portada, setPortada] = useState(noticia?.cover_url ?? '');
  const [estadoNoticia, setEstadoNoticia] = useState<ArticleStatus>(noticia?.status ?? 'draft');
  const [seoTitulo, setSeoTitulo] = useState(noticia?.seo_title ?? '');
  const [seoDescripcion, setSeoDescripcion] = useState(noticia?.seo_description ?? '');
  const [etiquetas, setEtiquetas] = useState((noticia?.tags ?? []).map((t) => t.name).join(', '));

  // El slug acompaña al titular mientras no se edite a mano
  useEffect(() => {
    if (!slugTocado) setSlug(slugify(titulo));
  }, [titulo, slugTocado]);

  // Tras crear, pasa a la URL de edición para no duplicar
  useEffect(() => {
    if (estado?.ok && esNueva && estado.id) {
      router.replace(`/admin/noticias/${estado.id}?creada=1`);
      router.refresh();
    }
  }, [estado, esNueva, router]);

  useEffect(() => {
    if (!avisoCreacion) return;
    const t = setTimeout(() => setAvisoCreacion(false), 6000);
    return () => clearTimeout(t);
  }, [avisoCreacion]);

  const puedePublicar = PERMISOS.publicar(rol);
  const descripcionAuto = seoDescripcion || dek || textoPlano(cuerpo, 160);

  return (
    <form action={accion}>
      {noticia && <input type="hidden" name="id" value={noticia.id} />}
      <input type="hidden" name="body" value={cuerpo} />
      <input type="hidden" name="cover_url" value={portada} />
      <input type="hidden" name="status" value={estadoNoticia} />

      {/* ---------- Barra de acciones ---------- */}
      <div className="sticky top-0 z-20 -mx-4 mb-5 flex flex-wrap items-center gap-3 border-b border-tinta-200 bg-tinta-50/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-lg font-extrabold uppercase tracking-tight text-verde">
            {esNueva ? 'Nueva noticia' : 'Editar noticia'}
          </h1>
          {!esNueva && noticia && (
            <p className="truncate text-xs text-tinta-400">
              /noticia/{noticia.slug}
              {noticia.is_demo && ' · contenido de demostración'}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!esNueva && noticia?.status === 'published' && (
            <Link href={`/noticia/${noticia.slug}`} target="_blank" className="boton-secundario">
              Ver publicada
            </Link>
          )}
          {!esNueva && noticia && noticia.status !== 'published' && (
            <Link href={`/admin/noticias/${noticia.id}/vista-previa`} target="_blank" className="boton-secundario">
              Previsualizar
            </Link>
          )}

          <button
            type="submit"
            disabled={pendiente}
            onClick={() => setEstadoNoticia(puedePublicar ? 'draft' : 'draft')}
            className="boton-secundario"
          >
            Guardar borrador
          </button>

          {!puedePublicar && (
            <button
              type="submit"
              disabled={pendiente}
              onClick={() => setEstadoNoticia('review')}
              className="boton-primario"
            >
              Enviar a revisión
            </button>
          )}

          {puedePublicar && (
            <button
              type="submit"
              disabled={pendiente}
              onClick={() => setEstadoNoticia('published')}
              className="boton-primario"
            >
              {pendiente ? 'Guardando…' : 'Publicar ahora'}
            </button>
          )}
        </div>
      </div>

      {avisoCreacion && !estado && (
        <p role="status" className="mb-4 rounded-nota bg-verde-100 px-4 py-2.5 text-sm font-medium text-verde-700">
          Noticia creada. Ya puedes seguir editándola aquí.
        </p>
      )}

      {estado && (
        <p
          role="status"
          className={cx(
            'mb-4 rounded-nota px-4 py-2.5 text-sm font-medium',
            estado.ok ? 'bg-verde-100 text-verde-700' : 'bg-urgente-100 text-urgente-700'
          )}
        >
          {estado.mensaje}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* ---------- Columna principal ---------- */}
        <div className="lg:col-span-8">
          {/* Pestañas */}
          <div className="mb-4 flex gap-1 border-b border-tinta-200">
            {PESTANAS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPestana(p.id)}
                className={cx(
                  '-mb-px border-b-2 px-3 py-2 font-display text-sm font-bold transition-colors',
                  pestana === p.id
                    ? 'border-verde text-verde'
                    : 'border-transparent text-tinta-400 hover:text-tinta-600'
                )}
              >
                {p.texto}
              </button>
            ))}
          </div>

          {/* --- Contenido --- */}
          <div className={pestana === 'contenido' ? 'space-y-4' : 'hidden'}>
            <div>
              <label htmlFor="title" className="etiqueta-campo">Titular *</label>
              <textarea
                id="title"
                name="title"
                required
                rows={2}
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Un titular claro, directo y sin adjetivos de más"
                className="campo resize-y font-display text-xl font-bold leading-tight"
              />
              <p className="mt-1 text-xs text-tinta-400">{titulo.length} caracteres</p>
            </div>

            <div>
              <label htmlFor="dek" className="etiqueta-campo">Entradilla</label>
              <textarea
                id="dek"
                name="dek"
                rows={3}
                value={dek}
                onChange={(e) => setDek(e.target.value)}
                placeholder="Una o dos frases que amplían el titular y responden qué pasó."
                className="campo resize-y font-serif text-base"
              />
            </div>

            <div>
              <label className="etiqueta-campo">Cuerpo de la noticia *</label>
              <EditorRico valor={cuerpo} onChange={setCuerpo} />
            </div>
          </div>

          {/* --- Multimedia --- */}
          <div className={pestana === 'multimedia' ? 'space-y-4' : 'hidden'}>
            <SubirImagen
              valor={portada}
              onChange={setPortada}
              etiqueta="Imagen destacada"
              ayuda="Proporción recomendada 16:9, mínimo 1200 px de ancho."
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cover_alt" className="etiqueta-campo">Texto alternativo</label>
                <input
                  id="cover_alt"
                  name="cover_alt"
                  defaultValue={noticia?.cover_alt ?? ''}
                  placeholder="Describe la imagen para quien no puede verla"
                  className="campo"
                />
              </div>
              <div>
                <label htmlFor="cover_credit" className="etiqueta-campo">Crédito de la foto *</label>
                <input
                  id="cover_credit"
                  name="cover_credit"
                  defaultValue={noticia?.cover_credit ?? ''}
                  placeholder="Autor o agencia"
                  className="campo"
                />
              </div>
            </div>

            <div className="rounded-nota border border-tinta-200 p-4">
              <p className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-verde">
                Video
              </p>
              <label htmlFor="video_url" className="etiqueta-campo">
                Enlace de YouTube, TikTok, Instagram o Facebook
              </label>
              <input
                id="video_url"
                name="video_url"
                type="url"
                defaultValue={noticia?.video_url ?? ''}
                placeholder="https://www.youtube.com/watch?v=…"
                className="campo"
              />
              <label className="mt-3 flex items-center gap-2 text-sm text-tinta-700">
                <input
                  type="checkbox"
                  name="video_vertical"
                  defaultChecked={noticia?.video_vertical ?? false}
                  className="h-4 w-4 accent-[#0B3021]"
                />
                Formato vertical 9:16 (aparece en la sección Videos)
              </label>
            </div>
          </div>

          {/* --- SEO --- */}
          <div className={pestana === 'seo' ? 'space-y-4' : 'hidden'}>
            <div>
              <label htmlFor="slug" className="etiqueta-campo">URL de la noticia</label>
              <div className="flex items-center">
                <span className="rounded-l-nota border border-r-0 border-tinta-200 bg-tinta-50 px-2 py-2 text-xs text-tinta-400">
                  /noticia/
                </span>
                <input
                  id="slug"
                  name="slug"
                  value={slug}
                  onChange={(e) => {
                    setSlugTocado(true);
                    setSlug(slugify(e.target.value));
                  }}
                  className="campo rounded-l-none"
                />
              </div>
              <p className="mt-1 text-xs text-tinta-400">
                Una vez publicada, cambiar la URL rompe los enlaces compartidos.
              </p>
            </div>

            <div>
              <label htmlFor="seo_title" className="etiqueta-campo">Metatítulo</label>
              <input
                id="seo_title"
                name="seo_title"
                value={seoTitulo}
                onChange={(e) => setSeoTitulo(e.target.value)}
                placeholder={titulo || 'Si lo dejas vacío se usa el titular'}
                maxLength={70}
                className="campo"
              />
              <p className="mt-1 text-xs text-tinta-400">
                {(seoTitulo || titulo).length}/60 caracteres recomendados
              </p>
            </div>

            <div>
              <label htmlFor="seo_description" className="etiqueta-campo">Metadescripción</label>
              <textarea
                id="seo_description"
                name="seo_description"
                rows={3}
                value={seoDescripcion}
                onChange={(e) => setSeoDescripcion(e.target.value)}
                placeholder="Si la dejas vacía se usa la entradilla."
                maxLength={200}
                className="campo resize-y"
              />
              <p className="mt-1 text-xs text-tinta-400">
                {descripcionAuto.length}/155 caracteres recomendados
              </p>
            </div>

            {/* Vista previa en Google */}
            <div className="rounded-nota border border-tinta-200 bg-white p-4">
              <p className="mb-2 font-display text-[11px] font-bold uppercase tracking-wider text-tinta-400">
                Así se vería en Google
              </p>
              <p className="text-xs text-[#4d5156]">mundopaisa.co › noticia › {slug || '…'}</p>
              <p className="mt-0.5 text-lg leading-snug text-[#1a0dab]">
                {(seoTitulo || titulo || 'Titular de la noticia').slice(0, 60)}
              </p>
              <p className="mt-0.5 text-sm leading-snug text-[#4d5156]">
                {descripcionAuto.slice(0, 155) || 'Descripción de la noticia…'}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="source_name" className="etiqueta-campo">Nombre de la fuente</label>
                <input
                  id="source_name"
                  name="source_name"
                  defaultValue={noticia?.source_name ?? ''}
                  placeholder="Alcaldía de Medellín, EFE, etc."
                  className="campo"
                />
              </div>
              <div>
                <label htmlFor="source_url" className="etiqueta-campo">Enlace a la fuente original</label>
                <input
                  id="source_url"
                  name="source_url"
                  type="url"
                  defaultValue={noticia?.source_url ?? ''}
                  className="campo"
                />
              </div>
            </div>

            <div>
              <label htmlFor="canonical_url" className="etiqueta-campo">URL canónica (opcional)</label>
              <input
                id="canonical_url"
                name="canonical_url"
                type="url"
                defaultValue={noticia?.canonical_url ?? ''}
                placeholder="Solo si esta noticia se publicó primero en otro sitio"
                className="campo"
              />
            </div>

            <div>
              <label htmlFor="corrections" className="etiqueta-campo">Nota de corrección</label>
              <textarea
                id="corrections"
                name="corrections"
                rows={3}
                defaultValue={noticia?.corrections ?? ''}
                placeholder="Si se corrigió un dato después de publicar, explícalo aquí. Aparece al pie de la noticia."
                className="campo resize-y"
              />
            </div>
          </div>
        </div>

        {/* ---------- Columna lateral ---------- */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-nota border border-tinta-200 bg-white p-4">
            <p className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-verde">
              Publicación
            </p>

            <label htmlFor="estado-visual" className="etiqueta-campo">Estado</label>
            <select
              id="estado-visual"
              value={estadoNoticia}
              onChange={(e) => setEstadoNoticia(e.target.value as ArticleStatus)}
              className="campo"
            >
              <option value="draft">Borrador</option>
              <option value="review">En revisión</option>
              {puedePublicar && <option value="scheduled">Programada</option>}
              {puedePublicar && <option value="published">Publicada</option>}
              {puedePublicar && <option value="archived">Archivada</option>}
            </select>

            {estadoNoticia === 'scheduled' && (
              <div className="mt-3">
                <label htmlFor="scheduled_at" className="etiqueta-campo">
                  Fecha y hora de publicación
                </label>
                <input
                  id="scheduled_at"
                  name="scheduled_at"
                  type="datetime-local"
                  defaultValue={aInputLocal(noticia?.scheduled_at ?? null)}
                  className="campo"
                />
                <p className="mt-1 text-xs text-tinta-400">Hora de Colombia (America/Bogota).</p>
              </div>
            )}

            {estadoNoticia === 'published' && (
              <div className="mt-3">
                <label htmlFor="published_at" className="etiqueta-campo">
                  Fecha de publicación
                </label>
                <input
                  id="published_at"
                  name="published_at"
                  type="datetime-local"
                  defaultValue={aInputLocal(noticia?.published_at ?? null)}
                  className="campo"
                />
                <p className="mt-1 text-xs text-tinta-400">
                  Vacío = ahora mismo.
                </p>
              </div>
            )}

            {!puedePublicar && (
              <p className="mt-3 rounded-nota bg-oro-50 px-3 py-2 text-xs text-oro-700">
                Como redactor puedes guardar borradores y enviarlos a revisión. La publicación la
                hace un editor.
              </p>
            )}
          </div>

          <div className="rounded-nota border border-tinta-200 bg-white p-4">
            <p className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-verde">
              Clasificación
            </p>

            <label htmlFor="category_id" className="etiqueta-campo">Sección</label>
            <select
              id="category_id"
              name="category_id"
              defaultValue={noticia?.category_id ?? ''}
              className="campo"
            >
              <option value="">Sin sección</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <div className="mt-3">
              <label htmlFor="tags" className="etiqueta-campo">Etiquetas</label>
              <input
                id="tags"
                name="tags"
                value={etiquetas}
                onChange={(e) => setEtiquetas(e.target.value)}
                placeholder="Medellín, movilidad, Metro"
                className="campo"
              />
              <p className="mt-1 text-xs text-tinta-400">Sepáralas con comas. Máximo 12.</p>
            </div>

            <div className="mt-3">
              <label htmlFor="author_name" className="etiqueta-campo">Firma</label>
              <input
                id="author_name"
                name="author_name"
                defaultValue={noticia?.author_name ?? autorPorDefecto}
                className="campo"
              />
            </div>
          </div>

          <div className="space-y-2.5 rounded-nota border border-tinta-200 bg-white p-4">
            <p className="mb-1 font-display text-sm font-bold uppercase tracking-wide text-verde">
              Marcas
            </p>
            <label className="flex items-center gap-2 text-sm text-tinta-700">
              <input
                type="checkbox"
                name="is_breaking"
                defaultChecked={noticia?.is_breaking ?? false}
                className="h-4 w-4 accent-[#C8102E]"
              />
              Última hora
            </label>
            <label className="flex items-center gap-2 text-sm text-tinta-700">
              <input
                type="checkbox"
                name="is_sponsored"
                defaultChecked={noticia?.is_sponsored ?? false}
                className="h-4 w-4 accent-[#C89F4B]"
              />
              Contenido patrocinado
            </label>
          </div>

          {noticia?.ai_generated && (
            <div className="rounded-nota border-l-4 border-verde bg-verde-50 p-4">
              <p className="font-display text-xs font-bold uppercase tracking-wide text-verde">
                Borrador asistido por IA
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-tinta-700">
                Verifica datos, cifras y declaraciones contra la fuente original antes de publicar.
              </p>
            </div>
          )}
        </aside>
      </div>
    </form>
  );
}
