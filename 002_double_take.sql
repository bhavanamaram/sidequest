-- Apply after 001_sidequest_web.sql
begin;
create table public.duets (
 id uuid primary key default gen_random_uuid(), host uuid not null default auth.uid(),
 guest uuid not null, quest int not null check(quest between 0 and 7),
 started timestamptz not null default now(), accepted boolean not null default false,
 left_pic text, right_pic text,
 foreign key(host,guest) references public.pals(sender,recipient) on delete cascade,
 foreign key(guest,host) references public.pals(sender,recipient) on delete cascade
);
alter table public.duets enable row level security;
revoke all on public.duets from anon,authenticated,public;
grant insert(guest,quest) on public.duets to authenticated;
create policy invite on public.duets for insert to authenticated with check(host=auth.uid());
create function public.duet_list()
returns table(id uuid,host uuid,guest uuid,quest int,accepted boolean,mine boolean,ready boolean)
language sql stable security definer set search_path='' as $$
 select id,host,guest,quest,accepted,
 (case when auth.uid()=host then left_pic else right_pic end) is not null,
 left_pic is not null and right_pic is not null
 from public.duets where auth.uid() in(host,guest) order by started desc
$$;
create function public.duet_move(target uuid,op text,pic text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare d public.duets; me uuid:=auth.uid();
begin
 select * into strict d from public.duets where id=target and me in(host,guest) for update;
 if op='accept' and me=d.guest then
  update public.duets set accepted=true where id=target;
 elsif op='cancel' and not d.accepted then
  delete from public.duets where id=target;
 elsif op='submit' and d.accepted and length(pic) between 100 and 650000
 and pic ~ '^data:image/jpeg;base64,/9j/[a-zA-Z0-9+/]+=*$' then
  if me=d.host and d.left_pic is null then
   update public.duets set left_pic=pic where id=target;
  elsif me=d.guest and d.right_pic is null then
   update public.duets set right_pic=pic where id=target;
  else raise exception 'already submitted'; end if;
 elsif op='reveal' and d.left_pic is not null and d.right_pic is not null then
  return jsonb_build_array(d.left_pic,d.right_pic);
 else raise exception 'not available';end if;
 return 'true'::jsonb;
end$$;
revoke execute on function public.duet_move(uuid,text,text), public.duet_list() from public,anon;
grant execute on function public.duet_move(uuid,text,text), public.duet_list() to authenticated;
commit;
