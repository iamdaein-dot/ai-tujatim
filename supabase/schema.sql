-- AI 투자팀 - Supabase 스키마
-- 실행 위치: Supabase Dashboard > SQL Editor > New query 에 이 파일 전체를 붙여넣고 Run
-- 이 파일은 테이블과 RLS(Row Level Security) 정책만 만듭니다. 실제 키는 넣지 않습니다.

-- 1) profiles: 로그인한 이용자 1명당 1행. 닉네임 등 최소 정보만 저장합니다.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  nickname text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2) holdings: 보유 종목. 계정마다 자기 것만 볼 수 있습니다.
-- symbol은 티커 그대로 저장합니다. 예: 005930, NVDA
-- market은 'KR' 또는 'US', currency는 'KRW' 또는 'USD'
create table if not exists public.holdings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  symbol text not null,
  name text not null default '',
  market text not null default 'KR' check (market in ('KR', 'US')),
  currency text not null default 'KRW' check (currency in ('KRW', 'USD')),
  quantity numeric not null check (quantity > 0),
  avg_price numeric not null check (avg_price >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, symbol)
);

-- 3) watchlist: 관심 종목. 보유와 따로 관리합니다.
create table if not exists public.watchlist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  symbol text not null,
  name text not null default '',
  market text not null default 'KR' check (market in ('KR', 'US')),
  created_at timestamptz not null default now(),
  unique (user_id, symbol)
);

-- updated_at 자동 갱신 함수
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_holdings_updated on public.holdings;
create trigger trg_holdings_updated
  before update on public.holdings
  for each row execute function public.set_updated_at();

-- RLS 켜기: 끄면 모든 이용자가 남의 포트폴리오를 볼 수 있으니 반드시 켭니다.
alter table public.profiles enable row level security;
alter table public.holdings enable row level security;
alter table public.watchlist enable row level security;

-- profiles 정책: 본인 것만 읽기/쓰기
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- holdings 정책: 본인 것만 읽기/쓰기/삭제
drop policy if exists "holdings_select_own" on public.holdings;
create policy "holdings_select_own" on public.holdings
  for select using (auth.uid() = user_id);

drop policy if exists "holdings_insert_own" on public.holdings;
create policy "holdings_insert_own" on public.holdings
  for insert with check (auth.uid() = user_id);

drop policy if exists "holdings_update_own" on public.holdings;
create policy "holdings_update_own" on public.holdings
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "holdings_delete_own" on public.holdings;
create policy "holdings_delete_own" on public.holdings
  for delete using (auth.uid() = user_id);

-- watchlist 정책: 본인 것만 읽기/쓰기/삭제
drop policy if exists "watchlist_select_own" on public.watchlist;
create policy "watchlist_select_own" on public.watchlist
  for select using (auth.uid() = user_id);

drop policy if exists "watchlist_insert_own" on public.watchlist;
create policy "watchlist_insert_own" on public.watchlist
  for insert with check (auth.uid() = user_id);

drop policy if exists "watchlist_delete_own" on public.watchlist;
create policy "watchlist_delete_own" on public.watchlist
  for delete using (auth.uid() = user_id);

-- 참고: 전부 지운 빈 상태는 holdings에 행이 0개인 상태입니다.
-- 빈 상태를 예시 종목으로 다시 채우지 마세요. 프론트도 이 규칙을 따릅니다.
