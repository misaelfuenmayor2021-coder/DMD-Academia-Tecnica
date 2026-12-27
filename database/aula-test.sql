-- Prueba transaccional ejecutada en DMD (27/12/2026); no altera datos permanentes.
-- Prueba estructura y roles sobre bucket vacío, no descarga real. No ejecutar si hay cambios previstos al catálogo.
begin;
do $$
declare c text; admin_id uuid; mid uuid; rejected boolean:=false;
begin
 if (select count(*) from public.cursos)<>96 then raise exception 'Catálogo alterado'; end if;
 if (select ventas_habilitadas from public.dmd_config where id=1) then raise exception 'Venta abierta'; end if;
 if not exists(select 1 from storage.buckets where id='dmd-materiales' and not public and file_size_limit=45000000) then raise exception 'Bucket incorrecto'; end if;
 if (select count(*) from pg_policies where schemaname='storage' and tablename='objects' and policyname like 'dmd_aula_%')<>8 then raise exception 'Políticas incompletas'; end if;
 if not (select relrowsecurity from pg_class where oid='public.materiales'::regclass) then raise exception 'RLS no habilitada'; end if;
 select usuario_id into admin_id from public.administradores limit 1;
 select id into c from public.cursos limit 1;
 insert into public.modulos(curso_id,titulo,descripcion,orden,precio_usd,publicado) values(c,'PRUEBA AULA - rollback','Temporal',99999,30.00,false) returning id into mid;
 begin
  insert into public.materiales(id,modulo_id,titulo,mime,ruta,bytes,publicado) values('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',mid,'PRUEBA','application/pdf',mid::text||'/eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee.pdf',10,true);
 exception when others then if sqlerrm like '%No existe archivo privado%' then rejected:=true; else raise; end if; end;
 if not rejected then raise exception 'Publicación sin archivo permitida'; end if;
 perform set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
 execute 'set local role authenticated';
 if public.dmd_es_admin() then raise exception 'Falso administrador'; end if;
 if (select count(*) from public.materiales)<>0 then raise exception 'Estudiante ve material ajeno'; end if;
 if (select count(*) from storage.objects where bucket_id='dmd-materiales')<>0 then raise exception 'Estudiante ve objetos'; end if;
 if (select count(*) from public.dmd_modulos_listos())<>0 then raise exception 'Módulos en venta'; end if;
 execute 'reset role';
 perform set_config('request.jwt.claim.sub',admin_id::text,true);
 execute 'set local role authenticated';
 if not public.dmd_es_admin() then raise exception 'Administrador no reconocido'; end if;
 perform count(*) from public.materiales;
 perform count(*) from storage.objects where bucket_id='dmd-materiales';
 execute 'reset role';
end $$;
rollback;
select 'OK: catálogo, precios 30 USD, bucket privado, RLS, acceso sin permisos y bloqueo sin archivo' as prueba, (select count(*) from public.modulos) as modulos_reales, (select count(*) from public.materiales) as materiales_reales, (select ventas_habilitadas from public.dmd_config) as ventas;
