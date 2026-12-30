/** Permisos de los tokens de API. Sin dependencias de servidor. */
export const SCOPES = [
  { valor: 'articles:read', texto: 'Leer noticias' },
  { valor: 'articles:write', texto: 'Crear y editar noticias' },
  { valor: 'articles:publish', texto: 'Publicar y programar' },
  { valor: 'categories:read', texto: 'Leer categorías' },
  { valor: 'ai:ingest', texto: 'Crear borradores con IA desde enlace o texto' },
];
