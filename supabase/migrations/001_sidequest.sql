create table public.profiles (
 id uuid primary key references auth.users on delete cascade,
 handle text unique not null check (handle ~ '^[a-z0-9_]{3,24}$')
);
create table public.friendships (
 sender uuid references public.profiles on delete cascade,
 recipient uuid references public.profiles on delete cascade,
 accepted boolean not null default false,
 primary key(sender,recipient), check(sender<>recipient)
);
create unique index friend_pair on public.friendships(least(sender,recipient),greatest(sender,recipient));
create table public.recaps (
 id uuid primary key default gen_random_uuid(), author uuid not null references public.profiles on delete cascade,
 day date not null, title text not null, venue text not null, note text not null default '',
 photo text, shared boolean not null default false, created_at timestamptz default now(),
 unique(author,day), check(photo is null or split_part(photo,'/',1)=author::text)
);
alter table public.profiles enable row level security;
alter table public.friendships enable row level security;
alter table public.recaps enable row level security;
create policy directory on public.profiles for select to authenticated using(true);
create policy register on public.profiles for insert to authenticated with check(auth.uid()=id);
create policy parties on public.friendships for select to authenticated using(auth.uid() in (sender,recipient));
create policy invite on public.friendships for insert to authenticated with check(sender=auth.uid() and not accepted);
revoke update on public.friendships from authenticated;
grant update(accepted) on public.friendships to authenticated;
create policy accept on public.friendships for update to authenticated using(recipient=auth.uid()) with check(recipient=auth.uid());
create policy remove on public.friendships for delete to authenticated using(auth.uid() in(sender,recipient));
create policy publish on public.recaps for insert to authenticated with check(author=auth.uid());
create policy read_recaps on public.recaps for select to authenticated using(author=auth.uid() or (shared and exists(select 1 from public.friendships f where f.accepted and ((f.sender=author and f.recipient=auth.uid()) or (f.recipient=author and f.sender=auth.uid())))));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('recaps','recaps',false,5242880,array['image/jpeg','image/png','image/webp']);
create policy upload on storage.objects for insert to authenticated with check(bucket_id='recaps' and (storage.foldername(name))[1]=auth.uid()::text);
create policy read_photo on storage.objects for select to authenticated using(bucket_id='recaps' and ((storage.foldername(name))[1]=auth.uid()::text or exists(select 1 from public.recaps r where r.photo=storage.objects.name)));
create policy discard on storage.objects for delete to authenticated using(bucket_id='recaps' and (storage.foldername(name))[1]=auth.uid()::text);
