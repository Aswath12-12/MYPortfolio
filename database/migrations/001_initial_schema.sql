-- ==================================================
-- ASWATH.DEV — INITIAL POSTGRESQL DATABASE SCHEMA
-- Migration: 001_initial_schema.sql
-- ==================================================

CREATE TABLE IF NOT EXISTS schema_migrations (
  version VARCHAR(255) PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Server-side Express session storage
CREATE TABLE IF NOT EXISTS user_sessions (
  sid VARCHAR(255) PRIMARY KEY,
  sess JSONB NOT NULL,
  expire TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_user_sessions_expire ON user_sessions(expire);

-- 1. admin_users
CREATE TABLE IF NOT EXISTS admin_users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(80) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(40) NOT NULL DEFAULT 'super_admin' CHECK (role IN ('super_admin', 'editor')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. profiles
CREATE TABLE IF NOT EXISTS profiles (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL DEFAULT 'PK Haris Aswath',
  short_name VARCHAR(80) NOT NULL DEFAULT 'Aswath',
  brand_name VARCHAR(80) NOT NULL DEFAULT 'ASWATH.DEV',
  institution VARCHAR(255) NOT NULL DEFAULT 'St. Xavier''s Catholic College of Engineering, Nagercoil',
  department VARCHAR(150) NOT NULL DEFAULT 'Information Technology',
  academic_status VARCHAR(80) NOT NULL DEFAULT 'Third Year',
  leadership_position VARCHAR(120) NOT NULL DEFAULT 'Class Representative',
  headline TEXT NOT NULL DEFAULT '',
  hero_title TEXT NOT NULL DEFAULT '',
  hero_subtitle TEXT NOT NULL DEFAULT '',
  hero_intro TEXT NOT NULL DEFAULT '',
  hero_bio TEXT NOT NULL DEFAULT '',
  about_journey TEXT NOT NULL DEFAULT '',
  about_interests JSONB NOT NULL DEFAULT '[]'::jsonb,
  about_philosophy TEXT NOT NULL DEFAULT '',
  about_goals TEXT NOT NULL DEFAULT '',
  currently_learning TEXT NOT NULL DEFAULT '',
  profile_image_url TEXT,
  resume_url TEXT,
  email VARCHAR(255) DEFAULT '',
  phone VARCHAR(60) DEFAULT '',
  location VARCHAR(255) DEFAULT '',
  availability_status VARCHAR(120) DEFAULT 'Open to Internships & Collaborations',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. projects
CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(180) NOT NULL UNIQUE,
  title VARCHAR(200) NOT NULL,
  tagline VARCHAR(255) DEFAULT '',
  category VARCHAR(150) NOT NULL,
  organization VARCHAR(255) DEFAULT '',
  role VARCHAR(150) DEFAULT '',
  status VARCHAR(150) DEFAULT 'In Progress',
  expected_launch VARCHAR(120) DEFAULT '',
  description TEXT NOT NULL,
  problem_statement TEXT DEFAULT '',
  vision TEXT DEFAULT '',
  objectives JSONB NOT NULL DEFAULT '[]'::jsonb,
  architecture TEXT DEFAULT '',
  future_scope TEXT DEFAULT '',
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  tech_stack JSONB NOT NULL DEFAULT '[]'::jsonb,
  github_url TEXT DEFAULT '',
  live_demo_url TEXT DEFAULT '',
  docs_url TEXT DEFAULT '',
  video_url TEXT DEFAULT '',
  cover_image_url TEXT DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INTEGER NOT NULL DEFAULT 0,
  publish_status VARCHAR(20) NOT NULL DEFAULT 'published' CHECK (publish_status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_projects_publish_status ON projects(publish_status, display_order);
CREATE INDEX IF NOT EXISTS idx_projects_slug ON projects(slug);

-- 4. project_images
CREATE TABLE IF NOT EXISTS project_images (
  id SERIAL PRIMARY KEY,
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption VARCHAR(255) DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_project_images_project_id ON project_images(project_id, display_order);

-- 5. achievements
CREATE TABLE IF NOT EXISTS achievements (
  id SERIAL PRIMARY KEY,
  title VARCHAR(220) NOT NULL,
  subtitle VARCHAR(255) DEFAULT '',
  category VARCHAR(120) DEFAULT 'Award',
  organization VARCHAR(255) DEFAULT '',
  location VARCHAR(255) DEFAULT '',
  recognition VARCHAR(255) DEFAULT '',
  innovation TEXT DEFAULT '',
  course_name VARCHAR(255) DEFAULT '',
  completion_date VARCHAR(100) DEFAULT '',
  certificate_code VARCHAR(120) DEFAULT '',
  description TEXT DEFAULT '',
  certificate_url TEXT DEFAULT '',
  verification_url TEXT DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INTEGER NOT NULL DEFAULT 0,
  publish_status VARCHAR(20) NOT NULL DEFAULT 'published' CHECK (publish_status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. certifications
CREATE TABLE IF NOT EXISTS certifications (
  id SERIAL PRIMARY KEY,
  title VARCHAR(220) NOT NULL,
  issuing_organization VARCHAR(255) NOT NULL DEFAULT '',
  issue_date VARCHAR(100) DEFAULT '',
  credential_id VARCHAR(120) DEFAULT '',
  verification_url TEXT DEFAULT '',
  category VARCHAR(120) DEFAULT 'Technical',
  file_url TEXT DEFAULT '',
  file_type VARCHAR(20) DEFAULT 'image' CHECK (file_type IN ('pdf', 'image', 'other')),
  description TEXT DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  publish_status VARCHAR(20) NOT NULL DEFAULT 'published' CHECK (publish_status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. skills
CREATE TABLE IF NOT EXISTS skills (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(120) NOT NULL,
  proficiency VARCHAR(40) NOT NULL DEFAULT 'Intermediate' CHECK (proficiency IN ('Beginner', 'Intermediate', 'Advanced', 'Currently Learning')),
  description TEXT DEFAULT '',
  icon_name VARCHAR(80) DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  publish_status VARCHAR(20) NOT NULL DEFAULT 'published' CHECK (publish_status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_skills_category ON skills(category, display_order);

-- 8. education
CREATE TABLE IF NOT EXISTS education (
  id SERIAL PRIMARY KEY,
  institution VARCHAR(255) NOT NULL,
  department VARCHAR(180) DEFAULT '',
  degree VARCHAR(180) DEFAULT '',
  current_level VARCHAR(100) DEFAULT '',
  start_year VARCHAR(40) DEFAULT '',
  end_year VARCHAR(40) DEFAULT '',
  description TEXT DEFAULT '',
  courses JSONB NOT NULL DEFAULT '[]'::jsonb,
  milestones JSONB NOT NULL DEFAULT '[]'::jsonb,
  certificate_url TEXT DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  publish_status VARCHAR(20) NOT NULL DEFAULT 'published' CHECK (publish_status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. experiences
CREATE TABLE IF NOT EXISTS experiences (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  organization VARCHAR(255) NOT NULL,
  role VARCHAR(180) DEFAULT '',
  employment_type VARCHAR(100) DEFAULT 'Full-time',
  start_date VARCHAR(80) DEFAULT '',
  end_date VARCHAR(80) DEFAULT '',
  location VARCHAR(180) DEFAULT '',
  description TEXT DEFAULT '',
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  tech_stack JSONB NOT NULL DEFAULT '[]'::jsonb,
  display_order INTEGER NOT NULL DEFAULT 0,
  publish_status VARCHAR(20) NOT NULL DEFAULT 'published' CHECK (publish_status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. internships
CREATE TABLE IF NOT EXISTS internships (
  id SERIAL PRIMARY KEY,
  organization VARCHAR(255) NOT NULL,
  position VARCHAR(180) NOT NULL,
  technical_role VARCHAR(180) DEFAULT '',
  title VARCHAR(220) DEFAULT '',
  year VARCHAR(40) DEFAULT '',
  duration VARCHAR(100) DEFAULT '',
  training_structure VARCHAR(180) DEFAULT '',
  description TEXT DEFAULT '',
  technical_experience JSONB NOT NULL DEFAULT '[]'::jsonb,
  cybersecurity_exposure JSONB NOT NULL DEFAULT '[]'::jsonb,
  mentor_name VARCHAR(150) DEFAULT '',
  mentor_note TEXT DEFAULT '',
  takeaways TEXT DEFAULT '',
  certificate_url TEXT DEFAULT '',
  photo_url TEXT DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  publish_status VARCHAR(20) NOT NULL DEFAULT 'published' CHECK (publish_status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. events (Hackathons, Technical Exhibitions, Project Expos, Workshops)
CREATE TABLE IF NOT EXISTS events (
  id SERIAL PRIMARY KEY,
  title VARCHAR(220) NOT NULL,
  event_type VARCHAR(40) NOT NULL DEFAULT 'expo' CHECK (event_type IN ('hackathon', 'expo', 'exhibition', 'workshop', 'other')),
  role VARCHAR(180) DEFAULT '',
  year VARCHAR(40) DEFAULT '',
  event_date VARCHAR(100) DEFAULT '',
  location VARCHAR(255) DEFAULT '',
  project_name VARCHAR(220) DEFAULT '',
  description TEXT DEFAULT '',
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  showcase_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  cover_image_url TEXT DEFAULT '',
  gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  video_url TEXT DEFAULT '',
  certificate_url TEXT DEFAULT '',
  participation_details TEXT DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INTEGER NOT NULL DEFAULT 0,
  publish_status VARCHAR(20) NOT NULL DEFAULT 'published' CHECK (publish_status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. leadership_roles
CREATE TABLE IF NOT EXISTS leadership_roles (
  id SERIAL PRIMARY KEY,
  position VARCHAR(180) NOT NULL,
  academic_level VARCHAR(120) DEFAULT '',
  department VARCHAR(180) DEFAULT '',
  institution VARCHAR(255) DEFAULT '',
  start_date VARCHAR(80) DEFAULT '',
  end_date VARCHAR(80) DEFAULT 'Present',
  description TEXT DEFAULT '',
  responsibilities JSONB NOT NULL DEFAULT '[]'::jsonb,
  photo_url TEXT DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  publish_status VARCHAR(20) NOT NULL DEFAULT 'published' CHECK (publish_status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. contact_messages
CREATE TABLE IF NOT EXISTS contact_messages (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'archived')),
  ip_hash VARCHAR(128) DEFAULT '',
  user_agent TEXT DEFAULT '',
  is_spam BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON contact_messages(status, created_at DESC);

-- 14. social_links
CREATE TABLE IF NOT EXISTS social_links (
  id SERIAL PRIMARY KEY,
  platform VARCHAR(80) NOT NULL,
  label VARCHAR(120) NOT NULL,
  url TEXT NOT NULL,
  icon_name VARCHAR(80) DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. media_assets
CREATE TABLE IF NOT EXISTS media_assets (
  id SERIAL PRIMARY KEY,
  file_name VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(120) NOT NULL,
  file_size INTEGER NOT NULL,
  category VARCHAR(60) NOT NULL DEFAULT 'other' CHECK (category IN (
    'profile', 'project', 'screenshot', 'certificate', 'event', 'internship', 'game_art', 'video', 'resume', 'other'
  )),
  storage_provider VARCHAR(30) NOT NULL DEFAULT 'local' CHECK (storage_provider IN ('local', 'supabase')),
  storage_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  alt_text VARCHAR(255) DEFAULT '',
  uploaded_by INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_media_assets_category ON media_assets(category, created_at DESC);

-- 16. website_settings
CREATE TABLE IF NOT EXISTS website_settings (
  id SERIAL PRIMARY KEY,
  site_name VARCHAR(120) NOT NULL DEFAULT 'ASWATH.DEV',
  site_title VARCHAR(220) NOT NULL DEFAULT 'ASWATH.DEV | PK Haris Aswath — Developer, AI Enthusiast & Innovator',
  meta_description TEXT NOT NULL DEFAULT 'Official portfolio of PK Haris Aswath (Aswath) — Third-Year Information Technology student, Full-Stack Developer, AI Enthusiast, and Game Development Enthusiast.',
  og_image_url TEXT DEFAULT '',
  favicon_url TEXT DEFAULT '',
  default_theme VARCHAR(20) NOT NULL DEFAULT 'dark' CHECK (default_theme IN ('dark', 'light')),
  allow_theme_toggle BOOLEAN NOT NULL DEFAULT TRUE,
  accent_color VARCHAR(30) NOT NULL DEFAULT 'electric-blue',
  hero_cta_primary VARCHAR(80) NOT NULL DEFAULT 'Explore My Projects',
  hero_cta_secondary VARCHAR(80) NOT NULL DEFAULT 'Know My Journey',
  nav_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  footer_text VARCHAR(255) NOT NULL DEFAULT 'PK Haris Aswath. Crafted with precision.',
  footer_tagline VARCHAR(255) NOT NULL DEFAULT 'Building Ideas Into Intelligent Digital Experiences.',
  show_resume_button BOOLEAN NOT NULL DEFAULT TRUE,
  maintenance_mode BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 17. admin_activity_logs
CREATE TABLE IF NOT EXISTS admin_activity_logs (
  id SERIAL PRIMARY KEY,
  admin_id INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
  action VARCHAR(80) NOT NULL,
  entity_type VARCHAR(80) NOT NULL,
  entity_id INTEGER,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address VARCHAR(120) DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_admin_logs_created_at ON admin_activity_logs(created_at DESC);
