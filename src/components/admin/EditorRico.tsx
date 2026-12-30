'use client';

import { useEditor, EditorContent, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { useCallback, useEffect } from 'react';
import { cx } from '@/lib/utils';

/** Barra de herramientas del editor. */
function Boton({
  activo,
  onClick,
  titulo,
  children,
}: {
  activo?: boolean;
  onClick: () => void;
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      title={titulo}
      aria-label={titulo}
      aria-pressed={activo}
      className={cx(
        'flex h-8 min-w-8 items-center justify-center rounded px-2 font-display text-xs font-bold transition-colors',
        activo ? 'bg-verde text-white' : 'text-tinta-600 hover:bg-tinta-100'
      )}
    >
      {children}
    </button>
  );
}

function Barra({ editor }: { editor: Editor }) {
  const ponerEnlace = useCallback(() => {
    const previo = editor.getAttributes('link').href as string | undefined;
    const url = window.prompt('Dirección del enlace (deja vacío para quitarlo):', previo ?? 'https://');
    if (url === null) return;
    if (url === '' || url === 'https://') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }, [editor]);

  const ponerImagen = useCallback(() => {
    const url = window.prompt('URL de la imagen:');
    if (!url) return;
    const alt = window.prompt('Texto alternativo (describe la imagen):') ?? '';
    editor.chain().focus().setImage({ src: url, alt }).run();
  }, [editor]);

  return (
    <div className="flex flex-wrap items-center gap-0.5 border-b border-tinta-200 bg-tinta-50 p-1.5">
      <Boton titulo="Negrita" activo={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}>
        <strong>B</strong>
      </Boton>
      <Boton titulo="Cursiva" activo={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()}>
        <em>I</em>
      </Boton>
      <Boton titulo="Subrayado" activo={editor.isActive('underline')} onClick={() => editor.chain().focus().toggleUnderline().run()}>
        <u>U</u>
      </Boton>

      <span className="mx-1 h-5 w-px bg-tinta-200" />

      <Boton titulo="Intertítulo" activo={editor.isActive('heading', { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
        H2
      </Boton>
      <Boton titulo="Subtítulo" activo={editor.isActive('heading', { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
        H3
      </Boton>
      <Boton titulo="Párrafo" activo={editor.isActive('paragraph')} onClick={() => editor.chain().focus().setParagraph().run()}>
        ¶
      </Boton>

      <span className="mx-1 h-5 w-px bg-tinta-200" />

      <Boton titulo="Lista con viñetas" activo={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()}>
        • Lista
      </Boton>
      <Boton titulo="Lista numerada" activo={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
        1. Lista
      </Boton>
      <Boton titulo="Cita destacada" activo={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
        ❝
      </Boton>

      <span className="mx-1 h-5 w-px bg-tinta-200" />

      <Boton titulo="Insertar enlace" activo={editor.isActive('link')} onClick={ponerEnlace}>
        Enlace
      </Boton>
      <Boton titulo="Insertar imagen" onClick={ponerImagen}>
        Imagen
      </Boton>
      <Boton titulo="Línea separadora" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
        —
      </Boton>

      <span className="mx-1 h-5 w-px bg-tinta-200" />

      <Boton titulo="Quitar formato" onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}>
        Limpiar
      </Boton>
      <Boton titulo="Deshacer" onClick={() => editor.chain().focus().undo().run()}>
        ↶
      </Boton>
      <Boton titulo="Rehacer" onClick={() => editor.chain().focus().redo().run()}>
        ↷
      </Boton>
    </div>
  );
}

export function EditorRico({
  valor,
  onChange,
  placeholder = 'Escribe aquí el cuerpo de la noticia…',
}: {
  valor: string;
  onChange: (html: string) => void;
  placeholder?: string;
}) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: {
          openOnClick: false,
          autolink: true,
          HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' },
        },
      }),
      Image.configure({ HTMLAttributes: { loading: 'lazy' } }),
    ],
    content: valor || '',
    editorProps: {
      attributes: {
        class:
          'cuerpo-noticia min-h-[380px] max-w-none px-4 py-4 focus:outline-none [&_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]',
        'data-placeholder': placeholder,
      },
    },
    onUpdate: ({ editor: e }) => onChange(e.getHTML()),
  });

  // Sincroniza cuando el contenido llega de fuera (por ejemplo, del importador con IA)
  useEffect(() => {
    if (!editor) return;
    if (valor && valor !== editor.getHTML()) {
      editor.commands.setContent(valor, { emitUpdate: false });
    }
  }, [valor, editor]);

  if (!editor) {
    return (
      <div className="rounded-nota border border-tinta-200">
        <div className="h-11 border-b border-tinta-200 bg-tinta-50" />
        <div className="min-h-[380px] animate-pulse bg-white" />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-nota border border-tinta-200 bg-white focus-within:border-verde">
      <Barra editor={editor} />
      <EditorContent editor={editor} />
      <div className="border-t border-tinta-100 bg-tinta-50 px-4 py-1.5 text-right font-display text-[11px] text-tinta-400">
        {editor.storage.characterCount?.words?.() ?? editor.getText().split(/\s+/).filter(Boolean).length}{' '}
        palabras
      </div>
    </div>
  );
}
