export type PublishStatus = 'draft' | 'published' | 'archived';

export interface Profile {
  id: number;
  full_name: string;
  short_name: string;
  brand_name: string;
  institution: string;
  department: string;
  academic_status: string;
  leadership_position: string;
  headline: string;
  hero_title: string;
  hero_subtitle: string;
  hero_intro: string;
  hero_bio: string;
  about_journey: string;
  about_interests: string[];
  about_philosophy: string;
  about_goals: string;
  currently_learning: string;
  profile_image_url: string | null;
  resume_url: string | null;
  email: string;
  phone: string;
  location: string;
  availability_status: string;
  updated_at?: string;
}

export interface SocialLink {
  id: number;
  platform: string;
  label: string;
  url: string;
  icon_name: string;
  display_order: number;
  is_visible: boolean;
}

export interface NavItem {
  id: string;
  label: string;
  visible: boolean;
}

export interface WebsiteSettings {
  id: number;
  site_name: string;
  site_title: string;
  meta_description: string;
  og_image_url: string;
  favicon_url: string;
  default_theme: 'dark' | 'light';
  allow_theme_toggle: boolean;
  accent_color: string;
  hero_cta_primary: string;
  hero_cta_secondary: string;
  nav_items: NavItem[];
  footer_text: string;
  footer_tagline: string;
  show_resume_button: boolean;
  maintenance_mode: boolean;
}

export interface ProjectImage {
  id: number;
  project_id: number;
  image_url: string;
  caption: string;
  display_order: number;
}

export interface Project {
  id: number;
  slug: string;
  title: string;
  tagline: string;
  category: string;
  organization: string;
  role: string;
  status: string;
  expected_launch: string;
  description: string;
  problem_statement: string;
  vision: string;
  objectives: string[];
  architecture: string;
  future_scope: string;
  features: string[];
  tech_stack: string[];
  github_url: string;
  live_demo_url: string;
  docs_url: string;
  video_url: string;
  cover_image_url: string;
  is_featured: boolean;
  display_order: number;
  publish_status: PublishStatus;
  images?: ProjectImage[];
  created_at?: string;
  updated_at?: string;
}

export interface Achievement {
  id: number;
  title: string;
  subtitle: string;
  category: string;
  organization: string;
  location: string;
  recognition: string;
  innovation: string;
  course_name: string;
  completion_date: string;
  certificate_code: string;
  description: string;
  certificate_url: string;
  verification_url: string;
  is_featured: boolean;
  display_order: number;
  publish_status: PublishStatus;
}

export interface Certification {
  id: number;
  title: string;
  issuing_organization: string;
  issue_date: string;
  credential_id: string;
  verification_url: string;
  category: string;
  file_url: string;
  file_type: 'pdf' | 'image' | 'other';
  description: string;
  display_order: number;
  publish_status: PublishStatus;
}

export type SkillProficiency =
  | 'Beginner'
  | 'Intermediate'
  | 'Advanced'
  | 'Currently Learning';

export interface Skill {
  id: number;
  name: string;
  category: string;
  proficiency: SkillProficiency;
  description: string;
  icon_name: string;
  display_order: number;
  publish_status: PublishStatus;
}

export interface Education {
  id: number;
  institution: string;
  department: string;
  degree: string;
  current_level: string;
  start_year: string;
  end_year: string;
  description: string;
  courses: string[];
  milestones: string[];
  certificate_url: string;
  display_order: number;
  publish_status: PublishStatus;
}

export interface Experience {
  id: number;
  title: string;
  organization: string;
  role: string;
  employment_type: string;
  start_date: string;
  end_date: string;
  location: string;
  description: string;
  highlights: string[];
  tech_stack: string[];
  display_order: number;
  publish_status: PublishStatus;
}

export interface Internship {
  id: number;
  organization: string;
  position: string;
  technical_role: string;
  title: string;
  year: string;
  duration: string;
  training_structure: string;
  description: string;
  technical_experience: string[];
  cybersecurity_exposure: string[];
  mentor_name: string;
  mentor_note: string;
  takeaways: string;
  certificate_url: string;
  photo_url: string;
  display_order: number;
  publish_status: PublishStatus;
}

export interface PortfolioEvent {
  id: number;
  title: string;
  event_type: 'hackathon' | 'expo' | 'exhibition' | 'workshop' | 'other';
  role: string;
  year: string;
  event_date: string;
  location: string;
  project_name: string;
  description: string;
  highlights: string[];
  showcase_items: string[];
  cover_image_url: string;
  gallery_images: string[];
  video_url: string;
  certificate_url: string;
  participation_details: string;
  is_featured: boolean;
  display_order: number;
  publish_status: PublishStatus;
}

export interface LeadershipRole {
  id: number;
  position: string;
  academic_level: string;
  department: string;
  institution: string;
  start_date: string;
  end_date: string;
  description: string;
  responsibilities: string[];
  photo_url: string;
  display_order: number;
  publish_status: PublishStatus;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'archived';
  created_at: string;
}

export type MediaCategory =
  | 'profile'
  | 'project'
  | 'screenshot'
  | 'certificate'
  | 'event'
  | 'internship'
  | 'game_art'
  | 'video'
  | 'resume'
  | 'other';

export interface MediaAsset {
  id: number;
  file_name: string;
  original_name: string;
  mime_type: string;
  file_size: number;
  category: MediaCategory;
  storage_provider: 'local' | 'supabase';
  storage_path: string;
  public_url: string;
  alt_text: string;
  created_at: string;
}

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  role: 'super_admin' | 'editor';
}

export interface ActivityLog {
  id: number;
  admin_id: number | null;
  admin_username?: string;
  action: string;
  entity_type: string;
  entity_id: number | null;
  details: Record<string, unknown>;
  created_at: string;
}

export interface PortfolioPayload {
  profile: Profile | null;
  settings: WebsiteSettings | null;
  socialLinks: SocialLink[];
  skills: Skill[];
  projects: Project[];
  achievements: Achievement[];
  certifications: Certification[];
  education: Education[];
  experiences: Experience[];
  internships: Internship[];
  events: PortfolioEvent[];
  leadershipRoles: LeadershipRole[];
}
