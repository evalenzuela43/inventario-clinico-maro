-- Additive migration. Does not modify auth users, factors, or inventory records.
begin;
create or replace function public.security_auth_activity()
returns table(fecha timestamptz, evento text)
language plpgsql stable security definer set search_path = '' as $$
declare v_rol text;
begin
 if auth.uid() is null then raise exception 'Sin autorización'; end if;
 select rol into v_rol from public.usuarios where id=auth.uid() and activo;
 if v_rol is null then raise exception 'Sin autorización'; end if;
 if v_rol in ('admin','auditor') and coalesce(auth.jwt()->>'aal','') <> 'aal2' then raise exception 'MFA requerido'; end if;
 -- Personal events only. Never return payload, tokens, IP, emails or other users' details.
 return query select a.created_at, a.payload->>'action'
 from auth.audit_log_entries a
 where a.payload->>'actor_id'=auth.uid()::text and a.payload->>'action' is not null
 order by a.created_at desc limit 100;
end $$;
revoke all on function public.security_auth_activity() from public, anon;
grant execute on function public.security_auth_activity() to authenticated;
commit;
