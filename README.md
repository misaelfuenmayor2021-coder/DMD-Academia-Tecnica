# DMD Academia Técnica

División educativa independiente. No modificar repositorios inmobiliarios.

## Estado
Portal y catálogo de 96 cursos en borrador. Sin ventas activas. No almacenar credenciales ni datos privados en GitHub público.

## Arquitectura
- GitHub Pages: interfaz pública, catálogo público en español, inglés y portugués.
- Supabase: autenticación, catálogo editable, roles, solicitudes de pago, acceso por módulo, auditoría y certificados verificables. RLS obligatoria; aprobación de pagos exclusivamente del servidor por administrador.
- Telegram: comunidad independiente de 16 temas y bots Guardián y Orientador instalados. Cloudflare Workers gratuito sujeto a cuotas; secretos únicamente en el servidor.
- Video privado: proveedor pendiente de activación y autorización de costos; enlaces temporales emitidos tras comprobar acceso.
- Precios base USD, módulos de 1 a 5 USD; conversiones indicativas y BCV con fecha y fuente. Pago manual verificado antes de conceder acceso.

## Lanzamiento
Activar GitHub Pages desde Settings > Pages, rama main, raíz. Probar navegación y catálogo. No abrir inscripciones hasta validar autenticación, permisos, pagos, contenidos y recuperación de datos. No contratar servicios de pago sin autorización.


## Portal comercial
- index.html: vitrina pública responsive con búsqueda, filtros, fichas individuales y 3 idiomas (interfaz y títulos iniciales). Enlace por curso: ?curso=1-1.
- config.json: contactos comerciales públicos y enlace público de Telegram; jamás guardar datos bancarios, comprobantes o secretos aquí. Supabase URL y clave PUBLICABLE pueden configurarse para leer el catálogo público con RLS; el JSON local sirve como respaldo sin inscripciones abiertas.
- Los artículos de catálogo son referencias proyectadas, no cursos listos para vender. Los dos contactos de WhatsApp permiten consultas. Google Meet, Zoom, comunidad y bots estarán operativos solo después de configurar sus servicios.
- Imágenes promocionales originales generadas para DMD, de carácter ilustrativo. No representan material de cursos reales.

## Máster y cuenta (27/12/2026)
- `cuenta.html`: inicio de sesión del propietario y futuras cuentas de estudiantes; sin contraseñas ni claves privadas en el repositorio. La cuenta propietaria fue invitada mediante Supabase Auth. El rol se concede exclusivamente por base de datos.
- `database/master.sql`: migración aplicada en el proyecto DMD; roles, RLS, permisos explícitos, catálogo, búnker, auditoría y RPC de aprobación atómica. `database/master-test.sql`: pruebas transaccionales con rollback ejecutadas correctamente.
- `database/security-hardening.sql`: revocación de permisos de API de la función automática RLS de Supabase. Queda revisar protección de contraseñas filtradas (según disponibilidad del plan).
- Comprobación real en navegador: login con cuenta temporal, 16 áreas, 96 cursos, solicitudes y búnker. Eliminada la cuenta de prueba; un único propietario autorizado. Inscripciones globales deshabilitadas.
- El búnker está vacío hasta registrar datos confirmados en el Máster. No se procesan pagos en línea; el administrador verifica los depósitos y aprueba manualmente. No se cargaron videos ni se abrió ninguna inscripción. Los accesos se asignan por módulo a la cuenta; el servicio de entrega protegida aún debe implementarse. No abrir ventas hasta probarlo.
- Los correos Auth del plan gratuito tienen límites; antes de abrir registro general, comprobar entregabilidad a estudiantes y configurar un remitente compatible si es necesario. La interfaz privada está en español.
