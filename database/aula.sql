-- DMD aula privada: piloto en Storage; no habilita ventas.
begin;
create table if not exists public.materiales (
 id uuid primary key,
 modulo_id uuid not null references public.modulos(id) on delete restrict,
 titulo text not null check(length(btrim(titulo)) between 1 and 150),
 mime text not null check(mime in ('application/pdf','video/mp4','video/webm')),
 ruta text not null unique,
 bytes bigint not null check(bytes between 1 and 45000000),
 publicado boolean not null default false,
 creado_en timestamptz not null default now(),
 constraint dmd_material_ruta check(ruta=modulo_id::text||'/'||id::text||case mime when 'application/pdf' then '.pdf' when 'video/mp4' then '.mp4' when 'video/webm' then '.webm' end)
);
create index if not exists dmd_material_modulo on public.materiales(modulo_id);
alter table public.materiales enable row level security;
revoke all on public.materiales from public,anon,authenticated;
grant select,insert on public.materiales to authenticated;
grant update(titulo,publicado) on public.materiales to authenticated;
drop policy if exists dmd_material_admin on public.materiales;
create policy dmd_material_admin on public.materiales for all to authenticated
 using ((select public.dmd_es_admin())) with check ((select public.dmd_es_admin()));
drop policy if exists dmd_material_alumno on public.materiales;
create policy dmd_material_alumno on public.materiales for select to authenticated using (
 publicado and exists(select 1 from public.accesos a where a.modulo_id=materiales.modulo_id and a.usuario_id=(select auth.uid()) and not a.revocado and (a.vence_en is null or a.vence_en>now()))
);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('dmd-materiales','dmd-materiales',false,45000000,array['application/pdf','video/mp4','video/webm'])
on conflict(id) do update set public=false,file_size_limit=45000000,allowed_mime_types=excluded.allowed_mime_types;
-- Lectura de objetos: alumnado solo vía petición autenticada; nunca firma URLs.
-- Restricción adicional evita que una política permisiva existente exponga este bucket.
drop policy if exists dmd_aula_guard_select on storage.objects;
create policy dmd_aula_guard_select on storage.objects as restrictive for select to authenticated
 using (bucket_id<>'dmd-materiales' or (
 (select auth.uid()) is not null and (
 (select public.dmd_es_admin()) or (
 storage.allow_any_operation(array['object.get_authenticated_info','object.get_authenticated']) and
 exists(select 1 from public.materiales m where m.ruta=objects.name and m.publicado and exists(select 1 from public.accesos a where a.modulo_id=m.modulo_id and a.usuario_id=(select auth.uid()) and not a.revocado and (a.vence_en is null or a.vence_en>now())))
 ))));
drop policy if exists dmd_aula_read on storage.objects;
create policy dmd_aula_read on storage.objects for select to authenticated using (
 bucket_id='dmd-materiales' and ((select public.dmd_es_admin()) or (
 storage.allow_any_operation(array['object.get_authenticated_info','object.get_authenticated']) and
 exists(select 1 from public.materiales m where m.ruta=objects.name and m.publicado and exists(select 1 from public.accesos a where a.modulo_id=m.modulo_id and a.usuario_id=(select auth.uid()) and not a.revocado and (a.vence_en is null or a.vence_en>now()))))));
drop policy if exists dmd_aula_guard_insert on storage.objects;
create policy dmd_aula_guard_insert on storage.objects as restrictive for insert to authenticated with check (bucket_id<>'dmd-materiales' or ((select auth.uid()) is not null and (select public.dmd_es_admin())));
drop policy if exists dmd_aula_guard_update on storage.objects;
create policy dmd_aula_guard_update on storage.objects as restrictive for update to authenticated using (bucket_id<>'dmd-materiales') with check (bucket_id<>'dmd-materiales');
drop policy if exists dmd_aula_guard_delete on storage.objects;
create policy dmd_aula_guard_delete on storage.objects as restrictive for delete to authenticated using (bucket_id<>'dmd-materiales' or ((select auth.uid()) is not null and (select public.dmd_es_admin()) and not exists(select 1 from public.materiales m where m.ruta=objects.name)));
drop policy if exists dmd_aula_upload on storage.objects;
create policy dmd_aula_upload on storage.objects for insert to authenticated with check (bucket_id='dmd-materiales' and (select public.dmd_es_admin()) and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}[.](pdf|mp4|webm)$');
drop policy if exists dmd_aula_delete_orphan on storage.objects;
create policy dmd_aula_delete_orphan on storage.objects for delete to authenticated using (bucket_id='dmd-materiales' and (select public.dmd_es_admin()) and not exists(select 1 from public.materiales m where m.ruta=objects.name));
drop policy if exists dmd_aula_anon_guard on storage.objects;
create policy dmd_aula_anon_guard on storage.objects as restrictive for all to anon
 using(bucket_id<>'dmd-materiales') with check(bucket_id<>'dmd-materiales');
-- Verify actual object exists before allowing publication (deny missing files).
create or replace function dmd_private.validar_material() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if not exists(select 1 from storage.objects o where o.bucket_id='dmd-materiales' and o.name=new.ruta) then
  raise exception 'No existe archivo privado para este material';
 end if;
 return new;
end $$;
revoke all on function dmd_private.validar_material() from public,anon,authenticated;
drop trigger if exists dmd_validar_material on public.materiales;
create trigger dmd_validar_material before insert or update on public.materiales for each row execute function dmd_private.validar_material();
create or replace function dmd_private.validar_inscripcion() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.inscripciones_abiertas then
  if not exists(select 1 from public.dmd_config where id=1 and ventas_habilitadas) then
   raise exception 'Las inscripciones globales están cerradas hasta validar contenido protegido.';
  end if;
  if not exists(select 1 from public.modulos mo join public.materiales ma on ma.modulo_id=mo.id where mo.curso_id=new.id and mo.publicado and mo.precio_usd>=1 and ma.publicado) then
   raise exception 'Se requiere al menos un módulo publicado con precio y material privado listo.';
  end if;
 end if;
 return new;
end $$;
create or replace function dmd_private.solicitar(p_modulo uuid,p_metodo text,p_comprobante text) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); m numeric; r uuid; ref text:=upper(regexp_replace(btrim(coalesce(p_comprobante,'')),'[^A-Za-z0-9]','','g'));
begin
 if u is null then raise exception 'Inicia sesión'; end if;
 if not exists(select 1 from public.estudiantes where usuario_id=u) then raise exception 'Completa tu perfil'; end if;
 if p_metodo is null or p_metodo not in ('banesco_pm','bdv_pm','banesco_transfer','binance','otro') or length(ref) not between 4 and 80 or length(coalesce(p_comprobante,''))>120 then raise exception 'Referencia o método inválidos'; end if;
 if not exists(select 1 from public.dmd_config where id=1 and ventas_habilitadas) then raise exception 'Inscripciones aún cerradas'; end if;
 select mo.precio_usd into m from public.modulos mo join public.cursos c on c.id=mo.curso_id join public.areas a on a.id=c.area_id
 where mo.id=p_modulo and mo.publicado and c.estado='publicado' and c.inscripciones_abiertas and a.visible for share of mo,c,a;
 if m is null or m<1 or m<>round(m,2) then raise exception 'Módulo no disponible'; end if;
 if not exists(select 1 from public.materiales where modulo_id=p_modulo and publicado) then raise exception 'Contenido aún no disponible'; end if;
 if exists(select 1 from public.accesos where usuario_id=u and modulo_id=p_modulo and not revocado and (vence_en is null or vence_en>now())) then raise exception 'Ya tienes acceso'; end if;
 begin
 insert into public.solicitudes(usuario_id,modulo_id,metodo,comprobante,importe_usd) values(u,p_modulo,p_metodo,ref,m) returning id into r;
 exception when unique_violation then raise exception 'Ya hay una solicitud o referencia registrada. Consulta con DMD.'; end;
 return r;
end $$;
-- Solo identificadores de módulos disponibles; no se exponen rutas ni materiales.
create or replace function dmd_private.modulos_listos() returns table(id uuid)
 language sql stable security definer set search_path='' as $$
 select mo.id from public.modulos mo
 join public.cursos c on c.id=mo.curso_id join public.areas a on a.id=c.area_id
 where (select auth.uid()) is not null and a.visible and c.estado='publicado' and c.inscripciones_abiertas
 and mo.publicado and mo.precio_usd>=1 and mo.precio_usd=round(mo.precio_usd,2)
 and exists(select 1 from public.materiales m where m.modulo_id=mo.id and m.publicado)
 and exists(select 1 from public.dmd_config where id=1 and ventas_habilitadas)
 $$;
revoke all on function dmd_private.modulos_listos() from public,anon,authenticated;
grant execute on function dmd_private.modulos_listos() to authenticated;
create or replace function public.dmd_modulos_listos() returns table(id uuid)
 language sql stable security invoker set search_path='' as $$select * from dmd_private.modulos_listos()$$;
revoke all on function public.dmd_modulos_listos() from public,anon,authenticated;
grant execute on function public.dmd_modulos_listos() to authenticated;
commit;
