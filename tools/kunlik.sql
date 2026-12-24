create table fk.dc(
  day date not null,
  player uuid not null references fk.players(id) on delete cascade,
  pts int not null check (pts between 0 and 2600),
  a smallint not null, b smallint not null,
  n smallint not null default 1,
  claimed boolean not null default false,
  at timestamptz not null default now(),
  primary key(day, player));
create index dc_player_idx on fk.dc(player);
alter table fk.dc enable row level security;
revoke all on fk.dc from public, anon, authenticated;

create function fk.dc_day() returns date language sql stable set search_path to '' as
$$ select (now() at time zone 'Asia/Tashkent')::date $$;

create function fk.dc_rank(p_day date) returns table(player uuid, pts int, a smallint, b smallint, n smallint, pl int)
language sql stable set search_path to '' as $$
  select d.player, d.pts, d.a, d.b, d.n, (row_number() over (order by d.pts desc, d.at, d.player))::int from fk.dc d where d.day = p_day $$;

-- kuniga uch marta, eng yaxshisi qoladi; yarim tunda tugagan o'yin uchun 15 daqiqa muhlat
create function public.fk_dc_put(p_id uuid, p_key text, p_day date, p_pts int, p_a int, p_b int) returns json
language plpgsql security definer set search_path to '' as $$
declare t date := fk.dc_day(); c int;
begin
  perform fk.auth(p_id, p_key);
  if p_day is null or not (p_day = t or p_day = t - 1 and (now() at time zone 'Asia/Tashkent')::time < time '00:15') then raise exception 'day'; end if;
  if p_pts is null or p_pts not between 0 and 2600 or p_a is null or p_a not between 0 and 30 or p_b is null or p_b not between 0 and 30 then raise exception 'data'; end if;
  delete from fk.dc where day < t - 14;
  insert into fk.dc as d(day, player, pts, a, b) values (p_day, p_id, p_pts, p_a, p_b)
    on conflict (day, player) do update set n = d.n + 1, pts = greatest(d.pts, excluded.pts),
      a = case when excluded.pts > d.pts then excluded.a else d.a end, b = case when excluded.pts > d.pts then excluded.b else d.b end,
      at = case when excluded.pts > d.pts then now() else d.at end
    where d.n < 3;
  get diagnostics c = row_count;
  if c = 0 then raise exception 'limit'; end if;
  return (select json_build_object('pl', r.pl, 'pts', r.pts, 'n', r.n) from fk.dc_rank(p_day) r where r.player = p_id);
end $$;

create function public.fk_dc_list(p_id uuid default null, p_key text default null) returns json
language plpgsql stable security definer set search_path to '' as $$
declare t date := fk.dc_day();
begin
  if p_id is not null then perform fk.auth(p_id, p_key); end if;
  return json_build_object('day', t, 'n', (select count(*) from fk.dc where day = t),
    'list', coalesce((select json_agg(json_build_object('by', p.name, 'pts', r.pts, 'a', r.a, 'b', r.b, 'pl', r.pl, 'me', r.player is not distinct from p_id) order by r.pl)
       from fk.dc_rank(t) r join fk.players p on p.id = r.player where r.pl <= 50), '[]'::json),
    'me', (select json_build_object('pl', r.pl, 'pts', r.pts, 'a', r.a, 'b', r.b, 'n', r.n) from fk.dc_rank(t) r where r.player = p_id),
    'last', coalesce((select json_agg(json_build_object('by', p.name, 'pts', r.pts, 'pl', r.pl) order by r.pl)
       from fk.dc_rank(t - 1) r join fk.players p on p.id = r.player where r.pl <= 3), '[]'::json));
end $$;

-- tugagan kunlarning birinchi uch o'rni, kamida uch kishi qatnashgan bo'lsa, bir marta
create function public.fk_dc_claim(p_id uuid, p_key text) returns json
language plpgsql security definer set search_path to '' as $$
declare r record; z int; o jsonb := '[]'::jsonb;
begin
  perform fk.auth(p_id, p_key);
  for r in select d.day from fk.dc d where d.player = p_id and not d.claimed and d.day < fk.dc_day() for update loop
    update fk.dc set claimed = true where fk.dc.day = r.day and fk.dc.player = p_id;
    select x.pl into z from fk.dc_rank(r.day) x where x.player = p_id;
    if z <= 3 and (select count(*) from fk.dc q where q.day = r.day) >= 3 then o := o || jsonb_build_object('pl', z, 'day', r.day); end if;
  end loop;
  return o::json;
end $$;

revoke all on function fk.dc_day(), fk.dc_rank(date) from public, anon, authenticated;
revoke all on function public.fk_dc_put(uuid,text,date,int,int,int), public.fk_dc_list(uuid,text), public.fk_dc_claim(uuid,text) from public;
grant execute on function public.fk_dc_put(uuid,text,date,int,int,int), public.fk_dc_list(uuid,text), public.fk_dc_claim(uuid,text) to anon, authenticated;
