/**
 * News Model
 * 
 * Represents news article from backend API
 */
export interface News {
  id: number;
  title: string;
  content: string;
  category: 'announcement' | 'event' | 'academic' | 'admission' | 'other';
  author_id: number;
  published_at: Date;
  image_url?: string;
  views: number;
  created_at: Date;
  updated_at: Date;
  
  // Relations
  author?: {
    id: number;
    full_name: string;
    email: string;
  };
}

/**
 * News List Response
 */
export interface NewsListResponse {
  news: News[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}
