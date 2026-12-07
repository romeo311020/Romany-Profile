create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  category text not null check (category in ('web', 'design')),
  cover_label text not null default 'SELECTED PROJECT',
  cover_title text not null default '',
  cover_class text not null default 'cover-brand',
  tags text[] not null default '{}',
  preview_url text not null default '',
  source_url text not null default '',
  download_url text not null default '',
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.projects enable row level security;
grant select on public.admin_users to authenticated;
grant select on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;

create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

revoke all on function public.is_portfolio_admin() from public;
grant execute on function public.is_portfolio_admin() to authenticated;

drop policy if exists "Admins can read own membership" on public.admin_users;
create policy "Admins can read own membership"
  on public.admin_users for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "Published projects are public" on public.projects;
create policy "Published projects are public"
  on public.projects for select to anon, authenticated
  using (is_published or public.is_portfolio_admin());

drop policy if exists "Admins can manage projects" on public.projects;
create policy "Admins can manage projects"
  on public.projects for all to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

insert into public.projects
  (slug, title, description, category, cover_label, cover_title, cover_class, tags, preview_url, source_url, download_url, sort_order)
values
  ('eduvo', 'EDUVO', 'منصة تعليمية عربية تساعد الطلاب في رحلتهم الدراسية وتنظيم المذاكرة والوصول إلى الأدوات والمحتوى التعليمي.', 'web', 'EDTECH / EDUCATION', 'EDUVO.', 'cover-eduvo', array['Education', 'Web Platform', 'Student Tools'], 'https://eduvo-taupe.vercel.app/', 'https://romeo311020.github.io/EDUVO/', 'https://upload.app/download/eduvo/eduvo.auwu/947d95ccb1afb84727fc79324b23fa2edc317f415d9a5c002e53dbbc675c8677', 1),
  ('romeo', 'ROMEO LIVE TV', 'تجربة ويب مستوحاة من منصات المحتوى والترفيه، مع اهتمام بالهوية البصرية وتنظيم الأقسام.', 'web', 'MEDIA / WEB', 'ROMEO LIVE TV', 'cover-romeo', array['Web Design', 'Media', 'Branding'], 'https://romeo311020.github.io/romeo-live-tv-31/', 'https://github.com/romeo311020/romeo-live-tv-31', '', 2),
  ('mina-diad', 'منصة مستر مينا دياب', 'منصة تعليمية مخصصة لعرض المحتوى وتنظيم تجربة الطالب.', 'web', 'EDUCATION / MATH', 'M²', 'cover-math', array['Education', 'Mathematics', 'Web Platform'], 'https://romeo311020.github.io/mina-diad/', '', '', 3),
  ('educational-path', 'منصة مسارك التعليمي', 'مشروع تعليمي لتنظيم المسار الدراسي والوصول إلى المحتوى حسب احتياجات الطالب. المنصة حاليًا تحت الصيانة.', 'web', 'EDUCATION / PLATFORM', 'مسارك.', 'cover-path', array['Education', 'Learning Path', 'In Maintenance'], 'https://romeo311020.github.io/Your-educational-path-/', '', '', 4),
  ('portfolio', 'الهوية الشخصية', 'حضور رقمي يجمع البرمجة والتصميم، ويعرض المهارات والمشاريع بطريقة واضحة ومتناسقة.', 'design', 'PERSONAL BRAND', '<RG/>', 'cover-brand', array['Visual Identity', 'Portfolio', 'UI / UX'], 'https://romany-profile.vercel.app/', 'https://github.com/romeo311020/romany-garges-portfolio', '', 5),
  ('noura-market', 'نُورَا MARKET', 'تصور تجريبي لواجهة متجر إلكتروني للمنتجات المحلية، يركز على سهولة اكتشاف المنتجات وتجربة شراء واضحة. Concept غير منفذ بعد.', 'web', 'CONCEPT / E-COMMERCE', 'نُورَا', 'cover-concept-market', array['Concept', 'E-commerce', 'UI / UX'], '', '', '', 6),
  ('darb-travel', 'دَرْب', 'تصور تجريبي لمنصة رحلات ثقافية داخل مصر، تعرض المسارات والأماكن والتفاصيل العملية للزيارة. Concept غير منفذ بعد.', 'web', 'CONCEPT / CULTURE', 'دَرْب', 'cover-concept-travel', array['Concept', 'Travel', 'Web Design'], '', '', '', 7),
  ('flow-finance', 'FLOW FINANCE', 'تصور تجريبي للوحة متابعة مصروفات شخصية، مع عرض مبسط للميزانية والإنفاق الشهري. Concept غير منفذ بعد.', 'web', 'CONCEPT / DASHBOARD', 'FLOW', 'cover-concept-flow', array['Concept', 'Dashboard', 'Data UI'], '', '', '', 8)
on conflict (slug) do nothing;

update public.projects
set preview_url = 'https://romany-profile.vercel.app/',
    source_url = 'https://github.com/romeo311020/romany-garges-portfolio'
where slug = 'portfolio';

-- Create an Auth user in Supabase first, then add that user's UUID here as an admin.
-- insert into public.admin_users (user_id) values ('YOUR-AUTH-USER-UUID');