-- Paid unlocks ("Explorer"). Written only by the revenuecat-webhook edge function (service role),
-- so the same entitlement applies on web, iOS and Android. Clients can read their own rows only.
create table public.entitlements (
  user_id uuid not null references auth.users(id) on delete cascade,
  entitlement text not null check (entitlement in ('explorer')),
  active boolean not null default true,
  source text not null default 'revenuecat',   -- revenuecat | promo | manual
  product_id text,
  store text,                                  -- APP_STORE | PLAY_STORE | PROMOTIONAL ...
  expires_at timestamptz,                      -- null = lifetime (one-off purchase)
  updated_at timestamptz not null default now(),
  primary key (user_id, entitlement)
);
alter table public.entitlements enable row level security;
create policy "read own entitlements" on public.entitlements for select to authenticated
  using (user_id = (select auth.uid()));
-- No insert/update/delete policies: only the service role (webhook, dashboard) can change rows.

-- Convenience for RLS/RPC use: does the caller currently hold this entitlement?
create function public.has_entitlement(e text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.entitlements
    where user_id = (select auth.uid()) and entitlement = e and active
      and (expires_at is null or expires_at > now()));
$$;
revoke execute on function public.has_entitlement(text) from public, anon;
grant execute on function public.has_entitlement(text) to authenticated;
-- Grant a friend Explorer by hand: insert into public.entitlements (user_id, entitlement, source) values ('<uuid>','explorer','manual');
