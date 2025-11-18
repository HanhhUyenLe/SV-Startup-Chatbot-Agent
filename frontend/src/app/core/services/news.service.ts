import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { ApiResponse } from '@shared/models/api-response.model';
import { News, NewsListResponse } from '@shared/models/news.model';

/**
 * News Service
 * 
 * Handles API calls for news/announcements
 */
@Injectable({
  providedIn: 'root'
})
export class NewsService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/news`;

  /**
   * Get news list with pagination and filters
   */
  getNews(params?: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
  }): Observable<ApiResponse<News[]>> {
    let httpParams = new HttpParams();
    
    if (params?.page) {
      httpParams = httpParams.set('page', params.page.toString());
    }
    if (params?.limit) {
      httpParams = httpParams.set('limit', params.limit.toString());
    }
    if (params?.category) {
      httpParams = httpParams.set('category', params.category);
    }
    if (params?.search) {
      httpParams = httpParams.set('search', params.search);
    }

    return this.http.get<ApiResponse<News[]>>(this.apiUrl, { params: httpParams });
  }

  /**
   * Get single news article by ID
   */
  getNewsById(id: number): Observable<ApiResponse<News>> {
    return this.http.get<ApiResponse<News>>(`${this.apiUrl}/${id}`);
  }

  /**
   * Increment news view count
   */
  incrementViews(id: number): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(`${this.apiUrl}/${id}/view`, {});
  }
}
