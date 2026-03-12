-- ============================================
-- 맛도리원정대 공동 맛집 지도 - DB Schema
-- Supabase SQL Editor에서 실행하세요
-- ============================================

-- 1. profiles 테이블
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  display_name text not null,
  avatar_url text,
  role text not null default 'pending' check (role in ('pending', 'member', 'admin')),
  bio text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 2. restaurants 테이블
create table public.restaurants (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  address text not null,
  road_address text,
  latitude double precision not null,
  longitude double precision not null,
  category text not null check (category in ('한식', '중식', '일식', '양식', '카페', '분식', '치킨', '피자', '패스트푸드', '기타')),
  one_line_description text,
  recommended_menu text,
  price_range text check (price_range in ('~5천원', '5천~1만원', '1~2만원', '2~3만원', '3만원~')),
  visit_date date,
  created_by uuid references public.profiles(id) on delete set null not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 3. restaurant_photos 테이블
create table public.restaurant_photos (
  id uuid default gen_random_uuid() primary key,
  restaurant_id uuid references public.restaurants(id) on delete cascade not null,
  uploaded_by uuid references public.profiles(id) on delete set null not null,
  image_url text not null,
  caption text,
  created_at timestamptz default now() not null
);

-- 4. restaurant_reviews 테이블
create table public.restaurant_reviews (
  id uuid default gen_random_uuid() primary key,
  restaurant_id uuid references public.restaurants(id) on delete cascade not null,
  author_id uuid references public.profiles(id) on delete set null not null,
  rating integer not null check (rating >= 1 and rating <= 5),
  content text not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- ============================================
-- 인덱스
-- ============================================
create index idx_restaurants_created_by on public.restaurants(created_by);
create index idx_restaurants_category on public.restaurants(category);
create index idx_restaurant_photos_restaurant on public.restaurant_photos(restaurant_id);
create index idx_restaurant_reviews_restaurant on public.restaurant_reviews(restaurant_id);
create index idx_restaurant_reviews_author on public.restaurant_reviews(author_id);

-- ============================================
-- 트리거: updated_at 자동 갱신
-- ============================================
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger on_profiles_updated
  before update on public.profiles
  for each row execute function public.handle_updated_at();

create trigger on_restaurants_updated
  before update on public.restaurants
  for each row execute function public.handle_updated_at();

create trigger on_reviews_updated
  before update on public.restaurant_reviews
  for each row execute function public.handle_updated_at();

-- ============================================
-- 트리거: 회원가입 시 프로필 자동 생성
-- ============================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, display_name, avatar_url, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url',
    'pending'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================
-- RLS 정책
-- ============================================

-- profiles
alter table public.profiles enable row level security;

create policy "profiles_select_public"
  on public.profiles for select
  to authenticated, anon
  using (true);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- restaurants
alter table public.restaurants enable row level security;

create policy "restaurants_select_public"
  on public.restaurants for select
  to authenticated, anon
  using (true);

create policy "restaurants_insert_member"
  on public.restaurants for insert
  to authenticated
  with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('member', 'admin')
    )
  );

create policy "restaurants_update_owner_or_admin"
  on public.restaurants for update
  to authenticated
  using (
    created_by = auth.uid() or
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "restaurants_delete_admin"
  on public.restaurants for delete
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- restaurant_photos
alter table public.restaurant_photos enable row level security;

create policy "photos_select_public"
  on public.restaurant_photos for select
  to authenticated, anon
  using (true);

create policy "photos_insert_member"
  on public.restaurant_photos for insert
  to authenticated
  with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('member', 'admin')
    )
  );

create policy "photos_delete_owner_or_admin"
  on public.restaurant_photos for delete
  to authenticated
  using (
    uploaded_by = auth.uid() or
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- restaurant_reviews
alter table public.restaurant_reviews enable row level security;

create policy "reviews_select_public"
  on public.restaurant_reviews for select
  to authenticated, anon
  using (true);

create policy "reviews_insert_member"
  on public.restaurant_reviews for insert
  to authenticated
  with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('member', 'admin')
    )
  );

create policy "reviews_update_owner_or_admin"
  on public.restaurant_reviews for update
  to authenticated
  using (
    author_id = auth.uid() or
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

create policy "reviews_delete_owner_or_admin"
  on public.restaurant_reviews for delete
  to authenticated
  using (
    author_id = auth.uid() or
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- ============================================
-- Storage 버킷 (Supabase Dashboard에서도 설정 가능)
-- ============================================
insert into storage.buckets (id, name, public)
values ('restaurant-photos', 'restaurant-photos', true)
on conflict do nothing;

create policy "photos_storage_select"
  on storage.objects for select
  to authenticated, anon
  using (bucket_id = 'restaurant-photos');

create policy "photos_storage_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'restaurant-photos' and
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('member', 'admin')
    )
  );

create policy "photos_storage_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'restaurant-photos' and
    (
      (storage.foldername(name))[1] = auth.uid()::text or
      exists (
        select 1 from public.profiles
        where id = auth.uid() and role = 'admin'
      )
    )
  );
