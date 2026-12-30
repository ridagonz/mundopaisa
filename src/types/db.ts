/**
 * Tipos de dominio de MUNDO PAISA.
 * Reflejan el esquema de supabase/migrations.
 * Para regenerarlos desde la base: npx supabase gen types typescript --project-id <ref>
 */

export type UserRole = 'admin' | 'editor' | 'redactor';

export type ArticleStatus = 'draft' | 'review' | 'scheduled' | 'published' | 'archived';

export type AdSlot =
  | 'header_top'
  | 'below_carousel'
  | 'sidebar_top'
  | 'sidebar_sticky'
  | 'between_blocks_1'
  | 'between_blocks_2'
  | 'article_inline'
  | 'article_bottom'
  | 'footer';

export type HomeBlockType =
  | 'latest'
  | 'most_read'
  | 'lead_plus_four'
  | 'grid'
  | 'video'
  | 'social';

export interface Profile {
  id: string;
  email: string | null;
  full_name: string;
  role: UserRole;
  avatar_url: string | null;
  bio: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  color: string;
  position: number;
  show_in_menu: boolean;
  is_active: boolean;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  created_at?: string;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  dek: string | null;
  body: string;
  category_id: string | null;
  author_id: string | null;
  author_name: string;
  status: ArticleStatus;
  published_at: string | null;
  scheduled_at: string | null;
  cover_url: string | null;
  cover_alt: string | null;
  cover_credit: string | null;
  reading_minutes: number;
  is_breaking: boolean;
  is_sponsored: boolean;
  is_demo: boolean;
  ai_generated: boolean;
  views: number;
  seo_title: string | null;
  seo_description: string | null;
  canonical_url: string | null;
  source_name: string | null;
  source_url: string | null;
  video_url: string | null;
  video_vertical: boolean;
  corrections: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

/** Noticia con su categoría resuelta — forma que consume el front público. */
export interface ArticleCard {
  id: string;
  title: string;
  slug: string;
  dek: string | null;
  cover_url: string | null;
  cover_alt: string | null;
  cover_credit: string | null;
  published_at: string | null;
  reading_minutes: number;
  is_breaking: boolean;
  is_sponsored: boolean;
  is_demo: boolean;
  video_url: string | null;
  video_vertical: boolean;
  author_name: string;
  views: number;
  category: Pick<Category, 'name' | 'slug' | 'color'> | null;
}

export interface ArticleFull extends Article {
  category: Category | null;
  tags: Tag[];
}

export interface BreakingItem {
  id: string;
  text: string;
  article_id: string | null;
  url: string | null;
  position: number;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
}

export interface HomeBlock {
  id: string;
  key: string;
  title: string;
  type: HomeBlockType | string;
  category_id: string | null;
  position: number;
  is_active: boolean;
  settings: Record<string, unknown>;
  updated_at: string;
}

export interface Ad {
  id: string;
  name: string;
  slot: AdSlot;
  image_url: string | null;
  html: string | null;
  link_url: string | null;
  alt: string | null;
  start_at: string | null;
  end_at: string | null;
  is_active: boolean;
  impressions: number;
  clicks: number;
}

export interface MediaItem {
  id: string;
  path: string;
  url: string;
  mime: string | null;
  width: number | null;
  height: number | null;
  size_bytes: number | null;
  alt: string | null;
  credit: string | null;
  created_at: string;
}

export interface SitePage {
  id: string;
  slug: string;
  title: string;
  body: string;
  seo_title: string | null;
  seo_description: string | null;
  is_active: boolean;
  position: number;
  updated_at: string;
}

export interface ApiToken {
  id: string;
  name: string;
  token_prefix: string;
  scopes: string[];
  is_active: boolean;
  last_used_at: string | null;
  created_at: string;
}

export interface Revision {
  id: string;
  article_id: string;
  editor_name: string | null;
  action: string;
  snapshot: Record<string, unknown>;
  created_at: string;
}

export interface InboxMessage {
  id: string;
  kind: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}

/** Ajustes públicos del sitio, editables desde /admin/ajustes */
export interface SiteSettings {
  site_name: string;
  tagline: string;
  description: string;
  contact_email: string;
  whatsapp: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  youtube: string;
  x: string;
  ga4_id: string;
  gtm_id: string;
  adsense_client: string;
  show_demo_badge: boolean;
}

/** Columnas que el front público selecciona para una tarjeta. */
export const ARTICLE_CARD_COLUMNS =
  'id,title,slug,dek,cover_url,cover_alt,cover_credit,published_at,reading_minutes,is_breaking,is_sponsored,is_demo,video_url,video_vertical,author_name,views,category:categories(name,slug,color)';
