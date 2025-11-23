export type UserRole = 'candidate' | 'employer' | 'admin'

export type ApplicationStatus =
  | 'applied'
  | 'screening'
  | 'shortlisted'
  | 'interview'
  | 'offer'
  | 'hired'
  | 'rejected'

export type JobType = 'full-time' | 'part-time' | 'contract' | 'internship' | 'freelance'
export type ExperienceLevel = 'entry' | 'mid' | 'senior' | 'lead' | 'executive'
export type WorkLocation = 'remote' | 'hybrid' | 'onsite'

export interface User {
  id: string
  email: string
  role: UserRole
  created_at: string
  updated_at: string
}

export interface Candidate {
  id: string
  user_id: string
  full_name: string
  title?: string
  bio?: string
  location?: string
  phone?: string
  website?: string
  linkedin?: string
  github?: string
  portfolio?: string
  avatar_url?: string
  resume_url?: string
  skills: string[]
  experience_years?: number
  created_at: string
  updated_at: string
}

export interface Employer {
  id: string
  user_id: string
  company_name: string
  company_description?: string
  company_website?: string
  company_logo?: string
  industry?: string
  company_size?: string
  location?: string
  created_at: string
  updated_at: string
}

export interface Job {
  id: string
  employer_id: string
  title: string
  description: string
  requirements: string[]
  responsibilities: string[]
  skills_required: string[]
  job_type: JobType
  experience_level: ExperienceLevel
  work_location: WorkLocation
  location?: string
  salary_min?: number
  salary_max?: number
  salary_currency?: string
  benefits?: string[]
  is_active: boolean
  views_count: number
  applications_count: number
  created_at: string
  updated_at: string
  employer?: Employer
}

export interface Application {
  id: string
  job_id: string
  candidate_id: string
  status: ApplicationStatus
  cover_letter?: string
  resume_url?: string
  answers?: Record<string, any>
  ai_score?: number
  ai_analysis?: string
  notes?: string
  applied_at: string
  updated_at: string
  job?: Job
  candidate?: Candidate
}

export interface Resume {
  id: string
  candidate_id: string
  file_url: string
  file_name: string
  file_size: number
  parsed_data?: {
    skills: string[]
    experience: any[]
    education: any[]
    summary?: string
  }
  created_at: string
}

export interface Interview {
  id: string
  application_id: string
  interviewer_id: string
  scheduled_at: string
  duration_minutes: number
  meeting_link?: string
  location?: string
  type: 'phone' | 'video' | 'onsite'
  status: 'scheduled' | 'completed' | 'cancelled'
  notes?: string
  feedback?: string
  rating?: number
  created_at: string
  updated_at: string
}

export interface Note {
  id: string
  application_id: string
  user_id: string
  content: string
  is_private: boolean
  created_at: string
  updated_at: string
}

export interface Notification {
  id: string
  user_id: string
  title: string
  message: string
  type: 'application' | 'interview' | 'message' | 'system'
  link?: string
  is_read: boolean
  created_at: string
}

export interface SearchFilters {
  query?: string
  job_type?: JobType[]
  experience_level?: ExperienceLevel[]
  work_location?: WorkLocation[]
  location?: string
  skills?: string[]
  salary_min?: number
  salary_max?: number
}

export interface PaginationParams {
  page: number
  limit: number
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  total_pages: number
}
