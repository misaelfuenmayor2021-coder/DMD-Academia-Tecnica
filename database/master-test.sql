-- Prueba transaccional: no conserva usuarios, pagos ni modificaciones de ventas.
begin;
insert into auth.users(id,email,aud,role) values('00000000-0000-4000-8000-00000000d001','dmd-test-owner@example.invalid','authenticated','authenticated'),('00000000-0000-4000-8000-00000000d002','dmd-test-student@example.invalid','authenticated','authenticated');
insert into public.administradores(usuario_id) values('00000000-0000-4000-8000-00000000d001');
insert into public.estudiantes(usuario_id,nombre) values('00000000-0000-4000-8000-00000000d002','Prueba temporal');
insert into public.cursos(id,area_id,titulo,estado,precio_usd) values('test-dmd-only','area-1','Prueba temporal','publicado',3);
insert into public.modulos(id,curso_id,titulo,orden,precio_usd,publicado) values('00000000-0000-4000-8000-00000000d003','test-dmd-only','Prueba',1,3,true);
insert into public.metodos_pago(etiqueta,datos) values('Prueba privada','SIN DATOS REALES');
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-00000000d002',true);
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-00000000d002","role":"authenticated"}',true);
do $$begin
 if public.dmd_es_admin() then raise exception 'Estudiante obtuvo rol admin'; end if;
 if exists(select 1 from public.metodos_pago) then raise exception 'Búnker expuesto'; end if;
 begin perform public.dmd_solicitar('00000000-0000-4000-8000-00000000d003','otro','DMDTEST23'); raise exception 'ERROR: se aceptó venta cerrada';
 exception when others then if sqlerrm='ERROR: se aceptó venta cerrada' or sqlerrm not like '%cerradas%' then raise; end if; end;
 begin insert into public.accesos(usuario_id,modulo_id) values(auth.uid(),'00000000-0000-4000-8000-00000000d003'); raise exception 'ERROR: alumno creó acceso';
 exception when insufficient_privilege then null; end;
end $$;
reset role;
update public.dmd_config set ventas_habilitadas=true where id=1;
update public.cursos set inscripciones_abiertas=true where id='test-dmd-only';
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-00000000d002',true);
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-00000000d002","role":"authenticated"}',true);
do $$declare req uuid; begin
 req:=public.dmd_solicitar('00000000-0000-4000-8000-00000000d003','otro','DMDTEST23');
 if not exists(select 1 from public.solicitudes where id=req and importe_usd=3 and estado='pendiente') then raise exception 'Importe incorrecto'; end if;
 if exists(select 1 from public.accesos where modulo_id='00000000-0000-4000-8000-00000000d003') then raise exception 'Acceso previo a aprobación'; end if;
 begin perform public.dmd_revisar(req,true,''); raise exception 'ERROR: estudiante aprobó';
 exception when others then if sqlerrm not like '%denegado%' then raise; end if; end;
 begin perform public.dmd_solicitar('00000000-0000-4000-8000-00000000d003','otro','DMDTEST23'); raise exception 'ERROR: duplicado';
 exception when others then if sqlerrm not like '%registrada%' then raise; end if; end;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-00000000d001',true);
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-00000000d001","role":"authenticated"}',true);
do $$declare req uuid; begin
 if not public.dmd_es_admin() then raise exception 'Administrador no reconocido'; end if;
 if not exists(select 1 from public.metodos_pago where etiqueta='Prueba privada') then raise exception 'Admin sin acceso al búnker'; end if;
 select id into req from public.solicitudes where comprobante='DMDTEST23';
 perform public.dmd_revisar(req,true,'Pago de prueba');
 if not exists(select 1 from public.accesos where usuario_id='00000000-0000-4000-8000-00000000d002' and modulo_id='00000000-0000-4000-8000-00000000d003' and not revocado) then raise exception 'Acceso no concedido'; end if;
 if not exists(select 1 from public.dmd_auditoria where objeto=req and accion='aprobado') then raise exception 'Auditoría ausente'; end if;
 begin perform public.dmd_revisar(req,true,''); raise exception 'ERROR: doble aprobación'; exception when others then if sqlerrm not like '%ya fue revisada%' then raise; end if; end;
 perform public.dmd_revocar('00000000-0000-4000-8000-00000000d002','00000000-0000-4000-8000-00000000d003',true);
 if not exists(select 1 from public.accesos where usuario_id='00000000-0000-4000-8000-00000000d002' and modulo_id='00000000-0000-4000-8000-00000000d003' and revocado) then raise exception 'Revocación falló'; end if;
end $$;
reset role;
set local role anon;
do $$begin
 begin perform 1 from public.metodos_pago; raise exception 'ERROR: anon leyó búnker'; exception when insufficient_privilege then null; end;
end $$;
reset role;
rollback;
select 'PRUEBAS DMD CORRECTAS: ventas cerradas, roles, solicitud, duplicados, aprobación, auditoría, revocación y búnker' as resultado;
