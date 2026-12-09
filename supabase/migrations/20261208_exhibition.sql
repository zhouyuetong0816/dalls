-- Additive exhibition controls. Existing works, owners and stored images stay intact.
begin;
create table if not exists public.exhibition_settings (
 id boolean primary key default true check(id),
 daily_limit integer not null default 20 check(daily_limit between 0 and 1000),
 accepting boolean not null default true
);
insert into public.exhibition_settings(id) values(true) on conflict do nothing;
create table if not exists public.exhibition_days (
 day date primary key,
 used integer not null default 0 check(used>=0)
);
alter table public.exhibition_settings enable row level security;
alter table public.exhibition_days enable row level security;
revoke all on public.exhibition_settings, public.exhibition_days from anon, authenticated;
alter table public.family_members add column if not exists admitted_at timestamptz;
alter table public.family_members add column if not exists removed_at timestamptz;
alter table public.family_members add column if not exists audience boolean not null default false;

create or replace function public.exhibition_status() returns jsonb
language sql stable security definer set search_path=public as $$
 select jsonb_build_object('daily_limit',s.daily_limit,'accepting',s.accepting,
 'day',(now() at time zone 'Asia/Shanghai')::date,
 'used',coalesce(d.used,0),'remaining',greatest(0,s.daily_limit-coalesce(d.used,0)))
 from public.exhibition_settings s left join public.exhibition_days d
 on d.day=(now() at time zone 'Asia/Shanghai')::date where s.id;
$$;
create or replace function public.configure_exhibition(p_limit integer,p_accepting boolean) returns jsonb
language plpgsql security definer set search_path=public as $$
begin
 if not public.is_site_admin() then raise exception 'Administrator required' using errcode='42501'; end if;
 if p_limit is null or p_limit<0 or p_limit>1000 or p_accepting is null then raise exception 'Invalid exhibition settings'; end if;
 update public.exhibition_settings set daily_limit=p_limit,accepting=p_accepting where id;
 return public.exhibition_status();
end; $$;
create or replace function public.enforce_exhibition() returns trigger
language plpgsql security definer set search_path=public as $$
declare settings public.exhibition_settings; today date; count_used integer;
begin
 if tg_op='UPDATE' then
  if new.audience is distinct from old.audience or new.admitted_at is distinct from old.admitted_at then
   raise exception 'Immutable admission';
  end if;
  if new.removed_at is distinct from old.removed_at and not public.is_site_admin() then
   raise exception 'Administrator required' using errcode='42501';
  end if;
  return new;
 end if;
 new.removed_at=null; new.admitted_at=now(); new.audience=not public.is_site_admin();
 if not new.audience then return new; end if;
 -- A shared lock row serializes submissions from BOTH clients and settings changes.
 select * into settings from public.exhibition_settings where id for update;
 if not settings.accepting then raise exception 'EXHIBITION_PAUSED: 作者暂时关闭了公开入档，仍可保存本机作品和图片。'; end if;
 today=(now() at time zone 'Asia/Shanghai')::date;
 insert into public.exhibition_days(day) values(today) on conflict do nothing;
 select used into count_used from public.exhibition_days where day=today;
 if count_used>=settings.daily_limit then raise exception 'EXHIBITION_FULL: 今日公开入档名额已满，请保存本机作品或图片，明天再试。'; end if;
 update public.exhibition_days set used=used+1 where day=today;
 return new;
end; $$;
drop trigger if exists exhibition_admission on public.family_members;
create trigger exhibition_admission before insert or update on public.family_members for each row execute function public.enforce_exhibition();
-- Anonymous visitors see only published rows; admins can review and restore removed works.
drop policy if exists "Read shared dolls" on public.family_members;
drop policy if exists "Read authenticated dolls" on public.family_members;
create policy "Read shared dolls" on public.family_members for select to anon using(removed_at is null);
create policy "Read authenticated dolls" on public.family_members for select to authenticated
 using(removed_at is null or public.is_site_admin());
drop policy if exists "Administrator deletes dolls" on public.family_members;
revoke delete on public.family_members from authenticated;
create or replace function public.moderate_exhibition(p_id text,p_removed boolean,p_revision integer) returns void
language plpgsql security definer set search_path=public as $$
begin
 if not public.is_site_admin() then raise exception 'Administrator required' using errcode='42501'; end if;
 if p_removed is null then raise exception 'Invalid moderation'; end if;
 update public.family_members set removed_at=case when p_removed then now() else null end,revision=revision+1
 where id=p_id and revision=p_revision;
 if not found then raise exception '作品已更新，请刷新后重试。'; end if;
end; $$;
-- Only tombstone IDs are public, so old cached records cannot reappear in the gallery.
create or replace function public.exhibition_removed_ids() returns setof text
language sql stable security definer set search_path=public as $$
 select id from public.family_members where removed_at is not null;
$$;
revoke all on function public.exhibition_status(),public.configure_exhibition(integer,boolean),public.moderate_exhibition(text,boolean,integer),public.exhibition_removed_ids(),public.enforce_exhibition() from public,anon,authenticated;
grant execute on function public.exhibition_status(),public.exhibition_removed_ids() to anon,authenticated;
grant execute on function public.configure_exhibition(integer,boolean),public.moderate_exhibition(text,boolean,integer) to authenticated;
notify pgrst,'reload schema';
commit;
