create table public.ruforma_status (
 id smallint primary key check(id=1),
 busy_at int not null check(busy_at between 1 and 100000),
 notice text not null default '' check(length(notice)<=140)
);
alter table public.ruforma_status enable row level security;
revoke all on public.ruforma_status from public, anon, authenticated;
grant select on public.ruforma_status to anon;
create policy read_public_status on public.ruforma_status for select to anon using (id=1);
insert into public.ruforma_status(id,busy_at) values(1,100);