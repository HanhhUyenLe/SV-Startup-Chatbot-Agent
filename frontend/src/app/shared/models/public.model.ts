/**
 * Models for Public API - Phase 5
 * Landing, Admission, About, Contact, Resources, Features
 */

// ==================== LANDING MODELS ====================

export interface LandingStats {
  total_students: number;
  total_graduates: number;
  total_programs: number;
  total_faculties: number;
  employment_rate: number;
  international_partners: number;
}

export interface AboutInfo {
  short_description: string;
  vision: string;
  mission: string;
  core_values: string[];
}

export interface ContactInfo {
  address: string;
  phone: string;
  email: string;
  website: string;
  facebook_url?: string;
  youtube_url?: string;
  working_hours: string;
}

export interface Testimonial {
  id: number;
  student_name: string;
  student_major: string;
  graduation_year: number;
  content: string;
  rating: number;
  photo_url?: string;
  is_featured: boolean;
  created_at: string;
}

export interface Partner {
  id: number;
  name: string;
  logo_url: string;
  website_url?: string;
  type: 'university' | 'company' | 'government' | 'ngo';
  country?: string;
  is_featured: boolean;
  partnership_since?: number;
  description?: string;
  created_at: string;
}

// ==================== ADMISSION MODELS ====================

export interface AdmissionMethod {
  id: number;
  method_name: string;
  method_code: string;
  description: string;
  requirements: string[];
  subjects: string[];
  quota_percentage?: number;
  application_period: string;
  display_order: number;
  is_active: boolean;
}

export interface AdmissionTimeline {
  id: number;
  year: number;
  event_name: string;
  event_type: 'registration' | 'exam' | 'result' | 'enrollment';
  start_date: string;
  end_date?: string;
  description?: string;
  is_important: boolean;
  display_order: number;
}

export interface AdmissionScore {
  id: number;
  year: number;
  major_id: number;
  major_name?: string;
  combination_code: string;
  combination_name: string;
  score: number;
  quota?: number;
  note?: string;
}

export interface AdmissionScoresByMajor {
  major_id: number;
  major_name: string;
  scores: AdmissionScore[];
}

export interface AdmissionComparison {
  years: number[];
  combinations: {
    combination_code: string;
    combination_name: string;
    scores_by_year: {
      [year: number]: number;
    };
  }[];
}

// ==================== ABOUT MODELS ====================

export interface Leader {
  id: number;
  full_name: string;
  position: string;
  bio?: string;
  photo_url?: string;
  email?: string;
  phone?: string;
  display_order: number;
  is_active: boolean;
}

export interface Facility {
  id: number;
  name: string;
  type: 'classroom' | 'lab' | 'library' | 'sports' | 'dormitory' | 'other';
  description?: string;
  capacity?: number;
  location?: string;
  photo_urls?: string[];
  is_featured: boolean;
}

export interface PartnerTypeStats {
  type: string;
  count: number;
}

export interface AboutPageData {
  university_info: AboutInfo;
  leaders: Leader[];
  facilities: Facility[];
  partners: Partner[];
}

export interface UniversityHistory {
  founding_year: number;
  history_timeline: string;
  achievements: string[];
  milestones: Array<{
    year: number;
    event: string;
  }>;
}

// ==================== CONTACT MODELS ====================

export interface ContactSubmission {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

export interface ContactSubmissionResponse {
  id: number;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  submitted_at: string;
}

export interface ContactSubmissionStatus {
  id: number;
  name: string;
  email: string;
  subject: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  submitted_at: string;
  responded_at?: string;
}

export interface FAQ {
  category: string;
  questions: Array<{
    question: string;
    answer: string;
  }>;
}

// ==================== RESOURCES MODELS ====================

export interface Resource {
  id: number;
  title: string;
  description?: string;
  type: 'document' | 'video' | 'link' | 'tool';
  category: string;
  file_url?: string;
  external_url?: string;
  thumbnail_url?: string;
  author?: string;
  major_id?: number;
  major_name?: string;
  downloads: number;
  views: number;
  file_size?: number;
  duration?: number;
  is_featured: boolean;
  published_at: string;
  created_at: string;
  updated_at: string;
}

export interface ResourceCategory {
  category: string;
  count: number;
}

export interface ResourceType {
  type: string;
  count: number;
}

export interface ResourceFilters {
  type?: 'document' | 'video' | 'link' | 'tool';
  category?: string;
  major_id?: number;
  search?: string;
  page?: number;
  limit?: number;
}

// ==================== FEATURES MODELS ====================

export interface PlatformFeature {
  id: number;
  name: string;
  description: string;
  icon: string;
  status: 'active' | 'coming_soon' | 'planned';
  category: string;
  benefits?: string[];
  demo_url?: string;
  documentation_url?: string;
  is_highlighted: boolean;
  display_order: number;
  release_date?: string;
  created_at: string;
  updated_at: string;
}

export interface FeatureStats {
  total: number;
  active: number;
  coming_soon: number;
  planned: number;
}

export interface FeaturesByStatus {
  active: PlatformFeature[];
  coming_soon: PlatformFeature[];
  planned: PlatformFeature[];
}

// ==================== HEALTH CHECK ====================

export interface HealthCheck {
  success: boolean;
  message: string;
  timestamp: string;
  endpoints: {
    landing: string;
    admission: string;
    about: string;
    contact: string;
    resources: string;
    features: string;
  };
}
