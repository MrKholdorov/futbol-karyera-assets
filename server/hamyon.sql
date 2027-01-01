-- Coin hamyoni. Egasi: telefondagi 64 belgili maxfiy kalit (serverda faqat xeshi). Yozish faqat fk_w_* funksiyalari orqali
create table fk.wal(
  id bytea primary key, bal int not null default 0, bsh boolean not null default false,
  moved bytea references fk.wal(id) on delete set null,
  created_at timestamptz not null default now(), seen_at timestamptz not null default now());
create index wal_moved on fk.wal(moved) where moved is not null;
create table fk.wal_buy(
  token_hash bytea primary key, order_id text, sku text not null, n int not null, wal bytea not null references fk.wal(id),
  test boolean not null default false, voided boolean not null default false, at timestamptz not null default now());
create index wal_buy_wal on fk.wal_buy(wal);
create table fk.wal_item(
  wal bytea not null references fk.wal(id), item text not null, price int not null, at timestamptz not null default now(), primary key(wal, item));
create table fk.wal_try(at timestamptz not null default now(), wal bytea not null);
create index wal_try_at on fk.wal_try(at);
create table fk.wal_cfg(one boolean primary key default true check(one), void_at timestamptz not null default now() - interval '1 day');
insert into fk.wal_cfg default values;
create table fk.coin_sku(sku text primary key, n int not null);
insert into fk.coin_sku values ('tanga_500',500),('tanga_1200',1200),('tanga_3000',3000),('tanga_7000',7000),('boshlangich',1000);
-- grp/pos: haftalik chegirma ro'yxatidagi o'rni (src/dokon.js hafta() bilan bir xil)
create table fk.coin_item(item text primary key, price int not null check(price > 0), grp text not null, pos int not null);
insert into fk.coin_item values
 ('k:d7',200,'k',6),('k:d8',200,'k',7),('k:d9',200,'k',8),('k:d10',300,'k',9),('k:d11',300,'k',10),('k:d12',400,'k',11),
 ('b:#ff7ab8',120,'b',4),('b:#2ad1ff',180,'b',5),('b:#e9e6df',180,'b',6),('b:#3b2413',250,'b',7),
 ('p:d_0',600,'p',0),('p:d_1',700,'p',1),('p:d_2',600,'p',2),('p:d_3',700,'p',3),('p:d_4',600,'p',4),('p:d_5',800,'p',5),('p:d_6',700,'p',6),('p:d_7',800,'p',7);
alter table fk.wal enable row level security; alter table fk.wal_buy enable row level security; alter table fk.wal_item enable row level security;
alter table fk.wal_try enable row level security; alter table fk.wal_cfg enable row level security; alter table fk.coin_sku enable row level security; alter table fk.coin_item enable row level security;
revoke all on fk.wal, fk.wal_buy, fk.wal_item, fk.wal_try, fk.wal_cfg, fk.coin_sku, fk.coin_item from public, anon, authenticated;

-- birlashtirilgan hamyonda eski kalit ham yangi hisobni ochadi
create function fk.w_root(p_w text) returns bytea language plpgsql stable set search_path to '' as $$
declare h bytea := fk.sid(p_w); m bytea;
begin
  loop select moved into m from fk.wal where id = h; exit when m is null; h := m; end loop;
  return h;
end $$;
create function fk.w_json(p_h bytea) returns jsonb language sql stable set search_path to '' as $$
  select jsonb_build_object('bal', coalesce((select bal from fk.wal where id = p_h), 0), 'bsh', coalesce((select bsh from fk.wal where id = p_h), false),
    'items', coalesce((select jsonb_agg(item order by at) from fk.wal_item where wal = p_h), '[]'::jsonb)) $$;
-- bugungi narx. Telefon soati boshqa mintaqada bo'lishi mumkin: kecha, bugun va ertaning chegirmasi qabul qilinadi
create function fk.w_price(p_item text, t date default (now() at time zone 'UTC')::date) returns int language plpgsql stable set search_path to '' as $$
declare c fk.coin_item; w int; k int;
begin
  if p_item ~ '^g:[0-9]{5}$' then
    k := substr(p_item, 3)::int;
    return case when k between extract(year from t - 1)::int * 12 + extract(month from t - 1)::int - 1 and extract(year from t + 1)::int * 12 + extract(month from t + 1)::int - 1 then 500 end;
  end if;
  select * into c from fk.coin_item where item = p_item;
  if not found then return null; end if;
  for i in -1..1 loop
    w := (t + i - date '1970-01-01' + 3) / 7;
    if (c.grp = 'k' and w * 5 % 12 = c.pos) or (c.grp = 'b' and w * 3 % 8 = c.pos) or (c.grp = 'p' and (w * 3 + 1) % 8 = c.pos) then
      return round(c.price * 70 / 1000.0)::int * 10;
    end if;
  end loop;
  return c.price;
end $$;

create function public.fk_w_get(p_w text) returns jsonb language plpgsql security definer set search_path to '' as $$
declare h bytea := fk.w_root(p_w);
begin
  update fk.wal set seen_at = now() where id = h and seen_at < now() - interval '1 day';
  return fk.w_json(h);
end $$;
-- coinga olish: narxni server aytadi, p_max - ekranda ko'ringan narx
create function public.fk_w_spend(p_w text, p_item text, p_max int) returns jsonb language plpgsql security definer set search_path to '' as $$
declare h bytea := fk.w_root(p_w); r fk.wal; c int := fk.w_price(p_item);
begin
  select * into r from fk.wal where id = h for update;
  if found and r.moved is not null then h := fk.w_root(p_w); select * into r from fk.wal where id = h for update; end if;
  if r.id is not null and exists(select 1 from fk.wal_item where wal = h and item = p_item) then return fk.w_json(h) || '{"ok":true}'; end if;
  if c is null then raise exception 'item'; end if;
  if c > coalesce(p_max, 0) then return fk.w_json(h) || jsonb_build_object('e', 'price', 'price', c); end if;
  if coalesce(r.bal, 0) < c then return fk.w_json(h) || '{"e":"low"}'; end if;
  update fk.wal set bal = bal - c, seen_at = now() where id = h;
  insert into fk.wal_item(wal, item, price) values (h, p_item, c);
  return fk.w_json(h) || '{"ok":true}';
end $$;
-- ikki telefondagi hamyonni bittaga yig'ish. Ikkala kalitni ham bilgan odamgina qila oladi
create function public.fk_w_merge(p_from text, p_to text) returns jsonb language plpgsql security definer set search_path to '' as $$
declare a bytea; b bytea; x fk.wal;
begin
  perform pg_advisory_xact_lock(7461011);
  a := fk.w_root(p_from); b := fk.w_root(p_to);
  if a <> b and exists(select 1 from fk.wal where id = a) then
    insert into fk.wal(id) values (b) on conflict do nothing;
    perform 1 from fk.wal where id in (a, b) order by id for update;
    select * into x from fk.wal where id = a;
    update fk.wal set bal = bal + x.bal, bsh = bsh or x.bsh where id = b;
    insert into fk.wal_item(wal, item, price, at) select b, item, price, at from fk.wal_item where wal = a on conflict do nothing;
    delete from fk.wal_item where wal = a;
    update fk.wal_buy set wal = b where wal = a;
    update fk.wal set bal = 0, moved = b where id = a;
  end if;
  return fk.w_json(b);
end $$;

-- faqat Edge Function (service_role) chaqiradi
create function public.fk_w_try(p_w text, p_sku text, p_token text) returns jsonb language plpgsql security definer set search_path to '' as $$
declare h bytea := fk.w_root(p_w); v boolean;
begin
  if not exists(select 1 from fk.coin_sku where sku = p_sku) then raise exception 'sku'; end if;
  if exists(select 1 from fk.wal_buy where token_hash = sha256(convert_to(p_token, 'UTF8'))) then return jsonb_build_object('known', true); end if;
  delete from fk.wal_try where at < now() - interval '1 hour';
  if (select count(*) from fk.wal_try where wal = h) >= 40 or (select count(*) from fk.wal_try) >= 4000 then return jsonb_build_object('busy', true); end if;
  insert into fk.wal_try(wal) values (h);
  update fk.wal_cfg set void_at = now() where void_at < now() - interval '6 hours' returning true into v;
  return jsonb_build_object('void', coalesce(v, false));
end $$;
create function public.fk_w_credit(p_w text, p_sku text, p_token text, p_order text, p_qty int, p_test boolean) returns jsonb language plpgsql security definer set search_path to '' as $$
declare h bytea; k int; got int := 0;
begin
  perform pg_advisory_xact_lock_shared(7461011);
  h := fk.w_root(p_w);
  select n * least(greatest(coalesce(p_qty, 1), 1), 50) into k from fk.coin_sku where sku = p_sku;
  if k is null then raise exception 'sku'; end if;
  insert into fk.wal(id) values (h) on conflict do nothing;
  insert into fk.wal_buy(token_hash, order_id, sku, n, wal, test) values (sha256(convert_to(p_token, 'UTF8')), left(p_order, 80), p_sku, k, h, coalesce(p_test, false)) on conflict do nothing;
  if found then got := k; update fk.wal set bal = bal + k, bsh = bsh or p_sku = 'boshlangich', seen_at = now() where id = h; end if;
  return fk.w_json(h) || jsonb_build_object('n', got);
end $$;
-- Google orqali qaytarilgan to'lovlar: coin hisobdan ayriladi, sarflangan bo'lsa hisob minusga tushadi
create function public.fk_w_void(p_tokens text[]) returns int language plpgsql security definer set search_path to '' as $$
declare r record; c int := 0;
begin
  perform pg_advisory_xact_lock_shared(7461011);
  for r in update fk.wal_buy set voided = true where not voided and token_hash in (select sha256(convert_to(t, 'UTF8')) from unnest(p_tokens) t) returning wal, n loop
    update fk.wal set bal = bal - r.n where id = r.wal; c := c + 1;
  end loop;
  return c;
end $$;

revoke all on function fk.w_root(text), fk.w_json(bytea), fk.w_price(text, date) from public, anon, authenticated;
revoke all on function public.fk_w_get(text), public.fk_w_spend(text, text, int), public.fk_w_merge(text, text) from public;
grant execute on function public.fk_w_get(text), public.fk_w_spend(text, text, int), public.fk_w_merge(text, text) to anon, authenticated, service_role;
revoke all on function public.fk_w_try(text, text, text), public.fk_w_credit(text, text, text, text, int, boolean), public.fk_w_void(text[]) from public, anon, authenticated;
grant execute on function public.fk_w_try(text, text, text), public.fk_w_credit(text, text, text, text, int, boolean), public.fk_w_void(text[]) to service_role;
