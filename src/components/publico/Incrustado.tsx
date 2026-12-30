import { idYouTube, plataformaVideo } from '@/lib/utils';

/**
 * Incrusta video de YouTube, TikTok, Instagram o Facebook mediante sus
 * reproductores oficiales. Si la plataforma no es reconocida, se muestra
 * un enlace en lugar de simular una incrustación.
 */
export function Incrustado({
  url,
  vertical = false,
  titulo,
}: {
  url: string;
  vertical?: boolean;
  titulo?: string;
}) {
  const plataforma = plataformaVideo(url);
  const proporcion = vertical ? 'aspect-[9/16] max-w-[380px] mx-auto' : 'aspect-video';

  if (plataforma === 'youtube') {
    const id = idYouTube(url);
    if (!id) return <EnlaceExterno url={url} />;
    return (
      <div className={`relative w-full overflow-hidden rounded-nota bg-black ${proporcion}`}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
          title={titulo ?? 'Video de YouTube'}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    );
  }

  if (plataforma === 'tiktok') {
    const id = url.match(/\/video\/(\d+)/)?.[1];
    if (!id) return <EnlaceExterno url={url} />;
    return (
      <div className="mx-auto w-full max-w-[340px]">
        <iframe
          src={`https://www.tiktok.com/embed/v2/${id}`}
          title={titulo ?? 'Video de TikTok'}
          allow="encrypted-media"
          loading="lazy"
          className="h-[600px] w-full rounded-nota border-0"
        />
      </div>
    );
  }

  if (plataforma === 'instagram') {
    const limpia = url.split('?')[0].replace(/\/$/, '');
    return (
      <div className="mx-auto w-full max-w-[400px]">
        <iframe
          src={`${limpia}/embed`}
          title={titulo ?? 'Publicación de Instagram'}
          loading="lazy"
          scrolling="no"
          className="h-[560px] w-full rounded-nota border border-tinta-100"
        />
      </div>
    );
  }

  if (plataforma === 'facebook') {
    return (
      <div className={`relative w-full overflow-hidden rounded-nota bg-black ${proporcion}`}>
        <iframe
          src={`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false`}
          title={titulo ?? 'Video de Facebook'}
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    );
  }

  if (plataforma === 'archivo') {
    return (
      <video
        controls
        playsInline
        preload="metadata"
        className={`w-full rounded-nota bg-black ${vertical ? 'mx-auto max-w-[380px]' : ''}`}
      >
        <source src={url} />
        Tu navegador no puede reproducir este video.
      </video>
    );
  }

  return <EnlaceExterno url={url} />;
}

function EnlaceExterno({ url }: { url: string }) {
  return (
    <p className="rounded-nota border border-tinta-200 bg-tinta-50 p-4 text-sm">
      Este video está alojado en una plataforma que no permite incrustación directa.{' '}
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-verde underline"
      >
        Ver el video en su sitio original
      </a>
      .
    </p>
  );
}
