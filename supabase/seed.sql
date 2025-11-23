-- Seed data for testing
-- Run this after schema.sql

-- Insert sample employer
INSERT INTO public.employers (id, user_id, company_name, company_description, industry, company_size, location)
VALUES
  (gen_random_uuid(), gen_random_uuid(), 'TechCorp Inc.', 'Leading technology company specializing in cloud solutions', 'Technology', '100-500', 'San Francisco, CA'),
  (gen_random_uuid(), gen_random_uuid(), 'DataSystems LLC', 'Enterprise data management and analytics', 'Data & Analytics', '50-100', 'New York, NY'),
  (gen_random_uuid(), gen_random_uuid(), 'StartupHub', 'Innovative startup building next-gen products', 'Startup', '10-50', 'Remote');

-- Insert sample jobs
INSERT INTO public.jobs (employer_id, title, description, requirements, responsibilities, skills_required, job_type, experience_level, work_location, location, salary_min, salary_max, is_active)
SELECT
  e.id,
  'Senior Full Stack Developer',
  'We are looking for an experienced Full Stack Developer to join our growing team. You will work on cutting-edge projects using modern technologies.',
  ARRAY['5+ years of experience', 'Strong problem-solving skills', 'Bachelor degree in Computer Science or related field'],
  ARRAY['Design and implement scalable applications', 'Collaborate with cross-functional teams', 'Mentor junior developers'],
  ARRAY['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'AWS'],
  'full-time',
  'senior',
  'remote',
  'Remote',
  120000,
  180000,
  true
FROM public.employers e
LIMIT 1;

INSERT INTO public.jobs (employer_id, title, description, requirements, responsibilities, skills_required, job_type, experience_level, work_location, location, salary_min, salary_max, is_active)
SELECT
  e.id,
  'Frontend Developer',
  'Join our frontend team to build beautiful, responsive user interfaces.',
  ARRAY['3+ years of React experience', 'Strong CSS skills', 'Portfolio of work'],
  ARRAY['Build reusable components', 'Implement designs', 'Optimize performance'],
  ARRAY['React', 'TypeScript', 'Tailwind CSS', 'Next.js'],
  'full-time',
  'mid',
  'hybrid',
  'San Francisco, CA',
  90000,
  130000,
  true
FROM public.employers e
LIMIT 1;

INSERT INTO public.jobs (employer_id, title, description, requirements, responsibilities, skills_required, job_type, experience_level, work_location, location, salary_min, salary_max, is_active)
SELECT
  e.id,
  'Data Engineer',
  'Build and maintain our data infrastructure and pipelines.',
  ARRAY['4+ years in data engineering', 'Experience with big data technologies', 'SQL expertise'],
  ARRAY['Design data pipelines', 'Optimize data warehouse', 'Ensure data quality'],
  ARRAY['Python', 'SQL', 'Airflow', 'Spark', 'AWS'],
  'full-time',
  'mid',
  'onsite',
  'New York, NY',
  100000,
  150000,
  true
FROM public.employers e
OFFSET 1
LIMIT 1;

INSERT INTO public.jobs (employer_id, title, description, requirements, responsibilities, skills_required, job_type, experience_level, work_location, location, salary_min, salary_max, is_active)
SELECT
  e.id,
  'Junior Software Engineer',
  'Entry-level position for recent graduates passionate about software development.',
  ARRAY['Bachelor degree in CS or related', 'Basic programming skills', 'Eagerness to learn'],
  ARRAY['Write clean code', 'Learn from senior developers', 'Contribute to projects'],
  ARRAY['JavaScript', 'Python', 'Git'],
  'full-time',
  'entry',
  'remote',
  'Remote',
  60000,
  80000,
  true
FROM public.employers e
OFFSET 2
LIMIT 1;

-- Note: You'll need to create actual user accounts and candidate profiles manually
-- or through the signup flow, as we can't create auth.users entries via SQL
