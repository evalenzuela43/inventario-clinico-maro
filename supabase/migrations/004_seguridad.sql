-- Aplicar en entorno de pruebas primero. No elimina inventario.
begin;
alter table public.usuarios alter column activo set default false;
create or replace function public.current_rol() returns text language sql stable security definer set search_path=public as $$
 select rol from public.usuarios where id=auth.uid() and activo
 and (rol not in ('admin','auditor') or coalesce(auth.jwt()->>'aal','')='aal2')
$$;
create or replace function registrar_ingreso(p_insumo uuid, p_numero varchar, p_venc date, p_cantidad int)
returns void language plpgsql security definer set search_path=public as $$
declare v_lote uuid;
begin
  if coalesce(current_rol(),'') not in ('admin','bodega') then raise exception 'Sin permiso'; end if;
  if p_cantidad is null or p_cantidad <= 0 then raise exception 'La cantidad debe ser mayor a 0'; end if;
  if p_venc is null or p_venc <= current_date then raise exception 'La fecha de vencimiento debe ser futura'; end if;
  if nullif(btrim(p_numero), '') is null then raise exception 'Número de lote requerido'; end if;
  insert into lotes(insumo_id,numero_lote,fecha_vencimiento,cantidad_actual) values (p_insumo,p_numero,p_venc,p_cantidad)
  on conflict (insumo_id,numero_lote) do update set cantidad_actual = lotes.cantidad_actual + excluded.cantidad_actual
  where lotes.fecha_vencimiento = excluded.fecha_vencimiento
  returning id into v_lote;
  if v_lote is null then raise exception 'El lote tiene otra fecha de vencimiento'; end if;
  insert into movimientos(lote_id,usuario_id,tipo,cantidad,justificacion) values (v_lote,auth.uid(),'ingreso',p_cantidad,'Ingreso de lote');
end $$;
create or replace function registrar_salida(p_insumo uuid, p_cantidad int, p_just text)
returns void language plpgsql security definer set search_path=public as $$
declare r record; falta int := p_cantidad; tomar int;
begin
  if coalesce(current_rol(),'') not in ('admin','bodega') then raise exception 'Sin permiso'; end if;
  if p_cantidad is null or p_cantidad <= 0 then raise exception 'La cantidad debe ser mayor a 0'; end if;
  if nullif(btrim(p_just), '') is null then raise exception 'Motivo requerido'; end if;
  for r in select id, cantidad_actual from lotes
           where insumo_id=p_insumo and cantidad_actual>0 and fecha_vencimiento>=current_date
           order by fecha_vencimiento, id for update loop   -- FEFO
    exit when falta = 0;
    tomar := least(r.cantidad_actual, falta);
    update lotes set cantidad_actual = cantidad_actual - tomar where id = r.id;
    insert into movimientos(lote_id,usuario_id,tipo,cantidad,justificacion) values (r.id,auth.uid(),'salida',tomar,p_just);
    falta := falta - tomar;
  end loop;
  if falta > 0 then raise exception 'Stock insuficiente: faltan % unidades', falta; end if;
end $$;
create or replace function crear_orden_compra(p_proveedor uuid, p_items jsonb) returns uuid
language plpgsql security definer set search_path=public as $$
declare v_id uuid; it jsonb; v_precio numeric; v_cant int; v_total numeric := 0;
begin
  if coalesce(current_rol(),'') not in ('admin','comprador') then raise exception 'Sin permiso'; end if;
  if p_items is null or jsonb_array_length(p_items) = 0 then raise exception 'La orden no tiene líneas'; end if;
  insert into ordenes_compra(proveedor_id,usuario_id,estado) values (p_proveedor,auth.uid(),'borrador') returning id into v_id;
  for it in select * from jsonb_array_elements(p_items) loop
    v_cant := (it->>'cantidad')::int;
    if v_cant is null or v_cant <= 0 then raise exception 'Cantidad inválida'; end if;
    select precio into v_precio from precios_proveedor where proveedor_id=p_proveedor and insumo_id=(it->>'insumo_id')::uuid;
    if v_precio is null then raise exception 'El proveedor no tiene precio registrado para uno de los insumos'; end if;
    insert into ordenes_compra_detalle(orden_id,insumo_id,cantidad,precio_unitario) values (v_id,(it->>'insumo_id')::uuid,v_cant,v_precio);
    v_total := v_total + v_precio * v_cant;
  end loop;
  update ordenes_compra set total = v_total where id = v_id;
  return v_id;
end $$;
create or replace function generar_alertas() returns int language plpgsql security definer set search_path=public as $$
declare n int := 0; c int;
begin
  if auth.uid() is not null and coalesce(current_rol(),'') not in ('admin','bodega','comprador') then raise exception 'Sin permiso'; end if;
  perform pg_advisory_xact_lock(20261218);
  insert into alertas(insumo_id,tipo)
    select s.id,'stock_minimo' from v_stock s where s.stock <= s.umbral_minimo
    and not exists (select 1 from alertas a where a.insumo_id=s.id and a.tipo='stock_minimo' and a.estado='pendiente');
  get diagnostics c = row_count; n := n + c;
  insert into alertas(insumo_id,tipo)
    select distinct l.insumo_id,'vencimiento' from lotes l
    where l.cantidad_actual>0 and l.fecha_vencimiento <= current_date + 30
    and not exists (select 1 from alertas a where a.insumo_id=l.insumo_id and a.tipo='vencimiento' and a.estado='pendiente');
  get diagnostics c = row_count; return n + c;
end $$;
-- Evitar que clientes manipulen totales o líneas fuera de la RPC.
revoke insert, update, delete on public.ordenes_compra, public.ordenes_compra_detalle from authenticated, anon;
grant update(estado) on public.ordenes_compra to authenticated;
-- Auditar proveedores, precios y detalle de compra.
do $$ declare t text; begin
 foreach t in array array['proveedores','precios_proveedor','ordenes_compra_detalle'] loop
 execute format('drop trigger if exists audit_%1$s on public.%1$s',t);
 execute format('create trigger audit_%1$s after insert or update or delete on public.%1$s for each row execute function public.audit_fn()',t);
 end loop;
end $$;
create or replace function public.validar_estado_orden() returns trigger language plpgsql set search_path=public as $$
begin
 if new.estado is distinct from old.estado and not (old.estado='borrador' and new.estado='emitida') then
 raise exception 'Transición de estado no permitida'; end if;
 return new;
end $$;
drop trigger if exists validar_estado_orden on public.ordenes_compra;
create trigger validar_estado_orden before update of estado on public.ordenes_compra for each row execute function public.validar_estado_orden();
create or replace function public.evitar_bloqueo_propio() returns trigger language plpgsql set search_path=public as $$
begin
 if auth.uid()=old.id and (new.rol is distinct from old.rol or new.activo is distinct from old.activo) then
 raise exception 'No puedes modificar tu propio rol o estado'; end if;
 return new;
end $$;
drop trigger if exists evitar_bloqueo_propio on public.usuarios;
create trigger evitar_bloqueo_propio before update on public.usuarios for each row execute function public.evitar_bloqueo_propio();
commit;
