import Link from 'next/link';
import Image from 'next/image';

export default function NoEncontrada() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-5 text-center">
      <Image
        src="/brand/logo-mundopaisa.webp"
        alt="Mundo Paisa"
        width={96}
        height={96}
        className="rounded-full"
      />
      <p className="mt-6 font-display text-6xl font-extrabold tracking-tight text-oro">404</p>
      <h1 className="mt-2 font-display text-2xl font-extrabold uppercase tracking-tight text-verde">
        No encontramos esta página
      </h1>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-tinta-600">
        Puede que la noticia haya cambiado de dirección o que el enlace esté incompleto.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="boton-primario">Ir a la portada</Link>
        <Link href="/buscar" className="boton-secundario">Buscar una noticia</Link>
      </div>
    </div>
  );
}
