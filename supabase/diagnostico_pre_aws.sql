-- Solo lectura: ejecutar con el rol administrativo autorizado en SQL Editor.
-- No aplicar migraciones automáticamente sobre producción.
begin read only;
select table_name, column_name, data_type, is_nullable from information_schema.columns where table_schema='public' order by table_name,ordinal_position;
select conrelid::regclass as tabla, conname, contype, pg_get_constraintdef(oid) as definicion from pg_constraint where connamespace='public'::regnamespace order by 1,2;
select tablename,indexname,indexdef from pg_indexes where schemaname='public' order by tablename,indexname;
select relname,relrowsecurity,relforcerowsecurity from pg_class where relnamespace='public'::regnamespace and relkind='r' order by relname;
select tablename,policyname,roles,cmd,qual,with_check from pg_policies where schemaname='public' order by tablename,policyname;
select relname,n_live_tup,seq_scan,idx_scan from pg_stat_user_tables where schemaname='public' order by relname;
select proname,prosecdef,proconfig from pg_proc where pronamespace='public'::regnamespace order by proname;
rollback;
