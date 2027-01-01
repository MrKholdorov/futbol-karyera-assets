-- 0.9.71: natijalarni himoyalash, kunlik hisob-kitob va do'st taklifi
-- IP manzil saqlanmaydi: faqat shu kunlik tuzlangan xeshi, kun o'tgach o'chadi
create table fk.cfg(one boolean primary key default true check(one), salt bytea not null default sha256(convert_to(gen_random_uuid()::text || gen_random_uuid()::text, 'UTF8')));
insert into fk.cfg default values;
create table fk.ipn(day date not null, kind text not null, h bytea not null, n int not null default 1, primary key(day, kind, h));
create function fk.ip_ok(p_kind text, p_max int) returns boolean language plpgsql set search_path to '' as $f$
declare j json; a text; t date := fk.dc_day(); c int;
begin
  begin j := nullif(current_setting('request.headers', true), '')::json; exception when others then return true; end;
  a := coalesce(j->>'cf-connecting-ip', split_part(j->>'x-forwarded-for', ',', 1), '');
  if a = '' then return true; end if;
  delete from fk.ipn where day < t;
  insert into fk.ipn as q(day, kind, h) values (t, p_kind, sha256(convert_to(a || t::text, 'UTF8') || (select salt from fk.cfg)))
    on conflict (day, kind, h) do update set n = q.n + 1 returning n into c;
  return c <= p_max;
end $f$;

-- shubhali natijalar: o'yinchi jazolanmaydi, natija qabul qilinmaydi va hisobotda ko'rinadi
create table fk.susp(id bigint generated always as identity primary key, player uuid references fk.players(id) on delete cascade, why text not null, ref uuid, at timestamptz not null default now());
create index susp_player on fk.susp(player, why, at);
create index susp_at on fk.susp(at);

-- o'yin chiptasi: server vaqtni o'zi o'lchaydi va har chiptadan bitta natija oladi
create table fk.tk(id uuid primary key default gen_random_uuid(), player uuid not null references fk.players(id) on delete cascade, kind text not null, day date not null, at timestamptz not null default now(), done boolean not null default false, pts int);
create index tk_player on fk.tk(player, kind, day);
create index tk_day on fk.tk(day);

-- telefon yuborgan o'yin ko'rsatkichlari: haqiqatga to'g'ri kelmasa null
create function fk.st_ok(s jsonb, p_sec float, p_half int, p_to int, p_sa int, p_sb int) returns int[] language plpgsql immutable set search_path to '' as $f$
declare k text; v int[] := '{}'; x int; my int; op int; n int;
begin
  foreach k in array array['my','op','g','a','tr','pn','wl','x2'] loop
    if jsonb_typeof(s->k) is distinct from 'number' or (s->>k) !~ '^[0-9]{1,3}$' then return null; end if;
    v := v || (s->>k)::int;
  end loop;
  my := v[1]; op := v[2]; n := (my - p_sa) + (op - p_sb);
  if my < p_sa or op < p_sb or my > p_to + 1 or op > p_to + 1 or (my >= p_to and op >= p_to) then return null; end if;
  if v[3] + v[4] > 2 * (my - p_sa) or v[3] > my - p_sa or v[4] > my - p_sa or 2 * v[8] > my - p_sa then return null; end if;
  if v[5] > 4 + p_sec / 2 or v[6] > 2 + p_sec / 4 or v[7] > 4 + p_sec / 2 then return null; end if;
  if p_sec < 8 + 5 * n then return null; end if;
  -- belgilangan golga yetmagan o'yin vaqt tugaguncha davom etadi (eng tez sur'at 1,2)
  if my < p_to and op < p_to and p_sec < p_half / 1.2 - 8 then return null; end if;
  return v;
end $f$;

-- kun vazifasi: src/chaqiriq.js dagi make() bilan bir xil (32 bitli arifmetika)
create function fk.i32(x numeric) returns bigint language sql immutable set search_path to '' as $f$ select mod(mod(x, 4294967296) + 4294967296, 4294967296)::bigint $f$;
create function fk.dc_order(q int) returns int[] language plpgsql immutable set search_path to '' as $f$
declare s bigint := fk.i32(q::numeric * 104729 + 5); t bigint; a int[] := array[0,1,2,3,4,5,6,7,8,9,10]; j int; z int; r float; w bigint;
begin
  for i in reverse 10..1 loop
    s := fk.i32(s::numeric + 1831565813);
    t := fk.i32(((s # (s >> 15)))::numeric * (1 | s));
    w := fk.i32(t::numeric + fk.i32((t # (t >> 7))::numeric * (61 | t)));
    t := w # t;
    r := (t # (t >> 14)) / 4294967296.0;
    j := floor(r * (i + 1))::int;
    z := a[i + 1]; a[i + 1] := a[j + 1]; a[j + 1] := z;
  end loop;
  return a;
end $f$;
create function fk.dc_task(p_day date) returns int language plpgsql immutable set search_path to '' as $f$
declare d int := p_day - date '1970-01-01'; q int := d / 11; o int[] := fk.dc_order(q); z int;
begin
  if o[1] = (fk.dc_order(q - 1))[11] then z := o[1]; o[1] := o[5]; o[5] := z; end if;
  return o[d % 11 + 1];
end $f$;
create function fk.dc_score(p_j int, v int[], out ok boolean, out pts int) language plpgsql immutable set search_path to '' as $f$
declare my int := v[1]; op int := v[2]; w boolean := v[1] > v[2]; sa int := 0; sb int := case p_j when 5 then 1 when 9 then 2 else 0 end;
begin
  ok := case p_j when 0 then v[5] > 2 and v[3] > 0 when 1 then v[8] > 0 when 2 then w and op = 0 when 3 then my > 3 when 4 then w and v[7] > 3
    when 5 then w when 6 then w and v[3] > 1 when 7 then my - op > 2 when 8 then w and v[6] > 0 when 9 then my >= op else w and v[3] > 0 and v[4] > 0 end;
  pts := least(2600, greatest(0, case when ok then 1000 else 0 end + case when w then 200 else 0 end
    + least(6, greatest(0, my - sa)) * 150 - least(5, greatest(0, op - sb)) * 60
    + least(10, v[5]) * 15 + least(3, v[6]) * 40 + least(10, v[7]) * 10 + least(3, v[8]) * 50));
end $f$;

create function public.fk_dc_go(p_id uuid, p_key text) returns json language plpgsql security definer set search_path to '' as $f$
declare t date := fk.dc_day(); c int; v uuid;
begin
  perform fk.auth(p_id, p_key);
  perform 1 from fk.players where id = p_id for update;
  select count(*) into c from fk.tk where player = p_id and kind = 'dc' and day = t;
  if c >= 3 then return json_build_object('max', true, 'day', t); end if;
  delete from fk.tk where day < t - 14;
  insert into fk.tk(player, kind, day) values (p_id, 'dc', t) returning id into v;
  return json_build_object('t', v, 'day', t, 'n', c + 1);
end $f$;
create function public.fk_dc_end(p_id uuid, p_key text, p_t uuid, p_s jsonb) returns json language plpgsql security definer set search_path to '' as $f$
declare k fk.tk; v int[]; j int; r record;
begin
  perform fk.auth(p_id, p_key);
  select * into k from fk.tk where id = p_t and player = p_id and kind = 'dc' for update;
  if not found then raise exception 'ticket'; end if;
  if not k.done then
    if k.at < now() - interval '45 minutes' then raise exception 'late'; end if;
    j := fk.dc_task(k.day);
    v := fk.st_ok(p_s, extract(epoch from now() - k.at), 120, case when j = 3 then 4 else 5 end, 0, case j when 5 then 1 when 9 then 2 else 0 end);
    update fk.tk set done = true where id = k.id;
    if v is null then insert into fk.susp(player, why, ref) values (p_id, 'dc', k.id); return json_build_object('bad', true); end if;
    select * into r from fk.dc_score(j, v);
    update fk.tk set pts = r.pts where id = k.id;
    delete from fk.dc where day < k.day - 14;
    insert into fk.dc as d(day, player, pts, a, b, n) values (k.day, p_id, r.pts, v[1], v[2], 1)
      on conflict (day, player) do update set n = least(3, d.n + 1), pts = greatest(d.pts, excluded.pts),
        a = case when excluded.pts > d.pts then excluded.a else d.a end, b = case when excluded.pts > d.pts then excluded.b else d.b end,
        at = case when excluded.pts > d.pts then now() else d.at end;
    update fk.players set seen_at = now() where id = p_id;
    k.pts := r.pts;
  end if;
  return (select json_build_object('pl', x.pl, 'best', x.pts, 'pts', k.pts) from fk.dc_rank(k.day) x where x.player = p_id);
end $f$;

-- reyting o'yini: natija vaqtga to'g'ri kelishi kerak; ko'p marta nizo chiqargan o'yinchining so'zi hisobga olinmaydi
create or replace function public.fk_result(p_id uuid, p_key text, p_match uuid, p_host_goals int, p_guest_goals int) returns json language plpgsql security definer set search_path to '' as $f$
declare m fk.matches; r int[] := array[p_host_goals, p_guest_goals]; a int; b int; s float;
begin
  perform fk.auth(p_id, p_key);
  if p_host_goals is null or p_guest_goals is null or p_host_goals not between 0 and 30 or p_guest_goals not between 0 and 30 then raise exception 'score'; end if;
  select * into m from fk.matches where id = p_match and (host = p_id or guest = p_id) for update;
  if not found then raise exception 'match'; end if;
  s := extract(epoch from now() - m.created_at);
  if not m.done and s < 3600 and s > 30 then
    if m.q and (p_host_goals > 6 or p_guest_goals > 6 or s < 8 + 5 * (p_host_goals + p_guest_goals)) then
      if not exists(select 1 from fk.susp x where x.player = p_id and x.ref = m.id) then insert into fk.susp(player, why, ref) values (p_id, 'hisob', m.id); end if;
      return fk.mine(p_id, p_match);
    end if;
    if p_id = m.host then m.host_says := coalesce(m.host_says, r); else m.guest_says := coalesce(m.guest_says, r); end if;
    update fk.matches set host_says = m.host_says, guest_says = m.guest_says where id = m.id;
    if m.host_says = m.guest_says then perform fk.settle(m.id, r[1], r[2]);
    elsif m.q and m.host_says is not null and m.guest_says is not null and not exists(select 1 from fk.susp x where x.why = 'nizo' and x.ref = m.id) then
      -- oxirgi 30 kunda har xil raqiblar bilan chiqqan nizolar
      select count(distinct case when y.host = m.host then y.guest else y.host end) into a from fk.susp x join fk.matches y on y.id = x.ref where x.player = m.host and x.why = 'nizo' and x.at > now() - interval '30 days';
      select count(distinct case when y.host = m.guest then y.guest else y.host end) into b from fk.susp x join fk.matches y on y.id = x.ref where x.player = m.guest and x.why = 'nizo' and x.at > now() - interval '30 days';
      insert into fk.susp(player, why, ref) values (m.host, 'nizo', m.id), (m.guest, 'nizo', m.id);
      if a >= 3 and a >= b + 2 then perform fk.settle(m.id, m.guest_says[1], m.guest_says[2]);
      elsif b >= 3 and b >= a + 2 then perform fk.settle(m.id, m.host_says[1], m.host_says[2]); end if;
    end if;
  end if;
  return fk.mine(p_id, p_match);
end $f$;
create or replace function public.fk_bot_end(p_id uuid, p_key text, p_match uuid, p_my int, p_op int, p_quit boolean default false) returns json language plpgsql security definer set search_path to '' as $f$
declare b fk.bots; k boolean; s float;
begin
  perform fk.auth(p_id, p_key);
  if p_my is null or p_op is null or p_my not between 0 and 30 or p_op not between 0 and 30 then raise exception 'score'; end if;
  select * into b from fk.bots where id = p_match and player = p_id for update;
  if not found then raise exception 'match'; end if;
  k := p_my > p_op and not coalesce(p_quit, false); s := extract(epoch from now() - b.created_at);
  -- g'alaba faqat shuncha vaqtda bo'lishi mumkin bo'lsa: beshta golgacha yoki uch daqiqa
  if k and not b.done and (p_my > 6 or s < 8 + 5 * (p_my + p_op) or (p_my < 5 and s < 140)) then
    update fk.bots set done = true where id = b.id; insert into fk.susp(player, why, ref) values (p_id, 'bot', b.id); b.done := true;
  elsif not b.done and s < 3600 then
    update fk.bots set done = true where id = b.id;
    if k then update fk.players set pts = greatest(pts, least(1160, pts + 8)), w = w + 1, seen_at = now() where id = p_id;
    else update fk.players set pts = greatest(100, pts - 4), l = l + 1, seen_at = now() where id = p_id; end if;
    b.done := true;
  end if;
  return (select json_build_object('done', b.done, 'pts', pts, 'w', w, 'l', l) from fk.players where id = p_id);
end $f$;
create or replace function public.fk_join(p_name text, p_key text) returns uuid language plpgsql security definer set search_path to '' as $f$
declare v uuid; n text := fk.clean(p_name);
begin
  if char_length(n) < 2 then raise exception 'name'; end if;
  if char_length(coalesce(p_key,'')) < 24 or char_length(p_key) > 100 then raise exception 'key'; end if;
  if not fk.ip_ok('join', 60) then raise exception 'limit'; end if;
  insert into fk.players(name, key_hash) values (n, sha256(convert_to(p_key,'UTF8'))) returning id into v;
  return v;
end $f$;

-- kunlik hisob: faqat sonlar, kim ekani yozilmaydi
create table fk.st(day date not null, k text not null, n bigint not null default 0, primary key(day, k));
create function public.fk_st(p jsonb) returns void language plpgsql security definer set search_path to '' as $f$
declare r record; t date := fk.dc_day(); c int := 0;
begin
  if jsonb_typeof(p) is distinct from 'object' or pg_column_size(p) > 4000 then raise exception 'data'; end if;
  if not fk.ip_ok('st', 400) then return; end if;
  for r in select key, value #>> '{}' v from jsonb_each(p) order by key loop
    c := c + 1; exit when c > 40;
    if r.v !~ '^[0-9]{1,3}$' or r.v::int < 1 then continue; end if;
    if r.key ~ '^(open|new|d1|d7|app|l:(uz|ru|en)|v:[0-9]{1,2}\.[0-9]{1,2}\.[0-9]{1,3})$' then
      insert into fk.st as q values (t, r.key, 1) on conflict (day, k) do update set n = q.n + 1;
    elsif r.key ~ '^(min|g:[a-z]{2,8}|i:[a-z]{1,5}:[A-Za-z0-9_#-]{1,16})$' then
      insert into fk.st as q values (t, r.key, least(r.v::int, 300)) on conflict (day, k) do update set n = q.n + excluded.n;
    end if;
  end loop;
end $f$;

-- egasi: sahifa o'zi kalit yaratadi, kod ko'rsatadi; shu kod qo'lda tasdiqlangach hisobot ochiladi
create table fk.own(h bytea primary key, code text not null unique, ok boolean not null default false, at timestamptz not null default now());
create function public.fk_own(p_key text, p_days int default 30) returns json language plpgsql security definer set search_path to '' as $f$
declare o fk.own; h0 bytea := fk.sid(p_key); t date := fk.dc_day(); f date; z timestamptz;
begin
  select * into o from fk.own where h = h0;
  if not found then
    if not fk.ip_ok('own', 10) then raise exception 'limit'; end if;
    delete from fk.own where not ok and at < now() - interval '3 days';
    insert into fk.own(h, code) values (h0, fk.rcode(8)) returning * into o;
  end if;
  if not o.ok then return json_build_object('wait', true, 'code', o.code); end if;
  f := t - least(365, greatest(1, coalesce(p_days, 30))) + 1; z := f::timestamp at time zone 'Asia/Tashkent';
  return json_build_object('day', t, 'from', f,
    'st', (select coalesce(json_agg(json_build_array(s.day, s.k, s.n) order by s.day, s.k), '[]'::json) from fk.st s where s.day >= f - 1),
    'sku', (select coalesce(json_agg(json_build_object('sku', q.sku, 'n', q.n, 'v', q.v, 't', q.t)), '[]'::json) from (select b.sku, count(*) filter (where not b.test and not b.voided) n, count(*) filter (where b.voided) v, count(*) filter (where b.test) t from fk.wal_buy b where b.at >= z group by b.sku) q),
    'day_buy', (select coalesce(json_agg(json_build_array(q.d, q.sku, q.n) order by q.d), '[]'::json) from (select (b.at at time zone 'Asia/Tashkent')::date d, b.sku, count(*) n from fk.wal_buy b where b.at >= z and not b.test and not b.voided group by 1, 2) q),
    'item', (select coalesce(json_agg(json_build_object('i', q.item, 'n', q.n, 'c', q.c) order by q.n desc, q.c desc), '[]'::json) from (select i.item, count(*) n, sum(i.price) c from fk.wal_item i where i.at >= z group by i.item order by 2 desc limit 20) q),
    'bal', (select json_build_object('w', count(*) filter (where bal > 0), 'c', coalesce(sum(bal), 0)) from fk.wal),
    'now', (select count(*) from fk.players where seen_at > now() - interval '10 minutes'),
    'pl', (select json_build_object('all', count(*), 'new', count(*) filter (where created_at >= z), 'act', count(*) filter (where seen_at >= z)) from fk.players),
    'rk', (select json_build_object('n', count(*) filter (where q and done), 'x', count(*) filter (where q and not done and created_at < now() - interval '1 hour')) from fk.matches where created_at >= z),
    'bot', (select count(*) from fk.bots where created_at >= z and done),
    'dc', (select count(distinct (player, day)) from fk.dc where day >= f),
    'cl', (select json_build_object('n', count(*), 'm', (select count(*) from fk.clan_members)) from fk.clans),
    'rf', (select json_build_object('n', count(*), 'ok', count(*) filter (where ok_at is not null)) from fk.rf_in where at >= z),
    'sus', (select coalesce(json_object_agg(q.why, q.n), '{}'::json) from (select why, count(*) n from fk.susp where at >= z group by why) q));
end $f$;

-- do'st taklifi: yangi o'yinchi uch o'yin o'ynagach ikkalasiga ham token
create table fk.rf(player uuid primary key references fk.players(id) on delete cascade, code text not null unique);
create table fk.rf_in(player uuid primary key references fk.players(id) on delete cascade, by uuid references fk.players(id) on delete cascade, at timestamptz not null default now(), ok_at timestamptz, paid boolean not null default false);
create index rf_in_by on fk.rf_in(by);
create function fk.rf_json(p_id uuid) returns json language sql stable set search_path to '' as $f$
  select json_build_object('code', (select code from fk.rf where player = p_id),
    'n', (select count(*) from fk.rf_in where by = p_id and ok_at is not null), 'paid', (select count(*) from fk.rf_in where by = p_id and paid),
    'list', (select coalesce(json_agg(json_build_object('name', q.name, 'ok', q.ok) order by q.at desc), '[]'::json) from (select p.name, r.ok_at is not null ok, r.at from fk.rf_in r join fk.players p on p.id = r.player where r.by = p_id order by r.at desc limit 30) q),
    'me', (select json_build_object('by', p.name, 'ok', r.ok_at is not null, 'sec', greatest(0, 240 - extract(epoch from now() - r.at)::int)) from fk.rf_in r join fk.players p on p.id = r.by where r.player = p_id)) $f$;
create function public.fk_rf_get(p_id uuid, p_key text) returns json language plpgsql security definer set search_path to '' as $f$
begin
  perform fk.auth(p_id, p_key);
  for i in 1..5 loop
    exit when exists(select 1 from fk.rf where player = p_id);
    insert into fk.rf(player, code) values (p_id, fk.rcode(7)) on conflict do nothing;
  end loop;
  return fk.rf_json(p_id);
end $f$;
create function public.fk_rf_who(p_code text) returns json language sql stable security definer set search_path to '' as $f$
  select json_build_object('by', p.name) from fk.rf r join fk.players p on p.id = r.player where r.code = upper(btrim(p_code)) $f$;
create function public.fk_rf_join(p_id uuid, p_key text, p_code text) returns json language plpgsql security definer set search_path to '' as $f$
declare o uuid; p fk.players;
begin
  perform fk.auth(p_id, p_key);
  select * into p from fk.players where id = p_id for update;
  if exists(select 1 from fk.rf_in where player = p_id) then return fk.rf_json(p_id); end if;
  select player into o from fk.rf where code = upper(btrim(p_code));
  if o is null then raise exception 'code'; end if;
  if o = p_id then raise exception 'self'; end if;
  if p.created_at < now() - interval '1 day' or p.w + p.d + p.l > 0 or exists(select 1 from fk.rf_in where by = p_id) then raise exception 'old'; end if;
  if not fk.ip_ok('rf', 8) then raise exception 'limit'; end if;
  insert into fk.rf_in(player, by) values (p_id, o);
  return fk.rf_json(p_id);
end $f$;
create function public.fk_rf_ok(p_id uuid, p_key text) returns json language plpgsql security definer set search_path to '' as $f$
declare r fk.rf_in;
begin
  perform fk.auth(p_id, p_key);
  select * into r from fk.rf_in where player = p_id for update;
  if not found then return json_build_object('none', true); end if;
  if r.ok_at is not null then return json_build_object('ok', true, 'coins', 0); end if;
  -- uch o'yin to'rt daqiqadan tez bo'lmaydi
  if r.at > now() - interval '4 minutes' then return json_build_object('wait', ceil(extract(epoch from r.at + interval '4 minutes' - now()))::int); end if;
  update fk.rf_in set ok_at = now() where player = p_id;
  return json_build_object('ok', true, 'coins', 200);
end $f$;
create function public.fk_rf_claim(p_id uuid, p_key text) returns json language plpgsql security definer set search_path to '' as $f$
declare c int; n0 int; k int;
begin
  perform fk.auth(p_id, p_key);
  perform 1 from fk.players where id = p_id for update;
  select count(*) filter (where paid), count(*) filter (where ok_at is not null) into n0, k from fk.rf_in where by = p_id;
  with u as (update fk.rf_in set paid = true where by = p_id and ok_at is not null and not paid returning 1) select count(*) into c from u;
  -- yigirmatadan ko'pi uchun token berilmaydi
  return json_build_object('n', c, 'coins', 200 * greatest(0, least(20, n0 + c) - least(20, n0)), 'all', k);
end $f$;

do $f$ declare t text; begin
  foreach t in array array['cfg','ipn','susp','tk','st','own','rf','rf_in'] loop
    execute format('alter table fk.%I enable row level security', t); execute format('revoke all on fk.%I from public, anon, authenticated', t);
  end loop;
end $f$;
revoke execute on all functions in schema fk from public, anon, authenticated;
revoke execute on function public.fk_dc_go(uuid,text), public.fk_dc_end(uuid,text,uuid,jsonb), public.fk_st(jsonb), public.fk_own(text,int), public.fk_rf_get(uuid,text), public.fk_rf_who(text), public.fk_rf_join(uuid,text,text), public.fk_rf_ok(uuid,text), public.fk_rf_claim(uuid,text) from public;
grant execute on function public.fk_dc_go(uuid,text), public.fk_dc_end(uuid,text,uuid,jsonb), public.fk_st(jsonb), public.fk_own(text,int), public.fk_rf_get(uuid,text), public.fk_rf_who(text), public.fk_rf_join(uuid,text,text), public.fk_rf_ok(uuid,text), public.fk_rf_claim(uuid,text) to anon, authenticated;
