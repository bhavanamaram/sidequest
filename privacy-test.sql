-- Run as project owner on a test instance. No changes retained.
begin;
insert into auth.users(id) values ('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002');
set local role authenticated;
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000001';
insert into public.stamps(day,i,note,photo,shared) values(current_date,1,'private','',false),(current_date-1,2,'shared','',true);
insert into public.pals(recipient,alias) values('00000000-0000-4000-8000-000000000002','A');
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000002';
do $$begin if exists(select from public.stamps) then raise exception 'pending access'; end if; end$$;
insert into public.pals(recipient,alias) values('00000000-0000-4000-8000-000000000001','B');
do $$begin if (select count(*) from public.stamps)<>1 or exists(select from public.stamps where not shared) then raise exception 'friend access'; end if; end$$;
insert into public.duets(guest,quest) values('00000000-0000-4000-8000-000000000001',2);
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000001';
select public.duet_move(id,'accept') from public.duet_list();
select public.duet_move(id,'submit','data:image/jpeg;base64,/9j/'||repeat('A',130)) from public.duet_list();
set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000002';
do $$declare k uuid;begin
 select id into strict k from public.duet_list();
 if has_table_privilege('authenticated','public.duets','SELECT') then raise exception 'table exposed';end if;
 begin perform public.duet_move(k,'reveal');raise exception 'early access';
 exception when others then if sqlerrm <> 'not available' then raise;end if;end;
 perform public.duet_move(k,'submit','data:image/jpeg;base64,/9j/'||repeat('B',130));
 if jsonb_array_length(public.duet_move(k,'reveal'))<>2 then raise exception 'missing photos';end if;
end$$;
rollback;
