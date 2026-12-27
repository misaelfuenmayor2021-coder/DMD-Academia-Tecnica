# DMD Academia Técnica

División educativa independiente. No modificar repositorios inmobiliarios.

## Estado
Portal y catálogo de 96 cursos en borrador. Sin ventas activas. No almacenar credenciales ni datos privados en GitHub público.

## Arquitectura
- GitHub Pages: interfaz pública, catálogo público en español, inglés y portugués.
- Supabase: autenticación, catálogo editable, roles, solicitudes de pago, acceso por módulo, auditoría y certificados verificables. RLS obligatoria; aprobación de pagos exclusivamente del servidor por administrador.
- Telegram: comunidad independiente de 16 temas y bots Guardián y Orientador instalados. Cloudflare Workers gratuito sujeto a cuotas; secretos únicamente en el servidor.
- Aula privada: piloto Supabase Storage (bucket privado `dmd-materiales`, PDF/MP4/WebM hasta 45 MB). Lectura autenticada por acceso individual; no se generan URLs firmadas para estudiantes.
- Precios base USD, módulos desde 1 USD con precios flexibles; conversiones indicativas y BCV con fecha y fuente. Pago manual verificado antes de conceder acceso.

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
- El búnker está vacío hasta registrar datos confirmados en el Máster. No se procesan pagos en línea; el administrador verifica los depósitos y aprueba manualmente. No se cargaron videos ni se abrió ninguna inscripción. Los accesos se asignan por módulo a la cuenta; el aula privada se incorpora en la siguiente sección. No abrir ventas hasta verificar la entrega de extremo a extremo.
- Los correos Auth del plan gratuito tienen límites; antes de abrir registro general, comprobar entregabilidad a estudiantes y configurar un remitente compatible si es necesario. La interfaz privada está en español.

## Aula y materiales (27/12/2026)
- `database/aula.sql`: aplicada al proyecto DMD. Bucket privado, RLS de metadatos y objetos, lectura por acceso activo y operación autenticada (sin firma de URLs por estudiantes), subida administradora, sin sobrescritura, publicación solo tras comprobar existencia del objeto. La solicitud exigirá al menos un archivo publicado y precio válido de USD ≥1. Las inscripciones globales permanecen cerradas.
- Máster > Materiales privados: elige curso/módulo, sube archivo, previsualiza y publica. No se cargaron cursos reales. La cuenta compra módulos; los precios de cursos completos son referencias editables y no representan todavía un carrito de paquetes.
- Alumno > Mi aula virtual: reproduce/abre solo archivos publicados de módulos concedidos. La vista descarga el archivo autenticado a una URL local temporal del navegador, revocada al cerrar la vista o sesión. No es DRM: un alumno legítimo aún podría guardar, grabar o capturar los contenidos. Revocar acceso impide nuevas peticiones; no borra copias ya recibidas.
- El límite de 45 MB es un límite interno del piloto, no garantía de capacidad total de almacenamiento ni de transferencia. Para conexiones lentas, usar lecciones cortas y archivos de hasta 6 MB cuando sea viable; antes de escalar videos grandes, evaluar cuotas y un proveedor/método de streaming privado que pueda mantenerse desde Venezuela. No contratar planes sin autorización.
- Mantener ventas cerradas hasta cargar contenidos reales autorizados, verificar pruebas de acceso/descarga/revocación, revisar cuotas y confirmar precios y datos de pago.
