import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { FormularioAcceso } from './FormularioAcceso';

export const metadata: Metadata = {
  title: 'Acceso a la redacción',
  robots: { index: false, follow: false },
};

export default async function PaginaAcceso({
  searchParams,
}: {
  searchParams: Promise<{ redirigir?: string; error?: string }>;
}) {
  const { redirigir, error } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-verde-900 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <Image
            src="/brand/logo-mundopaisa.webp"
            alt="Mundo Paisa"
            width={84}
            height={84}
            priority
            className="rounded-full"
          />
          <h1 className="mt-4 font-display text-2xl font-extrabold uppercase tracking-tight text-white">
            Panel de redacción
          </h1>
          <p className="mt-1 font-display text-[11px] uppercase tracking-[0.14em] text-oro">
            Mundo Paisa
          </p>
        </div>

        <div className="rounded-nota bg-white p-6 shadow-barra">
          {error === 'inactivo' && (
            <p role="alert" className="mb-4 rounded-nota bg-urgente-100 px-3 py-2 text-sm text-urgente-700">
              Tu cuenta está desactivada. Contacta al administrador del medio.
            </p>
          )}
          <FormularioAcceso redirigir={redirigir} />
        </div>

        <p className="mt-6 text-center text-xs text-white/50">
          <Link href="/" className="transition-colors hover:text-oro">
            ← Volver al portal
          </Link>
        </p>
      </div>
    </div>
  );
}
