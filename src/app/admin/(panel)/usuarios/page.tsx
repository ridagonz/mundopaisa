import { FormularioAccion } from '@/components/admin/FormularioAccion';
import { actualizarUsuario } from '@/app/admin/acciones';
import { exigirRol } from '@/lib/auth';
import { ETIQUETA_ROL } from '@/lib/roles';
import { createClient } from '@/lib/supabase/server';
import { fechaCorta } from '@/lib/utils';
import type { Profile } from '@/types/db';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Usuarios' };

export default async function PaginaUsuarios() {
  const yo = await exigirRol(['admin']);
  const supabase = await createClient();
  const { data } = await supabase.from('profiles').select('*').order('created_at');
  const usuarios = (data ?? []) as Profile[];

  return (
    <div>
      <header className="mb-5">
        <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-verde">
          Usuarios
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-tinta-600">
          Quién puede entrar al panel y qué puede hacer.
        </p>
      </header>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {[
          { rol: 'Administrador', texto: 'Acceso total: usuarios, ajustes, tokens de API y borrado definitivo.' },
          { rol: 'Editor', texto: 'Revisa, edita, aprueba y publica. Administra portada, categorías y publicidad.' },
          { rol: 'Redactor', texto: 'Crea y edita sus propios borradores y los envía a revisión. No publica.' },
        ].map((r) => (
          <div key={r.rol} className="rounded-nota border border-tinta-200 bg-white p-3">
            <p className="font-display text-xs font-bold uppercase tracking-wide text-verde">{r.rol}</p>
            <p className="mt-1 text-xs leading-relaxed text-tinta-600">{r.texto}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {usuarios.map((u) => (
          <div key={u.id} className="rounded-nota border border-tinta-200 bg-white p-4">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="font-display text-base font-extrabold text-verde">{u.full_name}</span>
              <span className="text-sm text-tinta-600">{u.email}</span>
              <span className="rounded-nota bg-tinta-100 px-2 py-0.5 font-display text-[10px] font-bold uppercase text-tinta-600">
                {ETIQUETA_ROL[u.role]}
              </span>
              {!u.is_active && (
                <span className="rounded-nota bg-urgente-100 px-2 py-0.5 font-display text-[10px] font-bold uppercase text-urgente-700">
                  Desactivado
                </span>
              )}
              {u.id === yo.id && (
                <span className="rounded-nota bg-oro-100 px-2 py-0.5 font-display text-[10px] font-bold uppercase text-oro-700">
                  Tú
                </span>
              )}
              <span className="ml-auto text-xs text-tinta-400">Alta: {fechaCorta(u.created_at)}</span>
            </div>

            <FormularioAccion accion={actualizarUsuario} textoBoton="Guardar">
              <input type="hidden" name="id" value={u.id} />
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="etiqueta-campo">Nombre</label>
                  <input name="full_name" defaultValue={u.full_name} className="campo" />
                </div>
                <div>
                  <label className="etiqueta-campo">Rol</label>
                  <select name="role" defaultValue={u.role} className="campo" disabled={u.id === yo.id}>
                    <option value="admin">Administrador</option>
                    <option value="editor">Editor</option>
                    <option value="redactor">Redactor</option>
                  </select>
                  {u.id === yo.id && (
                    <>
                      <input type="hidden" name="role" value={u.role} />
                      <p className="mt-1 text-xs text-tinta-400">No puedes cambiar tu propio rol.</p>
                    </>
                  )}
                </div>
                <label className="flex items-end gap-2 pb-2 text-sm text-tinta-700">
                  <input
                    type="checkbox"
                    name="is_active"
                    defaultChecked={u.is_active}
                    disabled={u.id === yo.id}
                    className="h-4 w-4 accent-[#0B3021]"
                  />
                  Cuenta activa
                  {u.id === yo.id && <input type="hidden" name="is_active" value="on" />}
                </label>
              </div>
              <div className="mt-3">
                <label className="etiqueta-campo">Biografía (aparece en la página de equipo)</label>
                <textarea name="bio" rows={2} defaultValue={u.bio ?? ''} className="campo resize-y" />
              </div>
            </FormularioAccion>
          </div>
        ))}
      </div>

      <section className="mt-6 rounded-nota border-l-4 border-verde bg-verde-50 p-4">
        <h2 className="font-display text-sm font-bold uppercase tracking-wide text-verde">
          Cómo dar de alta a alguien
        </h2>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-tinta-700">
          <li>
            Entra al panel de Supabase del proyecto → <strong>Authentication</strong> →{' '}
            <strong>Users</strong> → <em>Add user</em>, y crea la cuenta con correo y contraseña.
          </li>
          <li>
            La persona aparecerá aquí automáticamente con el rol <strong>Redactor</strong>.
          </li>
          <li>Cámbiale el rol en esta pantalla según lo que deba hacer.</li>
        </ol>
        <p className="mt-2 text-xs text-tinta-600">
          La creación de cuentas se hace en Supabase a propósito: así las contraseñas nunca pasan
          por el portal.
        </p>
      </section>
    </div>
  );
}
