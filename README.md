# DMD Academia Técnica

División educativa independiente. No modificar repositorios inmobiliarios.

## Estado
Portal y catálogo de 96 cursos en borrador. Sin ventas activas. No almacenar credenciales ni datos privados en GitHub público.

## Arquitectura
- GitHub Pages: interfaz pública, español inicialmente; inglés y portugués pendientes.
- Supabase: autenticación, catálogo editable, roles, solicitudes de pago, acceso por módulo, auditoría y certificados verificables. RLS obligatoria; aprobación de pagos exclusivamente del servidor por administrador.
- Telegram: comunidad independiente de 16 temas, canal de anuncios y bots Guardián y Orientador. Cloudflare Workers gratuito sujeto a cuotas; secretos únicamente en el servidor.
- Video privado: proveedor pendiente de activación y autorización de costos; enlaces temporales emitidos tras comprobar acceso.
- Precios base USD, módulos de 1 a 5 USD; conversiones indicativas y BCV con fecha y fuente. Pago manual verificado antes de conceder acceso.

## Lanzamiento
Activar GitHub Pages desde Settings > Pages, rama main, raíz. Probar navegación y catálogo. No abrir inscripciones hasta validar autenticación, permisos, pagos, contenidos y recuperación de datos. No contratar servicios de pago sin autorización.


## Portal comercial
- index.html: vitrina pública responsive con búsqueda, filtros, fichas individuales y 3 idiomas (interfaz y títulos iniciales). Enlace por curso: ?curso=1-1.
- config.json: contactos comerciales públicos y enlace público de Telegram; jamás guardar datos bancarios, comprobantes o secretos aquí. Supabase URL y clave PUBLICABLE pueden configurarse para leer el catálogo público con RLS; el JSON local sirve como respaldo sin inscripciones abiertas.
- Los artículos de catálogo son referencias proyectadas, no cursos listos para vender. Los dos contactos de WhatsApp permiten consultas. Google Meet, Zoom, comunidad y bots estarán operativos solo después de configurar sus servicios.
- Imágenes promocionales originales generadas para DMD, de carácter ilustrativo. No representan material de cursos reales.
