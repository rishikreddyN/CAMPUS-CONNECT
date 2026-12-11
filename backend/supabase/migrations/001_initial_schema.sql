create extension if not exists pgcrypto;

create table if not exists public.departments (
  id text primary key,
  name text not null,
  description text,
  contact_email text,
  operating_hours text,
  availability text
);

create table if not exists public.support_categories (
  id text primary key,
  label text not null,
  description text
);

create table if not exists public.support_category_departments (
  category_id text references public.support_categories(id) on delete cascade,
  department_id text references public.departments(id) on delete cascade,
  primary key (category_id, department_id)
);

create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  reference_id text unique not null,
  verification_hash text not null,
  status text not null default 'Submitted' check (status in ('Submitted', 'Under Review', 'In Progress', 'Resolved')),
  consent_given boolean not null default false check (consent_given = true),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.referral_categories (
  referral_id uuid references public.referrals(id) on delete cascade,
  category_id text references public.support_categories(id),
  primary key (referral_id, category_id)
);

create table if not exists public.referral_departments (
  id uuid primary key default gen_random_uuid(),
  referral_id uuid references public.referrals(id) on delete cascade,
  department_id text references public.departments(id),
  summary text not null,
  created_at timestamptz default now(),
  unique (referral_id, department_id)
);

create index if not exists referrals_reference_id_idx on public.referrals(reference_id);
create index if not exists referral_categories_category_id_idx on public.referral_categories(category_id);
create index if not exists referral_departments_referral_id_idx on public.referral_departments(referral_id);
create index if not exists support_category_departments_department_id_idx on public.support_category_departments(department_id);

alter table public.departments enable row level security;
alter table public.support_categories enable row level security;
alter table public.support_category_departments enable row level security;
alter table public.referrals enable row level security;
alter table public.referral_categories enable row level security;
alter table public.referral_departments enable row level security;

revoke all on public.departments from anon, authenticated;
revoke all on public.support_categories from anon, authenticated;
revoke all on public.support_category_departments from anon, authenticated;
revoke all on public.referrals from anon, authenticated;
revoke all on public.referral_categories from anon, authenticated;
revoke all on public.referral_departments from anon, authenticated;

create or replace function public.create_referral_transaction(
  p_reference_id text,
  p_verification_hash text,
  p_consent_given boolean,
  p_category_ids text[],
  p_department_summaries jsonb
)
returns setof public.referrals
language plpgsql
security definer
set search_path = public
as $$
declare
  inserted_referral public.referrals;
  summary_item jsonb;
begin
  if p_consent_given is not true then
    raise exception 'Explicit consent is required'
      using errcode = '23514';
  end if;

  if coalesce(cardinality(p_category_ids), 0) = 0 then
    raise exception 'At least one support category is required'
      using errcode = '23514';
  end if;

  if p_department_summaries is null
     or jsonb_typeof(p_department_summaries) <> 'array'
     or jsonb_array_length(p_department_summaries) = 0 then
    raise exception 'Each selected department must have one summary'
      using errcode = '23514';
  end if;

  insert into public.referrals (reference_id, verification_hash, consent_given)
  values (p_reference_id, p_verification_hash, p_consent_given)
  returning * into inserted_referral;

  insert into public.referral_categories (referral_id, category_id)
  select inserted_referral.id, category_id
  from unnest(p_category_ids) as category_id;

  for summary_item in select * from jsonb_array_elements(p_department_summaries)
  loop
    insert into public.referral_departments (referral_id, department_id, summary)
    values (
      inserted_referral.id,
      summary_item->>'departmentId',
      summary_item->>'summary'
    );
  end loop;

  return next inserted_referral;
end;
$$;

revoke all on function public.create_referral_transaction(text, text, boolean, text[], jsonb) from public, anon, authenticated;
grant execute on function public.create_referral_transaction(text, text, boolean, text[], jsonb) to service_role;
