-- Create organizations table
create table public.organizations (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create org_members table
create table public.org_members (
    org_id uuid references public.organizations(id) on delete cascade not null,
    user_id uuid references auth.users(id) on delete cascade not null,
    role text check (role in ('admin', 'recruiter')) not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    primary key (org_id, user_id)
);

-- Create requirements table
create table public.requirements (
    id uuid primary key default gen_random_uuid(),
    org_id uuid references public.organizations(id) on delete cascade not null,
    title text not null,
    raw_jd_text text,
    jd_file_path text,
    parsed_jd jsonb,
    created_by uuid references auth.users(id) on delete set null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create candidates table
create table public.candidates (
    id uuid primary key default gen_random_uuid(),
    org_id uuid references public.organizations(id) on delete cascade not null,
    requirement_id uuid references public.requirements(id) on delete cascade not null,
    name text,
    email text,
    phone text,
    resume_file_path text,
    raw_text text,
    parsed_profile jsonb,
    status text check (status in ('queued', 'parsing', 'scoring', 'verifying', 'done', 'error')) default 'queued' not null,
    error text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create scores table
create table public.scores (
    id uuid primary key default gen_random_uuid(),
    candidate_id uuid references public.candidates(id) on delete cascade not null,
    requirement_id uuid references public.requirements(id) on delete cascade not null,
    fit_score integer,
    fit_breakdown jsonb,
    trust_score integer,
    trust_level text check (trust_level in ('High', 'Medium', 'Low')),
    trust_breakdown jsonb,
    recommendation_tier text check (recommendation_tier in ('strong_match_high_trust', 'strong_match_low_trust', 'weak_match', 'contradicted')),
    red_flags jsonb,
    green_flags jsonb,
    followup_questions jsonb,
    evidence jsonb,
    model_used text,
    prompt_version text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create audit_log table
create table public.audit_log (
    id uuid primary key default gen_random_uuid(),
    org_id uuid references public.organizations(id) on delete cascade not null,
    user_id uuid references auth.users(id) on delete set null,
    action text not null,
    entity text not null,
    entity_id uuid,
    meta jsonb,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Helper function to check if the current user is a member of an organization
create or replace function public.is_org_member(org_id uuid)
returns boolean security definer as $$
begin
    return exists (
        select 1 
        from public.org_members 
        where org_members.org_id = $1 
          and org_members.user_id = auth.uid()
    );
end;
$$ language plpgsql;

-- Enable Row Level Security (RLS) on all tables
alter table public.organizations enable row level security;
alter table public.org_members enable row level security;
alter table public.requirements enable row level security;
alter table public.candidates enable row level security;
alter table public.scores enable row level security;
alter table public.audit_log enable row level security;

-- Setup RLS Policies

-- 1. Organizations Policies
create policy "Users can view their own organization"
    on public.organizations for select
    using ( public.is_org_member(id) );

-- 2. Org Members Policies
create policy "Users can view members of their organization"
    on public.org_members for select
    using ( public.is_org_member(org_id) );

create policy "Admins can manage members of their organization"
    on public.org_members for all
    using (
        exists (
            select 1 
            from public.org_members 
            where org_members.org_id = org_members.org_id 
              and org_members.user_id = auth.uid() 
              and org_members.role = 'admin'
        )
    );

-- 3. Requirements Policies
create policy "Users can perform all operations on requirements in their org"
    on public.requirements for all
    using ( public.is_org_member(org_id) )
    with check ( public.is_org_member(org_id) );

-- 4. Candidates Policies
create policy "Users can perform all operations on candidates in their org"
    on public.candidates for all
    using ( public.is_org_member(org_id) )
    with check ( public.is_org_member(org_id) );

-- 5. Scores Policies
create policy "Users can perform all operations on scores in their candidate's org"
    on public.scores for all
    using (
        exists (
            select 1 
            from public.candidates 
            where candidates.id = scores.candidate_id 
              and public.is_org_member(candidates.org_id)
        )
    );

-- 6. Audit Log Policies
create policy "Users can view audit log of their organization"
    on public.audit_log for select
    using ( public.is_org_member(org_id) );

create policy "System can insert audit logs"
    on public.audit_log for insert
    with check ( public.is_org_member(org_id) );
