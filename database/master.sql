-- DMD etapa Máster. Ejecutar una sola vez sobre el proyecto DMD existente.
begin;
create schema if not exists dmd_private;
revoke all on schema dmd_private from public, anon, authenticated;
grant usage on schema dmd_private to authenticated;

-- Perímetro: permisos explícitos, RLS para todas las tablas de la aplicación.
revoke all on public.areas,public.cursos,public.modulos,public.administradores,public.estudiantes,public.solicitudes,public.accesos from anon,authenticated;
grant select on public.areas,public.cursos,public.modulos to anon,authenticated;
grant select on public.administradores,public.estudiantes,public.solicitudes,public.accesos to authenticated;
grant insert,update on public.areas,public.cursos,public.modulos to authenticated;
grant insert(usuario_id,nombre,telefono),update(nombre,telefono) on public.estudiantes to authenticated;

create or replace function public.dmd_es_admin() returns boolean
language sql stable security invoker set search_path='' as $$
 select exists(select 1 from public.administradores where usuario_id=(select auth.uid()));
$$;
revoke all on function public.dmd_es_admin() from public,anon;
grant execute on function public.dmd_es_admin() to authenticated;

create policy dmd_areas_admin on public.areas for all to authenticated
 using ((select public.dmd_es_admin())) with check ((select public.dmd_es_admin()));
create policy dmd_cursos_admin on public.cursos for all to authenticated
 using ((select public.dmd_es_admin())) with check ((select public.dmd_es_admin()));
create policy dmd_modulos_admin on public.modulos for all to authenticated
 using ((select public.dmd_es_admin())) with check ((select public.dmd_es_admin()));
create policy dmd_estudiantes_admin on public.estudiantes for select to authenticated using ((select public.dmd_es_admin()));
create policy dmd_estudiantes_insert on public.estudiantes for insert to authenticated with check (usuario_id=(select auth.uid()));
create policy dmd_estudiantes_update on public.estudiantes for update to authenticated using (usuario_id=(select auth.uid())) with check (usuario_id=(select auth.uid()));
create policy dmd_solicitudes_admin on public.solicitudes for select to authenticated using ((select public.dmd_es_admin()));
create policy dmd_accesos_admin on public.accesos for select to authenticated using ((select public.dmd_es_admin()));
-- Un comprador conserva los metadatos de su módulo aunque se cierre la inscripción.
create policy dmd_modulo_comprado on public.modulos for select to authenticated using
 (exists(select 1 from public.accesos x where x.modulo_id=modulos.id and x.usuario_id=(select auth.uid()) and not x.revocado and (x.vence_en is null or x.vence_en>now())));

alter table public.solicitudes add column metodo text not null default 'otro' check (metodo in ('banesco_pm','bdv_pm','banesco_transfer','binance','otro')),
 add column revisado_en timestamptz, add column revisado_por uuid references auth.users(id), add column nota_revision text;
create unique index dmd_solicitud_pendiente on public.solicitudes(usuario_id,modulo_id) where estado='pendiente';
create unique index dmd_comprobante_activo on public.solicitudes(metodo,upper(regexp_replace(comprobante,'[^A-Za-z0-9]','','g'))) where estado in ('pendiente','aprobado');
create index dmd_solicitudes_modulo on public.solicitudes(modulo_id);
create index dmd_accesos_modulo on public.accesos(modulo_id);
create index dmd_cursos_area on public.cursos(area_id);

create table public.dmd_config (
 id integer primary key check(id=1), ventas_habilitadas boolean not null default false
);
insert into public.dmd_config(id) values(1);
alter table public.dmd_config enable row level security;
revoke all on public.dmd_config from anon,authenticated;
grant select on public.dmd_config to anon,authenticated;
create policy dmd_config_lectura on public.dmd_config for select to anon,authenticated using(true);

create table public.metodos_pago (
 id uuid primary key default gen_random_uuid(), etiqueta text not null check(length(etiqueta) between 1 and 120),
 datos text not null check(length(datos) between 1 and 3000), activo boolean not null default true,
 creado_en timestamptz not null default now()
);
alter table public.metodos_pago enable row level security;
revoke all on public.metodos_pago from anon,authenticated;
grant select,insert,update on public.metodos_pago to authenticated;
create policy dmd_bunker_admin on public.metodos_pago for all to authenticated
 using ((select public.dmd_es_admin())) with check ((select public.dmd_es_admin()));

create table public.dmd_auditoria (
 id bigint generated always as identity primary key, actor uuid not null, accion text not null,
 objeto uuid not null, detalle text, fecha timestamptz not null default now()
);
alter table public.dmd_auditoria enable row level security;
revoke all on public.dmd_auditoria from anon,authenticated;
grant select on public.dmd_auditoria to authenticated;
create policy dmd_auditoria_admin on public.dmd_auditoria for select to authenticated using ((select public.dmd_es_admin()));

-- Mientras no este listo el proveedor de contenidos protegidos, ni el Máster ni un cliente puede abrir ventas.
create or replace function dmd_private.validar_inscripcion() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.inscripciones_abiertas then
  if not exists(select 1 from public.dmd_config where id=1 and ventas_habilitadas) then
   raise exception 'Las inscripciones globales están cerradas hasta validar contenido protegido.';
  end if;
  if not exists(select 1 from public.modulos where curso_id=new.id and publicado and precio_usd between 1 and 5) then
   raise exception 'Se requiere al menos un módulo publicado con precio.';
  end if;
 end if;
 return new;
end $$;
revoke all on function dmd_private.validar_inscripcion() from public,anon,authenticated;
create trigger dmd_validar_inscripcion before insert or update on public.cursos for each row execute function dmd_private.validar_inscripcion();

-- Las solicitudes y los accesos no tienen permisos de escritura desde la API.
-- Las funciones con derechos elevados viven fuera del esquema expuesto; cada una verifica identidad/rol.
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
 if m is null or m<1 or m>5 then raise exception 'Módulo no disponible'; end if;
 if exists(select 1 from public.accesos where usuario_id=u and modulo_id=p_modulo and not revocado and (vence_en is null or vence_en>now())) then raise exception 'Ya tienes acceso'; end if;
 begin
 insert into public.solicitudes(usuario_id,modulo_id,metodo,comprobante,importe_usd) values(u,p_modulo,p_metodo,ref,m) returning id into r;
 exception when unique_violation then raise exception 'Ya hay una solicitud o referencia registrada. Consulta con DMD.'; end;
 return r;
end $$;
create or replace function dmd_private.revisar(p_id uuid,p_aprobar boolean,p_nota text) returns text
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); s public.solicitudes%rowtype; nuevo text;
begin
 if u is null or not exists(select 1 from public.administradores where usuario_id=u) then raise exception 'Acceso denegado'; end if;
 if p_aprobar is null then raise exception 'Selecciona una decisión'; end if;
 if length(coalesce(p_nota,''))>500 then raise exception 'Nota demasiado larga'; end if;
 select * into s from public.solicitudes where id=p_id for update;
 if not found then raise exception 'Solicitud no encontrada'; end if;
 if s.estado<>'pendiente' then raise exception 'La solicitud ya fue revisada'; end if;
 nuevo:=case when p_aprobar then 'aprobado' else 'rechazado' end;
 if p_aprobar then
  insert into public.accesos(usuario_id,modulo_id) values(s.usuario_id,s.modulo_id)
  on conflict(usuario_id,modulo_id) do update set revocado=false,vence_en=null,concedido_en=now();
 end if;
 update public.solicitudes set estado=nuevo,revisado_en=now(),revisado_por=u,nota_revision=nullif(btrim(coalesce(p_nota,'')),'') where id=p_id;
 insert into public.dmd_auditoria(actor,accion,objeto) values(u,nuevo,p_id);
 return nuevo;
end $$;
create or replace function dmd_private.revocar(p_usuario uuid,p_modulo uuid,p_revocar boolean) returns boolean
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null or not exists(select 1 from public.administradores where usuario_id=u) then raise exception 'Acceso denegado'; end if;
 if p_revocar is null then raise exception 'Decisión inválida'; end if;
 update public.accesos set revocado=p_revocar where usuario_id=p_usuario and modulo_id=p_modulo;
 if not found then raise exception 'Acceso no encontrado'; end if;
 insert into public.dmd_auditoria(actor,accion,objeto,detalle) values(u,case when p_revocar then 'revocado' else 'restaurado' end,p_modulo,p_usuario::text);
 return p_revocar;
end $$;
revoke all on function dmd_private.solicitar(uuid,text,text),dmd_private.revisar(uuid,boolean,text),dmd_private.revocar(uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function dmd_private.solicitar(uuid,text,text),dmd_private.revisar(uuid,boolean,text),dmd_private.revocar(uuid,uuid,boolean) to authenticated;
create or replace function public.dmd_solicitar(p_modulo uuid,p_metodo text,p_comprobante text) returns uuid language sql security invoker set search_path='' as $$select dmd_private.solicitar(p_modulo,p_metodo,p_comprobante)$$;
create or replace function public.dmd_revisar(p_id uuid,p_aprobar boolean,p_nota text default '') returns text language sql security invoker set search_path='' as $$select dmd_private.revisar(p_id,p_aprobar,p_nota)$$;
create or replace function public.dmd_revocar(p_usuario uuid,p_modulo uuid,p_revocar boolean) returns boolean language sql security invoker set search_path='' as $$select dmd_private.revocar(p_usuario,p_modulo,p_revocar)$$;
revoke all on function public.dmd_solicitar(uuid,text,text),public.dmd_revisar(uuid,boolean,text),public.dmd_revocar(uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function public.dmd_solicitar(uuid,text,text),public.dmd_revisar(uuid,boolean,text),public.dmd_revocar(uuid,uuid,boolean) to authenticated;
notify pgrst,'reload schema';
commit;
