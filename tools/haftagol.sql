create table fk.gw(
  code text primary key,
  week date not null,
  player uuid not null references fk.players(id) on delete cascade,
  data text not null check (char_length(data) between 200 and 60000),
  info jsonb not null,
  claimed boolean not null default false,
  created_at timestamptz not null default now(),
  unique(week, player));
create index gw_player_idx on fk.gw(player);
create table fk.gw_v(
  week date not null,
  player uuid not null references fk.players(id) on delete cascade,
  code text not null references fk.gw(code) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(week, player));
create index gw_v_code_idx on fk.gw_v(code);
create index gw_v_player_idx on fk.gw_v(player);
create table fk.gw_f(
  code text not null references fk.gw(code) on delete cascade,
  player uuid not null references fk.players(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(code, player));
create index gw_f_player_idx on fk.gw_f(player);
alter table fk.gw enable row level security;
alter table fk.gw_v enable row level security;
alter table fk.gw_f enable row level security;
revoke all on fk.gw, fk.gw_v, fk.gw_f from public, anon, authenticated;

create function fk.gw_week() returns date language sql stable set search_path to '' as
$$ select date_trunc('week', now() at time zone 'Asia/Tashkent')::date $$;

-- bir haftaning natijasi: ovoz, teng bo'lsa oldin qo'shilgani yuqori; shikoyatlari ko'p gol yashiriladi
create function fk.gw_rank(p_week date) returns table(code text, player uuid, info jsonb, created_at timestamptz, v int, pl int)
language sql stable set search_path to '' as $$
  select q.code, q.player, q.info, q.created_at, q.v, (row_number() over (order by q.v desc, q.created_at, q.code))::int
  from (select g.code, g.player, g.info, g.created_at,
          (select count(*) from fk.gw_v x where x.code = g.code)::int as v,
          (select count(*) from fk.gw_f x where x.code = g.code)::int as f
        from fk.gw g where g.week = p_week) q
  where not (q.f >= 3 and q.f > q.v) $$;

create function public.fk_gw_put(p_id uuid, p_key text, p_data text, p_info jsonb) returns json
language plpgsql security definer set search_path to '' as $$
declare w date := fk.gw_week(); c text; i jsonb; q jsonb := p_info->'q';
begin
  perform fk.auth(p_id, p_key);
  if p_data is null or char_length(p_data) not between 200 and 60000 or p_data !~ '^[A-Za-z0-9+/]+={0,2}$' then raise exception 'data'; end if;
  if p_info is null or jsonb_typeof(p_info) <> 'object' or char_length(p_info::text) > 1500 or q is null or jsonb_typeof(q) <> 'array'
     or jsonb_array_length(q) > 60 or exists(select 1 from jsonb_array_elements(q) e where jsonb_typeof(e) <> 'number')
     or coalesce(p_info->>'k','') !~ '^#[0-9a-fA-F]{6}$' then raise exception 'data'; end if;
  select jsonb_object_agg(k, left(regexp_replace(coalesce(p_info->>k,''), '[<>&"\\]', '', 'g'), 24)) into i from unnest(array['n','as','A','B']) k;
  i := i || jsonb_build_object('min', least(130, greatest(0, (p_info->>'min')::int)), 'a', least(99, greatest(0, (p_info->>'a')::int)),
       'b', least(99, greatest(0, (p_info->>'b')::int)), 'dist', least(110, greatest(0, (p_info->>'dist')::int)), 'k', p_info->>'k', 'q', q);
  delete from fk.gw where week < w - 35;
  if (select count(*) from fk.gw where week = w) >= 400 then raise exception 'limit'; end if;
  delete from fk.gw where week = w and player = p_id;
  c := fk.rcode(8);
  insert into fk.gw(code, week, player, data, info) values (c, w, p_id, p_data, i);
  return json_build_object('code', c);
end $$;

create function public.fk_gw_list(p_id uuid default null, p_key text default null) returns json
language plpgsql stable security definer set search_path to '' as $$
declare w date := fk.gw_week();
begin
  if p_id is not null then perform fk.auth(p_id, p_key); end if;
  return json_build_object('week', w, 'left', greatest(0, extract(epoch from ((w + 7)::timestamp at time zone 'Asia/Tashkent') - now())::int),
    'n', (select count(*) from fk.gw_rank(w)),
    'vote', (select v.code from fk.gw_v v where v.week = w and v.player = p_id),
    'list', coalesce((select json_agg(json_build_object('c', z.code, 'by', p.name, 'i', z.info, 'v', z.v, 'pl', z.pl, 'me', z.player is not distinct from p_id) order by z.pl)
       from (select r.*, row_number() over (order by r.created_at desc) nw from fk.gw_rank(w) r) z join fk.players p on p.id = z.player
       where z.pl <= 40 or z.nw <= 20 or z.player = p_id), '[]'::json),
    'last', coalesce((select json_agg(json_build_object('c', z.code, 'by', p.name, 'i', z.info, 'v', z.v, 'pl', z.pl, 'me', z.player is not distinct from p_id) order by z.pl)
       from fk.gw_rank(w - 7) z join fk.players p on p.id = z.player where z.pl <= 3 and z.v > 0), '[]'::json));
end $$;

create function public.fk_gw_get(p_code text) returns json
language plpgsql stable security definer set search_path to '' as $$
begin
  return (select json_build_object('d', g.data, 'by', p.name) from fk.gw g join fk.players p on p.id = g.player where g.code = upper(p_code));
end $$;

create function public.fk_gw_vote(p_id uuid, p_key text, p_code text) returns json
language plpgsql security definer set search_path to '' as $$
declare w date := fk.gw_week(); o uuid;
begin
  perform fk.auth(p_id, p_key);
  select g.player into o from fk.gw g where g.code = p_code and g.week = w;
  if o is null then raise exception 'gone'; end if;
  if o = p_id then raise exception 'own'; end if;
  if exists(select 1 from fk.players where id = p_id and created_at > now() - interval '1 hour') then raise exception 'new'; end if;
  insert into fk.gw_v(week, player, code) values (w, p_id, p_code)
    on conflict (week, player) do update set code = excluded.code, created_at = now();
  return json_build_object('ok', true);
end $$;

create function public.fk_gw_flag(p_id uuid, p_key text, p_code text) returns json
language plpgsql security definer set search_path to '' as $$
begin
  perform fk.auth(p_id, p_key);
  if exists(select 1 from fk.players where id = p_id and created_at > now() - interval '1 hour') then raise exception 'new'; end if;
  if (select count(*) from fk.gw_f where player = p_id and created_at > now() - interval '1 day') >= 10 then raise exception 'limit'; end if;
  insert into fk.gw_f(code, player) select g.code, p_id from fk.gw g where g.code = p_code and g.player <> p_id on conflict do nothing;
  return json_build_object('ok', true);
end $$;

create function public.fk_gw_del(p_id uuid, p_key text) returns json
language plpgsql security definer set search_path to '' as $$
begin
  perform fk.auth(p_id, p_key);
  delete from fk.gw where week = fk.gw_week() and player = p_id;
  return json_build_object('ok', true);
end $$;

-- tugagan haftalarning sovg'asi bir marta beriladi
create function public.fk_gw_claim(p_id uuid, p_key text) returns json
language plpgsql security definer set search_path to '' as $$
declare r record; z record; o jsonb := '[]'::jsonb;
begin
  perform fk.auth(p_id, p_key);
  for r in select g.code, g.week from fk.gw g where g.player = p_id and not g.claimed and g.week < fk.gw_week() for update loop
    update fk.gw set claimed = true where fk.gw.code = r.code;
    select x.pl, x.v into z from fk.gw_rank(r.week) x where x.code = r.code;
    if z.pl <= 3 and z.v > 0 then o := o || jsonb_build_object('pl', z.pl, 'v', z.v, 'coins', (array[500,250,100])[z.pl]); end if;
  end loop;
  return o::json;
end $$;

revoke all on function fk.gw_week(), fk.gw_rank(date) from public, anon, authenticated;
revoke all on function public.fk_gw_put(uuid,text,text,jsonb), public.fk_gw_list(uuid,text), public.fk_gw_get(text), public.fk_gw_vote(uuid,text,text), public.fk_gw_flag(uuid,text,text), public.fk_gw_del(uuid,text), public.fk_gw_claim(uuid,text) from public;
grant execute on function public.fk_gw_put(uuid,text,text,jsonb), public.fk_gw_list(uuid,text), public.fk_gw_get(text), public.fk_gw_vote(uuid,text,text), public.fk_gw_flag(uuid,text,text), public.fk_gw_del(uuid,text), public.fk_gw_claim(uuid,text) to anon, authenticated;