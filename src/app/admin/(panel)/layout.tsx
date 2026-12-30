import type { Metadata } from 'next';
import { exigirSesion } from '@/lib/auth';
import { NavegacionAdmin } from '@/components/admin/NavegacionAdmin';

export const metadata: Metadata = {
  title: { default: 'Panel', template: '%s · Panel Mundo Paisa' },
  robots: { index: false, follow: false },
};

export default async function LayoutPanel({ children }: { children: React.ReactNode }) {
  const perfil = await exigirSesion();

  return (
    <div className="min-h-screen bg-tinta-50">
      <NavegacionAdmin perfil={perfil} />
      <div className="lg:pl-[246px]">
        <main className="mx-auto w-full max-w-[1180px] px-4 py-6 sm:px-6 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
