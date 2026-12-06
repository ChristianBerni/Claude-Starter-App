-- Fundament: Profile und Rollen.
-- Ein Profil pro Nutzer, automatisch beim ersten Login angelegt.
-- Die Rolle setzt nur der Betreiber per SQL, nie der Nutzer selbst.

create type public.user_role as enum ('user', 'betreiber');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  github_login text,
  display_name text,
  avatar_url text,
  role public.user_role not null default 'user',
  created_at timestamptz not null default now()
);

comment on table public.profiles is 'Ein Profil pro Nutzer. Anlegen nur über den Trigger beim Login.';

alter table public.profiles enable row level security;

-- Neue Tabellen werden nicht automatisch für die Data API freigegeben (Projekteinstellung).
-- Rechte deshalb ausdrücklich und so knapp wie möglich vergeben. RLS schränkt zusätzlich auf Zeilen ein.
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;

-- Lesen: nur das eigene Profil.
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

-- Anlegen: nur über den Trigger (security definer), keine Policy für Nutzer.
-- Ändern: vorerst keine Policy. Die Rolle darf der Nutzer nie ändern.
-- Löschen: nur über das Löschen des Kontos (on delete cascade).

-- Profil beim ersten Login aus den GitHub-Daten anlegen.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, github_login, display_name, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data ->> 'user_name',
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
