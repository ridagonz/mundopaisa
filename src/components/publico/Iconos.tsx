/** Iconografía propia, en trazo uniforme. Sin librerías externas. */

type Props = { className?: string; size?: number };

const base = (size = 20) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  xmlns: 'http://www.w3.org/2000/svg',
  'aria-hidden': true as const,
});

export const IconoBuscar = ({ className, size }: Props) => (
  <svg {...base(size)} className={className}>
    <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
    <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const IconoCompartir = ({ className, size }: Props) => (
  <svg {...base(size)} className={className}>
    <path
      d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M12 15V3m0 0L8 7m4-4 4 4"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const IconoMenu = ({ className, size }: Props) => (
  <svg {...base(size)} className={className}>
    <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const IconoCerrar = ({ className, size }: Props) => (
  <svg {...base(size)} className={className}>
    <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const IconoFlechaIzq = ({ className, size }: Props) => (
  <svg {...base(size)} className={className}>
    <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconoFlechaDer = ({ className, size }: Props) => (
  <svg {...base(size)} className={className}>
    <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconoPausa = ({ className, size }: Props) => (
  <svg {...base(size)} className={className}>
    <rect x="7" y="5" width="3.5" height="14" rx="1" fill="currentColor" />
    <rect x="13.5" y="5" width="3.5" height="14" rx="1" fill="currentColor" />
  </svg>
);

export const IconoReproducir = ({ className, size }: Props) => (
  <svg {...base(size)} className={className}>
    <path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" />
  </svg>
);

export const IconoReloj = ({ className, size }: Props) => (
  <svg {...base(size)} className={className}>
    <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 7.5V12l3 1.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const IconoEnlace = ({ className, size }: Props) => (
  <svg {...base(size)} className={className}>
    <path
      d="M10 13a4 4 0 0 0 5.66 0l2.83-2.83a4 4 0 1 0-5.66-5.66L11.5 5.84M14 11a4 4 0 0 0-5.66 0L5.5 13.84a4 4 0 1 0 5.66 5.66L12.5 18.1"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
  </svg>
);

export const IconoWhatsApp = ({ className, size }: Props) => (
  <svg {...base(size)} className={className}>
    <path
      d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="M9 8.6c.3-.6.6-.6.9-.6h.6c.2 0 .4 0 .6.5l.7 1.6c.1.3 0 .5-.1.7l-.4.5c-.1.2-.2.3 0 .6.5.8 1.2 1.4 2 1.8.3.1.5.1.6 0l.5-.6c.2-.2.4-.2.6-.1l1.5.8c.3.1.4.3.4.5 0 .8-.6 1.5-1.4 1.6-.6.1-1.3 0-3.1-.9-1.9-1-3.1-2.9-3.2-3.1-.1-.2-.8-1.1-.8-2.1 0-1 .5-1.5.6-1.7Z"
      fill="currentColor"
    />
  </svg>
);

export const IconoFacebook = ({ className, size }: Props) => (
  <svg {...base(size)} className={className}>
    <path
      d="M14.5 8.5h2V5.8h-2.2C12.4 5.8 11 7.1 11 9.1v1.6H9V13h2v6h2.6v-6h2.1l.4-2.3h-2.5V9.4c0-.6.3-.9.9-.9Z"
      fill="currentColor"
    />
  </svg>
);

export const IconoInstagram = ({ className, size }: Props) => (
  <svg {...base(size)} className={className}>
    <rect x="4" y="4" width="16" height="16" rx="4.5" stroke="currentColor" strokeWidth="1.9" />
    <circle cx="12" cy="12" r="3.6" stroke="currentColor" strokeWidth="1.9" />
    <circle cx="16.8" cy="7.2" r="1.1" fill="currentColor" />
  </svg>
);

export const IconoTikTok = ({ className, size }: Props) => (
  <svg {...base(size)} className={className}>
    <path
      d="M14.2 4h2.1c.2 1.6 1.2 2.9 2.9 3.1v2.1c-1.1 0-2.1-.3-3-.9v4.9a4.6 4.6 0 1 1-4.6-4.6c.2 0 .5 0 .7.1v2.2a2.4 2.4 0 1 0 1.9 2.3V4Z"
      fill="currentColor"
    />
  </svg>
);

export const IconoX = ({ className, size }: Props) => (
  <svg {...base(size)} className={className}>
    <path d="M5 5l14 14M19 5 5 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const IconoTelegram = ({ className, size }: Props) => (
  <svg {...base(size)} className={className}>
    <path d="m20 5-15 6 4 1.5L19.5 7l-7.8 7.5.3 4 2.2-2.8 3.6 2.6L20 5Z" fill="currentColor" />
  </svg>
);

export const IconoYouTube = ({ className, size }: Props) => (
  <svg {...base(size)} className={className}>
    <rect x="3" y="6" width="18" height="12" rx="3.5" stroke="currentColor" strokeWidth="1.9" />
    <path d="M11 9.8v4.4l3.6-2.2-3.6-2.2Z" fill="currentColor" />
  </svg>
);

export const IconoVideo = ({ className, size }: Props) => (
  <svg {...base(size)} className={className}>
    <rect x="3" y="6" width="13" height="12" rx="2.5" stroke="currentColor" strokeWidth="1.9" />
    <path d="m16.5 11 4.5-3v8l-4.5-3v-2Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
  </svg>
);

export const IconoRayo = ({ className, size }: Props) => (
  <svg {...base(size)} className={className}>
    <path d="M13 2 4.5 13H11l-1 9 8.5-11H12l1-9Z" fill="currentColor" />
  </svg>
);
