-- Review and apply in an isolated Supabase project first.
create table public.coach_usage_windows (
  scope text primary key,
  window_minute timestamptz not null,
  minute_requests integer not null check (minute_requests >= 0),
  window_day date not null,
  day_units integer not null check (day_units >= 0)
);

alter table public.coach_usage_windows enable row level security;
revoke all on public.coach_usage_windows from public, anon, authenticated, service_role;

create function public.reserve_coach_usage(
  p_user_id uuid,
  p_units integer,
  p_minute_limit integer,
  p_account_day_limit integer,
  p_global_day_limit integer
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  account_scope text := 'account:' || p_user_id::text;
  current_time_utc timestamp;
  current_minute timestamptz;
  current_day date;
  global_usage public.coach_usage_windows%rowtype;
  account_usage public.coach_usage_windows%rowtype;
  global_units integer;
  account_units integer;
  account_requests integer;
begin
  if p_user_id is null
    or coalesce(p_units, 0) not between 1 and 1000
    or coalesce(p_minute_limit, 0) not between 1 and 1000
    or coalesce(p_account_day_limit, 0) not between 1 and 1000000
    or coalesce(p_global_day_limit, 0) not between 1 and 1000000 then
    raise exception 'Invalid Coach usage parameters';
  end if;

  -- Every reservation acquires the global lock first. No counters advance on a denial.
  insert into public.coach_usage_windows values ('global', '-infinity', 0, '-infinity', 0)
  on conflict (scope) do nothing;
  select * into strict global_usage from public.coach_usage_windows where scope = 'global' for update;

  current_time_utc := pg_catalog.timezone('UTC', pg_catalog.clock_timestamp());
  current_minute := pg_catalog.timezone('UTC', pg_catalog.date_trunc('minute', current_time_utc));
  current_day := current_time_utc::date;
  global_units := case when global_usage.window_day = current_day then global_usage.day_units else 0 end;
  if global_units + p_units > p_global_day_limit then
    return 'global_limit';
  end if;

  insert into public.coach_usage_windows values (account_scope, current_minute, 0, current_day, 0)
  on conflict (scope) do nothing;
  select * into strict account_usage from public.coach_usage_windows where scope = account_scope for update;
  account_units := case when account_usage.window_day = current_day then account_usage.day_units else 0 end;
  account_requests := case when account_usage.window_minute = current_minute then account_usage.minute_requests else 0 end;

  if account_requests >= p_minute_limit then
    return 'rate_limited';
  end if;
  if account_units + p_units > p_account_day_limit then
    return 'account_limit';
  end if;

  update public.coach_usage_windows set window_day = current_day, day_units = global_units + p_units
    where scope = 'global';
  update public.coach_usage_windows
    set window_minute = current_minute, minute_requests = account_requests + 1,
      window_day = current_day, day_units = account_units + p_units
    where scope = account_scope;
  return 'allowed';
end;
$$;

revoke all on function public.reserve_coach_usage(uuid, integer, integer, integer, integer)
  from public, anon, authenticated;
grant execute on function public.reserve_coach_usage(uuid, integer, integer, integer, integer) to service_role;
