export type NewsCategory = 'announcement' | 'event' | 'academic' | 'admission' | 'other';

export interface NewsAuthor {
  id?: number;
  full_name: string;
  email?: string;
  avatar_url?: string;
}

export interface RelatedNewsItem {
  id: number;
  title: string;
  slug: string;
  image_url?: string;
  summary?: string;
  published_at?: string;
}

/**
 * News Model
 * 
 * Represents news article from backend API
 */
export interface News {
  id: number;
  title: string;
  slug?: string;
  category: NewsCategory;
  summary?: string;
  content?: string;
  thumbnail_url?: string;
  cover_image_url?: string;
  author?: string | NewsAuthor;
  published_at?: string;
  created_at?: string;
  updated_at?: string;
  view_count?: number;
  is_featured?: boolean;
  tags?: string[];
}

export interface NewsPagination {
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

/**
 * News List Response
 */
export interface NewsListResponse {
  news: News[];
  pagination: NewsPagination;
}
