D=/var/tmp/fkpg; P=/usr/lib/postgresql/16/bin
if [ ! -d $D ]; then mkdir $D; chown postgres $D; su postgres -c "$P/initdb -D $D -A trust >/dev/null"; fi
su postgres -c "$P/pg_ctl -D $D status" >/dev/null || su postgres -c "$P/pg_ctl -D $D -o '-p 5499 -k /var/tmp' -l $D/log -w start" >/dev/null
su postgres -c "psql -h /var/tmp -p 5499 -qAt -c 'drop database if exists fk' -c 'create database fk'"
su postgres -c "psql -h /var/tmp -p 5499 -qAt -d postgres" <<'S'
do $$ begin create role anon; exception when others then null; end $$; do $$ begin create role authenticated; exception when others then null; end $$; do $$ begin create role service_role bypassrls; exception when others then null; end $$;
S
{ cat <<'S'
create schema fk; 
create function fk.sid(p text) returns bytea language plpgsql immutable set search_path to '' as $f$ begin if p is null or p !~ '^[0-9a-f]{64}$' then raise exception 'key'; end if; return sha256(convert_to(p,'UTF8')); end $f$;
S
cat hamyon.sql; } | su postgres -c "psql -h /var/tmp -p 5499 -d fk -v ON_ERROR_STOP=1 -q" && echo baza tayyor
