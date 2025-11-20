/**
 * Public Service - Service cho các API công khai (Phase 5)
 * Handles all 33 public endpoints for landing, admission, about, contact, resources, features
 * 
 * @author GitHub Copilot
 * @date 2025-11-09
 */

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';
import { ApiService } from './api.service';
import { ApiResponse } from '../../shared/models/api-response.model';
import { ProgramDetail, ProgramDetailListItem } from '../../shared/models/major.model';
import {
  LandingStats,
  AboutInfo,
  ContactInfo,
  Testimonial,
  Partner,
  AdmissionMethod,
  AdmissionTimeline,
  AdmissionScore,
  AdmissionScoresByMajor,
  AdmissionComparison,
  Leader,
  Facility,
  PartnerTypeStats,
  AboutPageData,
  UniversityHistory,
  ContactSubmission,
  ContactSubmissionResponse,
  ContactSubmissionStatus,
  FAQ,
  Resource,
  ResourceCategory,
  ResourceType,
  ResourceFilters,
  PlatformFeature,
  FeatureStats,
  FeaturesByStatus,
  HealthCheck
} from '../../shared/models/public.model';
import { News, NewsListResponse } from '../../shared/models/news.model';

@Injectable({
  providedIn: 'root'
})
export class PublicService extends ApiService {

  // Cache for frequently accessed data
  private cache = new Map<string, Observable<any>>();

  // ==================== LANDING ENDPOINTS (5) ====================

  /**
   * GET /api/public/landing/stats
   * Lấy thống kê trang chủ (tổng sinh viên, cử nhân, chương trình, khoa, tỷ lệ việc làm)
   */
  getLandingStats(): Observable<LandingStats> {
    const cacheKey = 'landing_stats';
    
    if (!this.cache.has(cacheKey)) {
      const request$ = this.get<LandingStats>('/public/landing/stats').pipe(
        map(response => response.data!),
        shareReplay(1)
      );
      this.cache.set(cacheKey, request$);
    }
    
    return this.cache.get(cacheKey)!;
  }

  /**
   * GET /api/public/landing/about
   * Lấy thông tin giới thiệu ngắn gọn (mô tả, tầm nhìn, sứ mệnh, giá trị cốt lõi)
   */
  getAboutInfo(): Observable<AboutInfo> {
    const cacheKey = 'about_info';
    
    if (!this.cache.has(cacheKey)) {
      const request$ = this.get<AboutInfo>('/public/landing/about').pipe(
        map(response => response.data!),
        shareReplay(1)
      );
      this.cache.set(cacheKey, request$);
    }
    
    return this.cache.get(cacheKey)!;
  }

  /**
   * GET /api/public/landing/contact-info
   * Lấy thông tin liên hệ (địa chỉ, điện thoại, email, website, social media)
   */
  getContactInfo(): Observable<ContactInfo> {
    const cacheKey = 'contact_info';
    
    if (!this.cache.has(cacheKey)) {
      const request$ = this.get<ContactInfo>('/public/landing/contact-info').pipe(
        map(response => response.data!),
        shareReplay(1)
      );
      this.cache.set(cacheKey, request$);
    }
    
    return this.cache.get(cacheKey)!;
  }

  /**
   * GET /api/public/landing/testimonials
   * Lấy testimonials của sinh viên (nhận xét, đánh giá)
   * @param limit Số lượng testimonials (mặc định: 5)
   */
  getTestimonials(limit: number = 5): Observable<Testimonial[]> {
    return this.get<Testimonial[]>('/public/landing/testimonials', { limit }).pipe(
      map(response => response.data!)
    );
  }

  /**
   * GET /api/public/landing/featured-partners
   * Lấy danh sách đối tác nổi bật
   * @param limit Số lượng đối tác (mặc định: 10)
   */
  getFeaturedPartners(limit: number = 10): Observable<Partner[]> {
    return this.get<Partner[]>('/public/landing/featured-partners', { limit }).pipe(
      map(response => response.data!)
    );
  }

  // ==================== ADMISSION ENDPOINTS (5) ====================

  /**
   * GET /api/public/admission/methods
   * Lấy danh sách phương thức tuyển sinh (xét học bạ, xét điểm thi THPT, xét thi riêng...)
   */
  getAdmissionMethods(): Observable<AdmissionMethod[]> {
    const cacheKey = 'admission_methods';
    
    if (!this.cache.has(cacheKey)) {
      const request$ = this.get<AdmissionMethod[]>('/public/admission/methods').pipe(
        map(response => response.data!),
        shareReplay(1)
      );
      this.cache.set(cacheKey, request$);
    }
    
    return this.cache.get(cacheKey)!;
  }

  /**
   * GET /api/public/admission/timeline
   * Lấy lịch trình tuyển sinh (đăng ký, thi, kết quả, nhập học)
   * @param year Năm tuyển sinh (mặc định: năm hiện tại)
   */
  getAdmissionTimeline(year?: number): Observable<AdmissionTimeline[]> {
    const params = year ? { year } : {};
    return this.get<AdmissionTimeline[]>('/public/admission/timeline', params).pipe(
      map(response => response.data!)
    );
  }

  /**
   * GET /api/public/admission/scores
   * Lấy điểm chuẩn các năm (có thể filter theo năm, tổ hợp môn)
   * @param filters { year?, combination_code?, major_id? }
   */
  getAdmissionScores(filters?: {
    year?: number;
    combination_code?: string;
    major_id?: number;
  }): Observable<AdmissionScore[]> {
    return this.get<AdmissionScore[]>('/public/admission/scores', filters).pipe(
      map(response => response.data!)
    );
  }

  /**
   * GET /api/public/admission/scores/by-major/:majorId
   * Lấy điểm chuẩn theo ngành (nhóm theo năm)
   * @param majorId Mã ngành
   * @param years Số năm gần nhất (mặc định: 3)
   */
  getScoresByMajor(majorId: number, years: number = 3): Observable<AdmissionScoresByMajor> {
    return this.get<AdmissionScoresByMajor>(`/public/admission/scores/by-major/${majorId}`, { years }).pipe(
      map(response => response.data!)
    );
  }

  /**
   * GET /api/public/admission/scores/comparison
   * So sánh điểm chuẩn nhiều năm (theo tổ hợp môn)
   * @param years Danh sách năm (VD: [2022, 2023, 2024])
   * @param combinationCode Mã tổ hợp môn (optional)
   */
  compareScores(years: number[], combinationCode?: string): Observable<AdmissionComparison> {
    const params: any = { years: years.join(',') };
    if (combinationCode) {
      params.combination_code = combinationCode;
    }
    return this.get<AdmissionComparison>('/public/admission/scores/comparison', params).pipe(
      map(response => response.data!)
    );
  }

  // ==================== ABOUT ENDPOINTS (6) ====================

  /**
   * GET /api/public/about
   * Lấy TẤT CẢ thông tin trang Giới thiệu (university_info + leaders + facilities + partners)
   * Sử dụng khi cần load toàn bộ trang About một lần
   */
  getAboutPage(): Observable<AboutPageData> {
    const cacheKey = 'about_page';
    
    if (!this.cache.has(cacheKey)) {
      const request$ = this.get<AboutPageData>('/public/about').pipe(
        map(response => response.data!),
        shareReplay(1)
      );
      this.cache.set(cacheKey, request$);
    }
    
    return this.cache.get(cacheKey)!;
  }

  /**
   * GET /api/public/about/leaders
   * Lấy danh sách ban lãnh đạo (Hiệu trưởng, Phó hiệu trưởng, Trưởng khoa...)
   */
  getLeaders(): Observable<Leader[]> {
    const cacheKey = 'leaders';
    
    if (!this.cache.has(cacheKey)) {
      const request$ = this.get<Leader[]>('/public/about/leaders').pipe(
        map(response => response.data!),
        shareReplay(1)
      );
      this.cache.set(cacheKey, request$);
    }
    
    return this.cache.get(cacheKey)!;
  }

  /**
   * GET /api/public/about/facilities
   * Lấy danh sách cơ sở vật chất (phòng học, phòng thí nghiệm, thư viện, sân thể thao, ký túc xá...)
   */
  getFacilities(): Observable<Facility[]> {
    const cacheKey = 'facilities';
    
    if (!this.cache.has(cacheKey)) {
      const request$ = this.get<Facility[]>('/public/about/facilities').pipe(
        map(response => response.data!),
        shareReplay(1)
      );
      this.cache.set(cacheKey, request$);
    }
    
    return this.cache.get(cacheKey)!;
  }

  /**
   * GET /api/public/about/partners
   * Lấy danh sách đối tác (có thể filter theo type: university, company, government, ngo)
   * @param type Loại đối tác (optional)
   * @param limit Số lượng (optional)
   */
  getPartners(type?: 'university' | 'company' | 'government' | 'ngo', limit?: number): Observable<Partner[]> {
    const params: any = {};
    if (type) params.type = type;
    if (limit) params.limit = limit;
    
    return this.get<Partner[]>('/public/about/partners', params).pipe(
      map(response => response.data!)
    );
  }

  /**
   * GET /api/public/about/partners/types
   * Lấy thống kê số lượng đối tác theo loại
   */
  getPartnerTypes(): Observable<PartnerTypeStats[]> {
    const cacheKey = 'partner_types';
    
    if (!this.cache.has(cacheKey)) {
      const request$ = this.get<PartnerTypeStats[]>('/public/about/partners/types').pipe(
        map(response => response.data!),
        shareReplay(1)
      );
      this.cache.set(cacheKey, request$);
    }
    
    return this.cache.get(cacheKey)!;
  }

  /**
   * GET /api/public/about/history
   * Lấy lịch sử phát triển của trường (năm thành lập, timeline, thành tựu, cột mốc quan trọng)
   */
  getHistory(): Observable<UniversityHistory> {
    const cacheKey = 'university_history';
    
    if (!this.cache.has(cacheKey)) {
      const request$ = this.get<UniversityHistory>('/public/about/history').pipe(
        map(response => response.data!),
        shareReplay(1)
      );
      this.cache.set(cacheKey, request$);
    }
    
    return this.cache.get(cacheKey)!;
  }

  // ==================== CONTACT ENDPOINTS (4) ====================

  /**
   * POST /api/public/contact/submit
   * Gửi form liên hệ (tạo contact submission mới)
   * @param data { name, email, phone?, subject, message }
   */
  submitContact(data: ContactSubmission): Observable<ContactSubmissionResponse> {
    return this.post<ContactSubmissionResponse>('/public/contact/submit', data).pipe(
      map(response => response.data!)
    );
  }

  /**
   * GET /api/public/contact/info
   * Lấy thông tin liên hệ chi tiết (địa chỉ, điện thoại, email, giờ làm việc...)
   * Tương tự getContactInfo() nhưng từ endpoint riêng
   */
  getContactInfoDetail(): Observable<ContactInfo> {
    const cacheKey = 'contact_info_detail';
    
    if (!this.cache.has(cacheKey)) {
      const request$ = this.get<ContactInfo>('/public/contact/info').pipe(
        map(response => response.data!),
        shareReplay(1)
      );
      this.cache.set(cacheKey, request$);
    }
    
    return this.cache.get(cacheKey)!;
  }

  /**
   * GET /api/public/contact/status/:id
   * Kiểm tra trạng thái của form liên hệ đã gửi
   * @param submissionId ID của submission
   */
  checkSubmissionStatus(submissionId: number): Observable<ContactSubmissionStatus> {
    return this.get<ContactSubmissionStatus>(`/public/contact/status/${submissionId}`).pipe(
      map(response => response.data!)
    );
  }

  /**
   * GET /api/public/contact/faqs
   * Lấy danh sách câu hỏi thường gặp (FAQs) nhóm theo category
   */
  getFAQs(): Observable<FAQ[]> {
    const cacheKey = 'faqs';
    
    if (!this.cache.has(cacheKey)) {
      const request$ = this.get<FAQ[]>('/public/contact/faqs').pipe(
        map(response => response.data!),
        shareReplay(1)
      );
      this.cache.set(cacheKey, request$);
    }
    
    return this.cache.get(cacheKey)!;
  }

  // ==================== NEWS ENDPOINTS (2) ====================

  /**
   * GET /api/public/news
   * Lấy danh sách tin tức với phân trang và bộ lọc
   */
  getNewsList(params?: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
    is_featured?: boolean;
  }): Observable<NewsListResponse> {
    const query: Record<string, string> = {};

    if (params?.page) {
      query['page'] = params.page.toString();
    }
    if (params?.limit) {
      query['limit'] = params.limit.toString();
    }
    if (params?.category) {
      query['category'] = params.category;
    }
    if (params?.search) {
      query['search'] = params.search;
    }
    if (typeof params?.is_featured === 'boolean') {
      query['is_featured'] = params.is_featured ? 'true' : 'false';
    }

    return this.get<NewsListResponse>('/public/news', query).pipe(
      map(response =>
        response.data ?? {
          news: [],
          pagination: {
            total: 0,
            page: params?.page ?? 1,
            limit: params?.limit ?? 10,
            total_pages: 0
          }
        }
      )
    );
  }

  /**
   * GET /api/public/news/:slug
   * Lấy chi tiết tin tức theo slug
   */
  getNewsBySlug(slug: string): Observable<News> {
    return this.get<News>(`/public/news/${slug}`).pipe(
      map(response => response.data!)
    );
  }

  // ==================== RESOURCES ENDPOINTS (7) ====================

  /**
   * GET /api/public/resources
   * Lấy danh sách tài nguyên học tập (có pagination, filter, search)
   * @param filters { type?, category?, major_id?, search?, page?, limit? }
   */
  getResources(filters: ResourceFilters = {}): Observable<ApiResponse<Resource[]>> {
    // Return full ApiResponse để có pagination meta
    return this.get<Resource[]>('/public/resources', filters);
  }

  /**
   * GET /api/public/resources/:id
   * Lấy chi tiết tài nguyên (và tăng view count)
   * @param id Resource ID
   */
  getResourceById(id: number): Observable<Resource> {
    return this.get<Resource>(`/public/resources/${id}`).pipe(
      map(response => response.data!)
    );
  }

  /**
   * GET /api/public/resources/popular
   * Lấy tài nguyên phổ biến (nhiều lượt tải/xem nhất)
   * @param limit Số lượng (mặc định: 10)
   * @param type Loại tài nguyên (optional)
   */
  getPopularResources(limit: number = 10, type?: 'document' | 'video' | 'link' | 'tool'): Observable<Resource[]> {
    const params: any = { limit };
    if (type) params.type = type;
    
    return this.get<Resource[]>('/public/resources/popular', params).pipe(
      map(response => response.data!)
    );
  }

  /**
   * GET /api/public/resources/categories
   * Lấy danh sách category với số lượng tài nguyên
   */
  getResourceCategories(): Observable<ResourceCategory[]> {
    const cacheKey = 'resource_categories';
    
    if (!this.cache.has(cacheKey)) {
      const request$ = this.get<ResourceCategory[]>('/public/resources/categories').pipe(
        map(response => response.data!),
        shareReplay(1)
      );
      this.cache.set(cacheKey, request$);
    }
    
    return this.cache.get(cacheKey)!;
  }

  /**
   * GET /api/public/resources/types
   * Lấy danh sách loại tài nguyên với số lượng
   */
  getResourceTypes(): Observable<ResourceType[]> {
    const cacheKey = 'resource_types';
    
    if (!this.cache.has(cacheKey)) {
      const request$ = this.get<ResourceType[]>('/public/resources/types').pipe(
        map(response => response.data!),
        shareReplay(1)
      );
      this.cache.set(cacheKey, request$);
    }
    
    return this.cache.get(cacheKey)!;
  }

  /**
   * GET /api/public/resources/by-major/:majorId
   * Lấy tài nguyên theo ngành học
   * @param majorId Mã ngành
   * @param limit Số lượng (optional)
   */
  getResourcesByMajor(majorId: number, limit?: number): Observable<Resource[]> {
    const params = limit ? { limit } : {};
    return this.get<Resource[]>(`/public/resources/by-major/${majorId}`, params).pipe(
      map(response => response.data!)
    );
  }

  // ==================== FEATURES ENDPOINTS (6) ====================

  /**
   * GET /api/public/features
   * Lấy tất cả tính năng (có thể filter theo status: active, coming_soon, planned)
   * @param status Trạng thái (optional)
   */
  getFeatures(status?: 'active' | 'coming_soon' | 'planned'): Observable<PlatformFeature[] | FeaturesByStatus> {
    const params = status ? { status } : {};
    return this.get<PlatformFeature[] | FeaturesByStatus>('/public/features', params).pipe(
      map(response => response.data!)
    );
  }

  /**
   * GET /api/public/features/active
   * Lấy tính năng đang hoạt động (active)
   */
  getActiveFeatures(): Observable<PlatformFeature[]> {
    const cacheKey = 'active_features';
    
    if (!this.cache.has(cacheKey)) {
      const request$ = this.get<PlatformFeature[]>('/public/features/active').pipe(
        map(response => response.data!),
        shareReplay(1)
      );
      this.cache.set(cacheKey, request$);
    }
    
    return this.cache.get(cacheKey)!;
  }

  /**
   * GET /api/public/features/coming-soon
   * Lấy tính năng sắp ra mắt (coming soon)
   */
  getComingSoonFeatures(): Observable<PlatformFeature[]> {
    const cacheKey = 'coming_soon_features';
    
    if (!this.cache.has(cacheKey)) {
      const request$ = this.get<PlatformFeature[]>('/public/features/coming-soon').pipe(
        map(response => response.data!),
        shareReplay(1)
      );
      this.cache.set(cacheKey, request$);
    }
    
    return this.cache.get(cacheKey)!;
  }

  /**
   * GET /api/public/features/:id
   * Lấy chi tiết tính năng
   * @param id Feature ID
   */
  getFeatureById(id: number): Observable<PlatformFeature> {
    return this.get<PlatformFeature>(`/public/features/${id}`).pipe(
      map(response => response.data!)
    );
  }

  /**
   * GET /api/public/features/stats
   * Lấy thống kê tính năng (total, active, coming_soon, planned)
   */
  getFeatureStats(): Observable<FeatureStats> {
    const cacheKey = 'feature_stats';
    
    if (!this.cache.has(cacheKey)) {
      const request$ = this.get<FeatureStats>('/public/features/stats').pipe(
        map(response => response.data!),
        shareReplay(1)
      );
      this.cache.set(cacheKey, request$);
    }
    
    return this.cache.get(cacheKey)!;
  }

  /**
   * GET /api/public/features/highlighted
   * Lấy tính năng nổi bật (is_highlighted = true)
   * @param limit Số lượng (mặc định: 4)
   */
  getHighlightedFeatures(limit: number = 4): Observable<PlatformFeature[]> {
    return this.get<PlatformFeature[]>('/public/features/highlighted', { limit }).pipe(
      map(response => response.data!)
    );
  }

  // ==================== HEALTH CHECK ====================

  /**
   * GET /api/public/health
   * Kiểm tra trạng thái của Public API
   */
  getHealthCheck(): Observable<HealthCheck> {
    return this.get<HealthCheck>('/public/health').pipe(
      map(response => response.data!)
    );
  }

  // ==================== PROGRAM DETAIL ENDPOINTS (2) ====================

  /**
   * GET /api/public/program-detail/:id
   * Lấy thông tin chi tiết ngành học theo major_id
   * @param majorId ID của ngành học
   */
  getProgramDetail(majorId: number): Observable<ProgramDetail> {
    return this.get<ProgramDetail>(`/public/program-detail/${majorId}`).pipe(
      map(response => response.data!)
    );
  }

  /**
   * GET /api/public/program-details-list
   * Lấy danh sách tất cả ngành học có program detail
   * @param params { faculty_id?, search?, page?, limit? }
   */
  getProgramDetailsList(params?: {
    faculty_id?: number;
    search?: string;
    page?: number;
    limit?: number;
  }): Observable<{
    programs: ProgramDetailListItem[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      total_pages: number;
    };
  }> {
    return this.get<{
      programs: ProgramDetailListItem[];
      pagination: {
        total: number;
        page: number;
        limit: number;
        total_pages: number;
      };
    }>('/public/program-details-list', params).pipe(
      map(response => response.data!)
    );
  }

  // ==================== UTILITY METHODS ====================

  /**
   * Clear cache (sử dụng khi cần refresh data)
   * @param key Cache key cụ thể (optional, nếu không có sẽ clear toàn bộ)
   */
  clearCache(key?: string): void {
    if (key) {
      this.cache.delete(key);
    } else {
      this.cache.clear();
    }
  }

  /**
   * Get cache keys
   */
  getCacheKeys(): string[] {
    return Array.from(this.cache.keys());
  }
}
