-- Optional: sample approved jobs so the board looks alive on first run.
-- Run AFTER schema.sql. Delete these once you've sourced real listings.

insert into jobs (slug, title, company, location, job_type, seniority, category, tags, description, apply_url, salary_min, salary_max, currency, is_featured, is_paid, status, source, approved_at)
values
(
  'senior-frontend-engineer-at-paystack-demo1', 'Senior Frontend Engineer', 'Paystack', 'Lagos, Nigeria',
  'national', 'senior', 'Engineering', array['React','TypeScript','Next.js'],
  'We are looking for a Senior Frontend Engineer to build delightful payment experiences used across Africa. You will own features end to end, mentor mid-level engineers, and shape our design system.

Requirements:
- 5+ years building production web apps
- Deep React + TypeScript experience
- Care about accessibility and performance',
  'https://example.com/apply/1', 8000000, 14000000, 'NGN', true, true, 'approved', 'manual', now()
),
(
  'backend-engineer-remote-at-andela-demo2', 'Backend Engineer (Remote)', 'Andela', 'Remote (Worldwide)',
  'remote_anywhere', 'mid', 'Engineering', array['Python','Django','PostgreSQL'],
  'Join a distributed team building tools for global engineering teams. Work from anywhere in a timezone overlapping GMT+1. USD compensation.

You will:
- Design and ship REST APIs
- Work closely with product
- Improve reliability and test coverage',
  'https://example.com/apply/2', 60000, 90000, 'USD', true, true, 'approved', 'manual', now()
),
(
  'product-designer-at-kuda-demo3', 'Product Designer', 'Kuda', 'Lagos, Nigeria (Hybrid)',
  'national', 'mid', 'Design', array['Figma','UX','Mobile'],
  'Design intuitive banking experiences for millions of Nigerians. You will run research, prototype quickly, and partner with engineers to ship.',
  'https://example.com/apply/3', 5000000, 9000000, 'NGN', false, true, 'approved', 'manual', now()
),
(
  'devops-engineer-remote-emea-at-gitlab-demo4', 'DevOps Engineer (Remote, EMEA)', 'GitLab', 'Remote (EMEA)',
  'remote_international', 'senior', 'Engineering', array['Kubernetes','Terraform','AWS'],
  'Fully remote role open to candidates in EMEA including Nigeria. Help run infrastructure at scale. Paid in USD.

We value async communication and documentation-first culture.',
  'https://example.com/apply/4', 70000, 110000, 'USD', false, true, 'approved', 'manual', now()
),
(
  'junior-data-analyst-at-flutterwave-demo5', 'Junior Data Analyst', 'Flutterwave', 'Lagos, Nigeria',
  'national', 'junior', 'Data', array['SQL','Python','Dashboards'],
  'Great entry-level role for a data-curious analyst. You will build dashboards, answer business questions with data, and support the growth team.',
  'https://example.com/apply/5', 3000000, 5000000, 'NGN', false, true, 'approved', 'manual', now()
);
