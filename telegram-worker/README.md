# DMD Comunidad Técnica: Guardián + Orientador

Implementación de bots oficiales para Telegram, alojados en un único Cloudflare Worker (plan Free mientras el uso permanezca dentro de sus límites). Telegram conserva las conversaciones; la aplicación no almacena mensajes, nombres ni perfiles. D1 guarda identificadores del grupo/temas/bienvenida, límites de frecuencia, señales de actividad por hilo y contadores temporales pseudónimos de infracciones graves; no almacena texto, imágenes, nombres ni perfiles. El reporte guarda temporalmente el identificador del mensaje señalado para evitar duplicados. No se usa un modelo de IA externo. Los bots no están operativos solo por tener este código: requieren despliegue, secretos y autorización del propietario.

## Permisos mínimos
- Grupo de Telegram: el propietario activa **Temas / Topics** en el grupo.
- Guardián: admin con administrar temas, borrar mensajes y fijar mensajes. No autorizar agregar administradores, cambiar información, administrar videollamadas o invitar personas. La restricción temporal requiere que el propietario habilite específicamente el permiso de restringir miembros; se omite si no está disponible. Telegram puede marcar ciertos permisos de administración básicos automáticamente.
- Orientador: miembro ordinario, no admin. Mantener la privacidad predeterminada de Telegram para recibir comandos, no mensajes ordinarios. Guardián recibe mensajes de la comunidad y las solicitudes de orientación; Orientador responde de forma breve con información introductoria y enlaces. El modo conversacional no requiere ampliar permisos.
- Todo acceso se limita al grupo seleccionado. Ningún aviso privado automático a miembros. Sin expulsiones automáticas ni seguimiento de perfiles.

## Alta de bots
En Telegram oficial, @BotFather → /newbot. Crear dos bots, con nombres DMD Guardián y DMD Orientador. Sus nombres de usuario deben terminar en bot y dependerán de disponibilidad. Guardar los tokens exclusivamente como secretos del Worker, jamás en este repositorio, en el portal educativo ni en mensajes de difusión. No copiar tokens en una URL.

## Despliegue
1. Crear un Worker en Cloudflare Workers & Pages, plan Free. El servicio de producción se desplegó en https://dmd-telegram.misaelfuenmayor2021.workers.dev/ el 27/12/2026. Para futuras actualizaciones, pegar el módulo `worker.mjs` en el editor del Worker, omitiendo la línea `export {AREAS,...}` (exportación exclusiva de las pruebas locales), o desplegar esa versión de producción vía Wrangler.
2. Crear una base D1 llamada dmd-telegram-state y enlazarla al Worker con el nombre de variable **DB**. Es una base separada de Supabase. El panel inicializa las tablas automáticamente.
3. Dentro de Variables and Secrets del Worker, tipo **Secret**, configurar **GUARDIAN_TOKEN**, **ORIENTADOR_TOKEN** y **ADMIN_SECRET**. El último es una clave aleatoria de 32 caracteres o más, generada y guardada privadamente. No usar una contraseña compartida de la academia.
4. En la URL workers.dev del Worker, abrir `/admin`. El panel requiere la clave privada de instalación en cada sesión. Pulsar Registrar webhooks. Verificar los dos nombres de bots.
5. Agregar los dos bots al grupo y conceder los tres permisos a Guardián. Probar primero `@DMDComunidadTecnica` en el panel (si el nombre de usuario de Telegram existe). Si no, desde el grupo, solo su propietario envía `/dmd_id@DMDGuardianBot`; Guardián devuelve el identificador del grupo. Copiarlo al panel y pulsar Verificar y vincular. Si pide Temas, activarlos antes.
6. Crear los temas en cuatro tandas de cuatro. El panel muestra el resultado; la última debe mostrar 16 registros ready. Si un tema queda pending, verificar manualmente el grupo antes de intentar recuperarlo: no se reintenta automáticamente para evitar duplicados. No borrar temas ni mensajes para corregir.
7. Pulsar Fijar bienvenida: se publica una bienvenida con enlace al catálogo y se fija sin notificación masiva. Verificar en Telegram. Probar /reglas con Guardián y /cursos con Orientador. Probar la navegación al portal y el botón inverso a Telegram.

## Reglas
- No se promete venta abierta, certificación, contenido no preparado o atención gratuita. Enlaces públicos a áreas, no a videos ni accesos de pago.
- Moderación conservadora: spam/fraude, lenguaje vulgar, insultos directos, amenazas y promoción sexual explícita mediante texto y leyendas. Retira únicamente mensajes ofensivos de miembros; no elimina publicaciones de administradores ni enlaces técnicos ordinarios. Tres infracciones graves en un día UTC: suspensión de escritura por 24 h si el permiso existe. Las expulsiones permanentes las decide un administrador humano.
- Orientador responde saludos, preguntas de presencia, contacto, inscripción y definiciones introductorias de las 16 especialidades. Tras cada respuesta técnica, propone una pregunta motivadora y enlaces al área del catálogo y WhatsApp. Límite por tipo e hilo para no saturar; no interrumpe respuestas entre miembros. No almacena texto de conversaciones ni usa IA externa. No reemplaza los cursos ni al profesional.
- Los fallos de procesamiento se registran únicamente por tipo de error y fecha, sin conversaciones ni identidades; supervisión humana y pruebas reales requeridas. El panel verifica permisos y estados, pero los tests locales no pueden comprobar el servicio real hasta desplegar y vincular bots.
- El plan Free tiene cuotas y puede cortar disponibilidad si se agotan; no se ha contratado ningún plan de pago.

## Pruebas locales
`node --test telegram-worker/worker.test.mjs`

Documentación oficial:
- https://core.telegram.org/bots/api
- https://core.telegram.org/bots/features
- https://developers.cloudflare.com/workers/get-started/dashboard/
- https://developers.cloudflare.com/workers/platform/pricing/

## Estado verificado de la instalación (27/12/2026)

- Worker de producción desplegado y configurado con tres secretos cifrados; base D1 enlazada.
- Cloudflare confirma plan Free, $0, hasta 100.000 solicitudes diarias de Workers; D1 ofrece 5 GB totales dentro de su cuota gratuita. No se contrató un plan de pago.
- Telegram confirmó los webhooks y nombres oficiales `@DMDGuardianBot` y `@DMDOrientadorBot`, la vinculación con el grupo y los permisos necesarios.
- 16 temas creados con estado `ready` y bienvenida fijada. Enlace comunitario desde el catálogo y enlaces directos del catálogo por especialidad verificados.
- Piloto: falta comprobar comandos desde un mensaje real de un miembro y revisar la moderación/recomendación contextual. Renovar los dos tokens en BotFather antes de promocionar públicamente, reemplazarlos en Cloudflare y registrar de nuevo los webhooks. No se publicaron tokens ni se almacenan conversaciones en D1.
- Los registros de invocación y las trazas del Worker están desactivados para minimizar datos retenidos. Los mensajes y el historial siguen gestionados por Telegram.

## Orientador conversacional v2
- Respuestas con introducciones de las 16 áreas y conceptos técnicos seleccionados; no ofrece cursos completos ni instrucciones de riesgo. Si no conoce una definición, orienta al catálogo o atención humana. En General responde preguntas y saludos claros; en un tema ofrece el área específica. El Guardián es el receptor de mensajes ordinarios para evitar respuestas dobles aunque ambos bots sean administradores. Conserva las reglas de moderación anteriores.
- WhatsApp: se usa el número comercial ya publicado en el catálogo. Facebook queda preparado, pero no se activa sin confirmar el enlace oficial.
- Las ventas siguen cerradas; no se promete apertura ni precios definitivos. El bot se identifica como asistente automático. No envía mensajes privados espontáneos ni almacena conversaciones.
- Validación local: saludos, presencia, inscripción, arquitectura, conceptos, 16 temas, respuesta al tema correcto y botones de consulta; prueba simulada de Telegram/D1 sin credenciales reales. La comprobación del webhook en el grupo requiere una pregunta real de un miembro después del despliegue.

## Versión orientador-vigilancia-4
- Modo conversación activa: en respuestas entre miembros o tráfico ordinario rápido, Orientador se mantiene en silencio durante un intervalo de actividad aproximado de 90 segundos, renovable. Responde si se le menciona directamente o se responde a un mensaje suyo. Una recomendación contextual no solicitada como máximo cada 24 h global y 48 h por especialidad, únicamente ante interés explícito en aprender; no se emite publicidad aleatoria ni mensajes privados.
- Guardián revisa texto y leyendas de mensajes. Puede retirar groserías, amenazas, insultos, spam y enlaces/promociones explícitas. Después de 3 infracciones graves de un miembro en un día UTC, intenta suspender la publicación 24 horas solo si Telegram confirma el permiso correspondiente. El propietario decide expulsiones definitivas; no se ejecuta banChatMember automáticamente porque puede eliminar todo el historial de un miembro en un supergrupo. Los contadores usan un identificador HMAC temporal; se limpian registros vencidos cuando hay nuevas infracciones/reportes.
- `/reportar@DMDGuardianBot`: responder al mensaje o foto problemática. Guardián señala el contenido una sola vez para revisión humana; una denuncia no elimina ni sanciona por sí sola. Una foto o video sin leyenda actualmente NO se clasifica visualmente. La moderación visual automatizada requiere habilitar y verificar un modelo compatible con el plan gratuito y avisar a la comunidad de ese tratamiento; no se activa en esta versión.
- Primer webhook auténtico recibido tras publicar: el Worker intenta actualizar los webhooks existentes (conservar mensajes pendientes) para que Guardián reciba también mensajes editados y registrar el comando de reportes. Si falla, reintenta tras el intervalo de seguridad. No necesita regenerar tokens ni modificar el grupo.
- Pruebas Node: 12 pruebas pasadas con API Telegram y D1 simuladas. No se envían mensajes reales durante las pruebas. La entrega en el grupo debe verificarse desde una cuenta humana.

## Versión bots-independientes-6
- Corregido el tratamiento de los mensajes raíz del foro y administradores anónimos. Ambos bots reciben sus actualizaciones directamente: Guardián vigila, Orientador conversa, sin respuestas duplicadas; un fallo de Guardián no bloquea el Orientador. Las preguntas a una cuenta humana se respetan y las menciones directas al Orientador tienen prioridad.
- /estado@DMDGuardianBot y /estado@DMDOrientadorBot comprueban la recepción independientemente. El diagnóstico privado de D1 conserva solo la última operación, último éxito y último error por bot, con fecha, sin textos ni identidades.
- Prueba de entrada HTTP con HMAC, API y D1 simuladas; no sustituye una pregunta real desde Telegram. No se contratan servicios. La clasificación automática de imágenes permanece pendiente; existe /reportar para revisión humana.
