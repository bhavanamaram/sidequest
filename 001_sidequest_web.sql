-- Website baseline for a NEW Supabase project. Already installed on the hosted site.
begin;
create table public.pals (
 sender uuid default auth.uid() references auth.users on delete cascade,
 recipient uuid references auth.users on delete cascade,
 alias varchar(28) not null,
 primary key(sender,recipient), check(sender<>recipient)
);
create table public.stamps (
 owner uuid default auth.uid() references auth.users on delete cascade,
 day date check(day between '2020-01-01' and '2100-01-01'),
 i smallint not null check(i between 0 and 7),
 note varchar(400) not null,
 photo text not null check(length(photo)<650000 and (photo='' or photo like 'data:image/jpeg;base64,%')),
 shared boolean default false not null, mission varchar(450), primary key(owner,day)
);
alter table public.pals enable row level security;
alter table public.stamps enable row level security;
revoke all on public.pals, public.stamps from public,anon,authenticated;
grant select,insert,delete on public.pals to authenticated;
grant select,insert,update(shared) on public.stamps to authenticated;
create policy participants on public.pals for select to authenticated using(auth.uid() in(sender,recipient));
create policy request on public.pals for insert to authenticated with check(sender=auth.uid());
create policy disconnect on public.pals for delete to authenticated using(auth.uid() in(sender,recipient));
create policy journal on public.stamps for select to authenticated using(
 owner=auth.uid() or (shared
 and exists(select from public.pals where sender=owner and recipient=auth.uid())
 and exists(select from public.pals where sender=auth.uid() and recipient=owner)));
create policy collect on public.stamps for insert to authenticated with check(owner=auth.uid());
create policy publish on public.stamps for update to authenticated using(owner=auth.uid()) with check(owner=auth.uid());
commit;
