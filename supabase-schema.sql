-- ============================================================
-- Nexus Chat — Supabase Schema
-- Run this in: Supabase Dashboard → SQL Editor
-- ============================================================

-- USER PROFILES (extends Supabase auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text not null,
  avatar_url text,
  bio text default '',
  status text default 'online' check (status in ('online','away','busy','offline')),
  updated_at timestamptz default now()
);
alter table public.profiles enable row level security;
create policy "Public profiles are viewable by authenticated users"
  on public.profiles for select to authenticated using (true);
create policy "Users can update own profile"
  on public.profiles for update to authenticated using (auth.uid() = id);
create policy "Users can insert own profile"
  on public.profiles for insert to authenticated with check (auth.uid() = id);

-- Auto-create profile when a user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- CHATS
create table if not exists public.chats (
  id uuid default gen_random_uuid() primary key,
  type text default 'private' check (type in ('private','group')),
  name text,
  created_at timestamptz default now()
);
alter table public.chats enable row level security;

-- CHAT MEMBERS
create table if not exists public.chat_members (
  chat_id uuid references public.chats on delete cascade,
  user_id uuid references public.profiles on delete cascade,
  joined_at timestamptz default now(),
  primary key (chat_id, user_id)
);
alter table public.chat_members enable row level security;
create policy "Members can view their chats"
  on public.chat_members for select to authenticated
  using (user_id = auth.uid());
create policy "Members can join chats"
  on public.chat_members for insert to authenticated
  with check (user_id = auth.uid());
create policy "Chats viewable by members"
  on public.chats for select to authenticated
  using (id in (select chat_id from public.chat_members where user_id = auth.uid()));
create policy "Authenticated users can create chats"
  on public.chats for insert to authenticated with check (true);

-- MESSAGES
create table if not exists public.messages (
  id uuid default gen_random_uuid() primary key,
  chat_id uuid references public.chats on delete cascade not null,
  sender_id uuid references public.profiles on delete set null,
  content text not null,
  type text default 'text' check (type in ('text','image','file','ai')),
  created_at timestamptz default now()
);
alter table public.messages enable row level security;
create policy "Chat members can read messages"
  on public.messages for select to authenticated
  using (chat_id in (select chat_id from public.chat_members where user_id = auth.uid()));
create policy "Chat members can send messages"
  on public.messages for insert to authenticated
  with check (
    sender_id = auth.uid() and
    chat_id in (select chat_id from public.chat_members where user_id = auth.uid())
  );

-- OTP ROOM CODES (replaces localStorage)
create table if not exists public.otp_codes (
  code char(6) primary key,
  creator_id uuid references public.profiles on delete cascade,
  creator_name text not null,
  expires_at timestamptz not null,
  used boolean default false
);
alter table public.otp_codes enable row level security;
create policy "Anyone authenticated can create OTP"
  on public.otp_codes for insert to authenticated with check (creator_id = auth.uid());
create policy "Anyone authenticated can read OTP"
  on public.otp_codes for select to authenticated using (true);
create policy "Creator can delete OTP"
  on public.otp_codes for update to authenticated using (creator_id = auth.uid());
create policy "Anyone can mark OTP used"
  on public.otp_codes for update to authenticated using (true);

-- Enable Realtime on messages table
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.otp_codes;
