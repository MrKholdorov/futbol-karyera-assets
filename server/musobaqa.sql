-- 0.9.72: haftalik turnir va klanlar jangi
revoke execute on function public.fk_dc_put(uuid,text,date,int,int,int) from public, anon, authenticated;

-- haftalik turnir: kuniga uch o'yin, hafta bali eng yaxshi besh o'yin yig'indisi
create table fk.wt(week date not null, player uuid not null references fk.players(id) on delete cascade, v int not null default 0, n int not null default 0, at timestamptz not null default now(), fin boolean not null default false, primary key(week, player));
create index wt_rank on fk.wt(week, v desc, at);
create index wt_player on fk.wt(player) where not fin;
create function fk.wt_score(v int[]) returns int language sql immutable set search_path to '' as $f$
  select greatest(0, case when v[1] > v[2] then 300 when v[1] = v[2] then 100 else 0 end + least(6, v[1]) * 100 - least(6, v[2]) * 40
    + least(10, v[5]) * 10 + least(3, v[6]) * 30 + least(10, v[7]) * 5 + least(3, v[8]) * 40) $f$;
create function fk.wt_rank(p_week date) returns table(player uuid, v int, n int, pl int) language sql stable set search_path to '' as $f$
  select w.player, w.v, w.n, (row_number() over (order by w.v desc, w.at, w.player))::int from fk.wt w where w.week = p_week and w.v > 0 $f$;
create function fk.wt_json(p_id uuid) returns json language plpgsql stable set search_path to '' as $f$
declare w date := fk.gw_week(); t date := fk.dc_day();
begin
  return json_build_object('week', w, 'day', t, 'left', greatest(0, extract(epoch from ((w + 7)::timestamp at time zone 'Asia/Tashkent') - now())::int),
    'n', (select count(*) from fk.wt x where x.week = w and x.v > 0),
    'used', case when p_id is null then 0 else (select count(*) from fk.tk k where k.player = p_id and k.kind = 'wt' and k.day = t) end,
    'me', (select json_build_object('v', r.v, 'n', r.n, 'pl', r.pl) from fk.wt_rank(w) r where r.player = p_id),
    'best', case when p_id is null then '[]'::json else (select coalesce(json_agg(q.pts order by q.pts desc), '[]'::json) from (select k.pts from fk.tk k where k.player = p_id and k.kind = 'wt' and k.day between w and w + 6 and k.pts > 0 order by k.pts desc limit 5) q) end,
    'list', coalesce((select json_agg(json_build_object('pl', r.pl, 'by', p.name, 'v', r.v, 'n', r.n, 'me', r.player is not distinct from p_id) order by r.pl) from fk.wt_rank(w) r join fk.players p on p.id = r.player where r.pl <= 100), '[]'::json),
    'last', coalesce((select json_agg(json_build_object('pl', r.pl, 'by', p.name, 'v', r.v) order by r.pl) from fk.wt_rank(w - 7) r join fk.players p on p.id = r.player where r.pl <= 3), '[]'::json));
end $f$;
create function public.fk_wt_get(p_id uuid default null, p_key text default null) returns json language plpgsql stable security definer set search_path to '' as $f$
begin
  if p_id is not null then perform fk.auth(p_id, p_key); end if;
  return fk.wt_json(p_id);
end $f$;
create function public.fk_wt_go(p_id uuid, p_key text) returns json language plpgsql security definer set search_path to '' as $f$
declare t date := fk.dc_day(); c int; v uuid;
begin
  perform fk.auth(p_id, p_key);
  perform 1 from fk.players where id = p_id for update;
  select count(*) into c from fk.tk where player = p_id and kind = 'wt' and day = t;
  if c >= 3 then return json_build_object('max', true, 'day', t); end if;
  delete from fk.tk where day < t - 14;
  insert into fk.tk(player, kind, day) values (p_id, 'wt', t) returning id into v;
  return json_build_object('t', v, 'day', t, 'n', c + 1);
end $f$;
create function public.fk_wt_end(p_id uuid, p_key text, p_t uuid, p_s jsonb) returns json language plpgsql security definer set search_path to '' as $f$
declare k fk.tk; v int[]; x int; w date; s int; c int;
begin
  perform fk.auth(p_id, p_key);
  select * into k from fk.tk where id = p_t and player = p_id and kind = 'wt' for update;
  if not found then raise exception 'ticket'; end if;
  w := date_trunc('week', k.day)::date;
  if not k.done then
    if k.at < now() - interval '45 minutes' then raise exception 'late'; end if;
    v := fk.st_ok(p_s, extract(epoch from now() - k.at), 180, 5, 0, 0);
    update fk.tk set done = true where id = k.id;
    if v is null then insert into fk.susp(player, why, ref) values (p_id, 'turnir', k.id); return json_build_object('bad', true); end if;
    x := fk.wt_score(v);
    update fk.tk set pts = x where id = k.id;
    select coalesce(sum(q.pts), 0) into s from (select t.pts from fk.tk t where t.player = p_id and t.kind = 'wt' and t.day between w and w + 6 and t.pts is not null order by t.pts desc limit 5) q;
    select count(*) into c from fk.tk t where t.player = p_id and t.kind = 'wt' and t.day between w and w + 6 and t.pts is not null;
    insert into fk.wt as q(week, player, v, n) values (w, p_id, s, c)
      on conflict (week, player) do update set v = excluded.v, n = excluded.n, at = case when excluded.v > q.v then now() else q.at end;
    update fk.players set seen_at = now() where id = p_id;
    k.pts := x;
  end if;
  return (select json_build_object('pts', k.pts, 'v', r.v, 'pl', r.pl) from (select 1) o left join fk.wt_rank(w) r on r.player = p_id);
end $f$;
-- o'tgan haftalar sovg'asi: har hafta uchun bir marta, kamida besh kishi o'ynagan bo'lsa
create function public.fk_wt_claim(p_id uuid, p_key text) returns json language plpgsql security definer set search_path to '' as $f$
declare w date := fk.gw_week(); r record; z int; c int; coins int := 0; o jsonb := '[]'::jsonb; k boolean := false;
begin
  perform fk.auth(p_id, p_key);
  for r in select x.week from fk.wt x where x.player = p_id and x.week < w and not x.fin for update loop
    -- hafta oxirida boshlangan o'yinlar tugab olsin
    if r.week = w - 7 and now() < (w::timestamp at time zone 'Asia/Tashkent') + interval '45 minutes' then continue; end if;
    select q.pl into z from fk.wt_rank(r.week) q where q.player = p_id;
    if z <= 100 and (select count(*) from fk.wt x where x.week = r.week and x.v > 0) >= 5 then
      c := case when z = 1 then 1000 when z = 2 then 700 when z = 3 then 500 when z <= 10 then 300 when z <= 50 then 150 else 75 end;
      coins := coins + c; k := k or z <= 3; o := o || jsonb_build_object('pl', z, 'c', c);
    end if;
    update fk.wt x set fin = true where x.week = r.week and x.player = p_id;
  end loop;
  return json_build_object('coins', coins, 'kit', k, 'list', o);
end $f$;

-- klanlar jangi: har hafta ikki klan, jang bali eng faol besh a'zo yig'indisi
create table fk.cw(week date not null, clan uuid not null references fk.clans(id) on delete cascade, opp uuid not null references fk.clans(id) on delete cascade, primary key(week, clan));
create index cw_opp on fk.cw(opp);
create function fk.cw_pts(p_week date, p_clan uuid) returns int language sql stable set search_path to '' as $f$
  select coalesce(sum(q.pts), 0)::int from (select p.pts from fk.clan_pts p where p.week = p_week and p.clan = p_clan order by p.pts desc limit 5) q $f$;
create function fk.cw_pair(p_week date, p_clan uuid) returns void language plpgsql set search_path to '' as $f$
declare b uuid; me int;
begin
  if exists(select 1 from fk.cw c where c.week = p_week and c.clan = p_clan) then return; end if;
  -- haftaning oxirgi kunida yangi jang ochilmaydi
  if now() > ((p_week + 6)::timestamp at time zone 'Asia/Tashkent') then return; end if;
  perform pg_advisory_xact_lock(815, (p_week - date '2020-01-01'));
  if exists(select 1 from fk.cw c where c.week = p_week and c.clan = p_clan) then return; end if;
  me := fk.cw_pts(p_week, p_clan) + fk.cw_pts(p_week - 7, p_clan);
  -- shu hafta o'ynagan va raqibsiz klanlardan kuchi eng yaqini; o'tgan haftagi raqib oxirgi navbatda
  select q.clan into b from (select distinct p.clan from fk.clan_pts p where p.week = p_week and p.pts > 0 and p.clan <> p_clan) q
    where not exists(select 1 from fk.cw c where c.week = p_week and c.clan = q.clan)
    order by exists(select 1 from fk.cw c where c.week = p_week - 7 and c.clan = p_clan and c.opp = q.clan), abs(fk.cw_pts(p_week, q.clan) + fk.cw_pts(p_week - 7, q.clan) - me), q.clan limit 1;
  if b is not null then insert into fk.cw(week, clan, opp) values (p_week, p_clan, b), (p_week, b, p_clan); end if;
end $f$;
create function fk.cw_json(p_week date, p_clan uuid) returns json language sql stable set search_path to '' as $f$
  select json_build_object('name', k.name, 'em', k.em, 'my', fk.cw_pts(p_week, p_clan), 'op', fk.cw_pts(p_week, c.opp),
    'top', (select coalesce(json_agg(json_build_object('name', f.name, 'p', q.pts) order by q.pts desc), '[]'::json) from (select p.player, p.pts from fk.clan_pts p where p.week = p_week and p.clan = p_clan and p.pts > 0 order by p.pts desc limit 5) q join fk.players f on f.id = q.player))
  from fk.cw c join fk.clans k on k.id = c.opp where c.week = p_week and c.clan = p_clan $f$;
create or replace function public.fk_cl_get(p_id uuid default null, p_key text default null) returns json language plpgsql stable security definer set search_path to '' as $f$
declare c uuid; w date := fk.gw_week();
begin
  if p_id is not null then perform fk.auth(p_id, p_key); select m.clan into c from fk.clan_members m where m.player = p_id; end if;
  return (fk.clan_json(p_id)::jsonb || jsonb_build_object('war', fk.cw_json(w, c), 'wlast', fk.cw_json(w - 7, c)))::json;
end $f$;
create or replace function public.fk_cl_add(p_id uuid, p_key text, p_pts int) returns json language plpgsql security definer set search_path to '' as $f$
declare c uuid; w date := fk.gw_week(); d date := (now() at time zone 'Asia/Tashkent')::date; dp int; x int; a timestamptz;
begin
  perform fk.auth(p_id, p_key);
  if p_pts is null or p_pts < 1 or p_pts > 60 then raise exception 'data'; end if;
  perform 1 from fk.players where id = p_id for update;
  select m.clan into c from fk.clan_members m where m.player = p_id;
  if c is null then return json_build_object('none', true); end if;
  select coalesce(sum(p.dpts) filter (where p.day = d), 0), max(p.at) into dp, a from fk.clan_pts p where p.player = p_id and p.week >= w - 7;
  if a > now() - interval '40 seconds' then return json_build_object('wait', true); end if;
  x := least(p_pts, 150 - dp);
  if x > 0 then
    insert into fk.clan_pts as q (clan, week, player, pts, day, dpts, at) values (c, w, p_id, x, d, x, now())
      on conflict (clan, week, player) do update set pts = q.pts + x, dpts = case when q.day = d then q.dpts + x else x end, day = d, at = now();
    perform fk.cw_pair(w, c);
  end if;
  return json_build_object('add', greatest(x, 0), 'full', dp + greatest(x, 0) >= 150, 'v', (select sum(p.pts) from fk.clan_pts p where p.clan = c and p.week = w));
end $f$;
create or replace function public.fk_cl_claim(p_id uuid, p_key text) returns json language plpgsql security definer set search_path to '' as $f$
declare w date := fk.gw_week(); r record; z record; t int; coins int := 0; o jsonb := '[]'::jsonb; b uuid; d int;
begin
  perform fk.auth(p_id, p_key);
  for r in select p.clan, p.week, p.pts, p.got from fk.clan_pts p where p.player = p_id and not p.fin for update loop
    if r.pts >= 20 then
      select x.v, x.pl into z from fk.clan_rank(r.week) x where x.clan = r.clan;
      t := fk.clan_tier(z.v);
      for i in r.got + 1 .. t loop
        coins := coins + (array[50, 100, 200])[i]; o := o || jsonb_build_object('k', 'goal', 'n', i);
      end loop;
      if r.week < w and z.pl <= 3 and (select count(*) from fk.clan_rank(r.week)) >= 3 then
        coins := coins + (array[400, 250, 150])[z.pl]; o := o || jsonb_build_object('k', 'top', 'n', z.pl);
      end if;
      if r.week < w then
        b := null; select c.opp into b from fk.cw c where c.week = r.week and c.clan = r.clan;
        if b is not null then
          d := sign(fk.cw_pts(r.week, r.clan) - fk.cw_pts(r.week, b));
          coins := coins + (array[80, 150, 300])[d + 2]; o := o || jsonb_build_object('k', 'war', 'n', d);
        end if;
      end if;
      update fk.clan_pts q set got = greatest(q.got, t), fin = r.week < w where q.clan = r.clan and q.week = r.week and q.player = p_id;
    elsif r.week < w then
      update fk.clan_pts q set fin = true where q.clan = r.clan and q.week = r.week and q.player = p_id;
    end if;
  end loop;
  return json_build_object('coins', coins, 'list', o);
end $f$;

alter table fk.wt enable row level security; alter table fk.cw enable row level security;
revoke all on fk.wt, fk.cw from public, anon, authenticated;
revoke execute on all functions in schema fk from public, anon, authenticated;
revoke execute on function public.fk_wt_get(uuid,text), public.fk_wt_go(uuid,text), public.fk_wt_end(uuid,text,uuid,jsonb), public.fk_wt_claim(uuid,text) from public;
grant execute on function public.fk_wt_get(uuid,text), public.fk_wt_go(uuid,text), public.fk_wt_end(uuid,text,uuid,jsonb), public.fk_wt_claim(uuid,text) to anon, authenticated;
