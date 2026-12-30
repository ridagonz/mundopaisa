import type { UserRole } from '@/types/db';

/** Etiquetas y permisos de rol. Sin dependencias de servidor: se usa en cliente y servidor. */
export const ETIQUETA_ROL: Record<UserRole, string> = {
  admin: 'Administrador',
  editor: 'Editor',
  redactor: 'Redactor',
};

export const PERMISOS = {
  /** Puede publicar, despublicar y archivar. */
  publicar: (rol: UserRole) => rol === 'admin' || rol === 'editor',
  /** Puede administrar categorías, bloques, carrusel y publicidad. */
  configurar: (rol: UserRole) => rol === 'admin' || rol === 'editor',
  /** Solo el administrador gestiona usuarios, ajustes y tokens de API. */
  administrar: (rol: UserRole) => rol === 'admin',
  /** Puede eliminar definitivamente. */
  eliminar: (rol: UserRole) => rol === 'admin',
};
