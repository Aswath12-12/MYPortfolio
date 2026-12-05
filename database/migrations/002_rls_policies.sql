-- ==================================================
-- ASWATH.DEV — ROW LEVEL SECURITY (SUPABASE / POSTGRES)
-- Migration: 002_rls_policies.sql
-- ==================================================
-- Protects sensitive admin tables and ensures public roles
-- (such as Supabase anon/authenticated) can only read
-- published portfolio content and submit contact forms.

ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE education ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE internships ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE leadership_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_settings ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    -- Public read access ONLY for published content
    DROP POLICY IF EXISTS public_read_profiles ON profiles;
    CREATE POLICY public_read_profiles ON profiles FOR SELECT TO anon USING (true);

    DROP POLICY IF EXISTS public_read_settings ON website_settings;
    CREATE POLICY public_read_settings ON website_settings FOR SELECT TO anon USING (true);

    DROP POLICY IF EXISTS public_read_social_links ON social_links;
    CREATE POLICY public_read_social_links ON social_links FOR SELECT TO anon USING (is_visible = true);

    DROP POLICY IF EXISTS public_read_projects ON projects;
    CREATE POLICY public_read_projects ON projects FOR SELECT TO anon USING (publish_status = 'published');

    DROP POLICY IF EXISTS public_read_project_images ON project_images;
    CREATE POLICY public_read_project_images ON project_images FOR SELECT TO anon
      USING (EXISTS (SELECT 1 FROM projects p WHERE p.id = project_images.project_id AND p.publish_status = 'published'));

    DROP POLICY IF EXISTS public_read_achievements ON achievements;
    CREATE POLICY public_read_achievements ON achievements FOR SELECT TO anon USING (publish_status = 'published');

    DROP POLICY IF EXISTS public_read_certifications ON certifications;
    CREATE POLICY public_read_certifications ON certifications FOR SELECT TO anon USING (publish_status = 'published');

    DROP POLICY IF EXISTS public_read_skills ON skills;
    CREATE POLICY public_read_skills ON skills FOR SELECT TO anon USING (publish_status = 'published');

    DROP POLICY IF EXISTS public_read_education ON education;
    CREATE POLICY public_read_education ON education FOR SELECT TO anon USING (publish_status = 'published');

    DROP POLICY IF EXISTS public_read_experiences ON experiences;
    CREATE POLICY public_read_experiences ON experiences FOR SELECT TO anon USING (publish_status = 'published');

    DROP POLICY IF EXISTS public_read_internships ON internships;
    CREATE POLICY public_read_internships ON internships FOR SELECT TO anon USING (publish_status = 'published');

    DROP POLICY IF EXISTS public_read_events ON events;
    CREATE POLICY public_read_events ON events FOR SELECT TO anon USING (publish_status = 'published');

    DROP POLICY IF EXISTS public_read_leadership ON leadership_roles;
    CREATE POLICY public_read_leadership ON leadership_roles FOR SELECT TO anon USING (publish_status = 'published');

    -- Public can ONLY insert contact messages, never read/update/delete them
    DROP POLICY IF EXISTS public_insert_contact ON contact_messages;
    CREATE POLICY public_insert_contact ON contact_messages FOR INSERT TO anon WITH CHECK (true);
  END IF;
END
$$;
