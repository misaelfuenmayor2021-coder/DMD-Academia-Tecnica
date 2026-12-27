/* DMD Comunidad Técnica. Cloudflare Worker + D1. No credentials or chat content in source. */
const ACADEMIA = "https://misaelfuenmayor2021-coder.github.io/DMD-Academia-Tecnica/";
const AREAS = [
  ["area-1","Albañilería y construcción","albanileria|replanteo|fundacion|bloques|frisos|mamposteria"],
  ["area-2","Electricidad","electricidad|electrico|circuitos|tableros|instalacion electrica"],
  ["area-3","Plomería","plomeria|tuberias|sanitarias|agua potable|desagues"],
  ["area-4","Carpintería","carpinteria|madera|ebanisteria"],
  ["area-5","Estructuras","estructuras|hormigon|concreto armado|vigas|columnas"],
  ["area-6","Dibujo técnico","dibujo tecnico|autocad|lectura de planos|planos"],
  ["area-7","Presupuestos y administración","presupuesto|computos metricos|costos|cronograma"],
  ["area-8","Herrería y soldadura","herreria|soldadura|soldar|metal"],
  ["area-9","Acabados","acabados|pintura|ceramica|revestimiento"],
  ["area-10","Seguridad industrial y desarrollo profesional","seguridad industrial|riesgos laborales|proteccion personal"],
  ["area-11","Topografía","topografia|estacion total|nivelacion|levantamiento topografico"],
  ["area-12","Climatización y ventilación","climatizacion|ventilacion|aire acondicionado|refrigeracion"],
  ["area-13","IA aplicada a la construcción","inteligencia artificial|ia aplicada|automatizacion"],
  ["area-14","Energía solar y respaldo","energia solar|paneles solares|fotovoltaica|inversor"],
  ["area-15","Seguridad electrónica","seguridad electronica|camaras|cctv|alarmas"],
  ["area-16","Arquitectura","arquitectura|arquitectonico|diseno arquitectonico|urbanismo"]
];
const RULES = "DMD Comunidad Técnica · Normas\n1. Respeto y trato profesional.\n2. Comparte dudas y experiencias técnicas; no se permiten insultos, amenazas, acoso, pornografía, material ofensivo, estafas ni publicidad repetitiva.\n3. No publiques datos personales, claves, comprobantes ni materiales de pago.\n4. No compartas enlaces de acceso privado de los cursos.\n5. La formación y las recomendaciones del grupo no sustituyen la evaluación de un profesional en trabajos de riesgo.\n6. Responde a un mensaje ofensivo con /reportar@DMDGuardianBot para solicitar revisión. Guardián puede retirar mensajes claramente ofensivos y, tras 3 infracciones graves, restringir temporalmente la publicación si dispone de permiso. Las expulsiones permanentes las decide la administración.";
const WELCOME = "¡Bienvenidos a DMD Comunidad Técnica!\nComunidad gratuita para oficios, construcción y tecnología. Consulta las 16 especialidades de nuestra academia, explora los cursos y solicita información. Los programas y sus precios se habilitarán conforme estén preparados.\n\n" + ACADEMIA + "\n\nPregunta al Orientador por una especialidad, usa /cursos para el catálogo y /reglas para las normas y /reportar para avisar de contenido ofensivo.";

const RELEASE="bots-independientes-6";
const PRODUCTION="https://dmd-telegram.misaelfuenmayor2021.workers.dev";
const WHATSAPP="https://wa.me/584142476548?text="+encodeURIComponent("Hola, DMD Academia Técnica. Quiero conocer sus cursos.");
// Facebook: configurar únicamente cuando DMD confirme su página oficial.
const FACEBOOK=null;
const ORIENTADOR="dmdorientadorbot", GUARDIAN="dmdguardianbot";
const INTRO=[
 ["area-1","La construcción reúne técnicas para ejecutar obras de manera organizada, desde el replanteo hasta los acabados.","replanteo, fundaciones, bloques, frisos, pisos y escaleras"],
 ["area-2","La electricidad estudia la energía eléctrica y su uso seguro en circuitos e instalaciones.","fundamentos, instalaciones residenciales, tableros, iluminación y diagnóstico"],
 ["area-3","La plomería se ocupa de las instalaciones de agua potable, desagües y saneamiento en edificaciones.","agua potable, aguas servidas, instalaciones sanitarias, fugas y bombas"],
 ["area-4","La carpintería transforma la madera en muebles, puertas, elementos constructivos y otros productos.","muebles, puertas, cocinas, encofrados y acabados"],
 ["area-5","Las estructuras permiten que una edificación resista las cargas previstas y mantenga su estabilidad.","planos estructurales, concreto, acero, columnas, vigas y losas"],
 ["area-6","El dibujo técnico representa objetos y proyectos con planos, dimensiones y convenciones que permiten entenderlos y ejecutarlos.","lectura de planos, AutoCAD, SketchUp, modelado y documentación"],
 ["area-7","La elaboración de presupuestos estima cantidades, costos y recursos para planificar y administrar una obra.","cómputos métricos, precios unitarios, presupuestos, planificación y materiales"],
 ["area-8","La herrería transforma y ensambla metales; la soldadura une materiales mediante procedimientos especializados.","soldadura básica, corte, puertas, ventanas y estructuras metálicas"],
 ["area-9","Los acabados protegen las superficies y mejoran la apariencia y funcionalidad de los espacios.","pintura, impermeabilización, cerámica, drywall y revestimientos"],
 ["area-10","La seguridad industrial busca prevenir accidentes y controlar los riesgos en el trabajo.","seguridad industrial, primeros auxilios, herramientas, supervisión y emprendimiento"],
 ["area-11","La topografía mide y representa el terreno para conocer sus dimensiones, alturas y características antes de proyectar una obra.","medición de terrenos, niveles, estación total, lectura de planos y replanteo"],
 ["area-12","La climatización y la ventilación ayudan a controlar la temperatura y renovar el aire en los espacios.","instalación, mantenimiento, diagnóstico, ventilación y eficiencia energética"],
 ["area-13","La inteligencia artificial puede apoyar el análisis, las estimaciones y la planificación de proyectos; los resultados requieren verificación humana.","fundamentos de IA, cálculos, presupuestos, planificación y verificación"],
 ["area-14","La energía solar aprovecha la radiación del sol para generar energía y puede combinarse con sistemas de respaldo.","dimensionamiento, paneles, baterías, inversores y mantenimiento"],
 ["area-15","La seguridad electrónica usa sistemas como cámaras, alarmas y control de acceso para apoyar la protección de espacios.","videovigilancia, alarmas, control de acceso, redes y mantenimiento"],
 ["area-16","La arquitectura es la disciplina que diseña y organiza espacios y edificios, combinando funcionalidad, estética, confort y relación con el entorno.","diseño arquitectónico, distribución de espacios, fachadas, levantamiento y presentación de proyectos"]
];
const HOOKS={
 "area-1":"¿Te gustaría aprender cómo se pasa de un plano a una obra real?",
 "area-2":"¿Te interesa entender cómo se organiza una instalación eléctrica de forma segura?",
 "area-3":"¿Te gustaría descubrir cómo se planifica la distribución del agua en una edificación?",
 "area-4":"¿Qué te gustaría crear primero: una puerta, un mueble o una cocina?",
 "area-5":"¿Te interesa comprender cómo un edificio distribuye sus cargas y permanece estable?",
 "area-6":"¿Te gustaría aprender a interpretar un plano o representar tus propios proyectos?",
 "area-7":"¿Quieres descubrir cómo estimar el costo de una obra antes de comenzarla?",
 "area-8":"¿Te interesa aprender sobre los materiales y uniones que dan forma a las estructuras metálicas?",
 "area-9":"¿Te gustaría dominar los acabados que protegen una obra y mejoran su apariencia?",
 "area-10":"¿Te interesa identificar los riesgos antes de que se conviertan en accidentes?",
 "area-11":"¿Te gustaría conocer cómo se mide un terreno antes de construir?",
 "area-12":"¿Te interesa descubrir cómo se diseña el confort térmico de un espacio?",
 "area-13":"¿Te gustaría aprender a usar herramientas de IA para organizar y verificar tus propios proyectos?",
 "area-14":"¿Te interesa entender qué necesita un proyecto para aprovechar la energía solar?",
 "area-15":"¿Te gustaría aprender a planificar sistemas de seguridad según las necesidades de un espacio?",
 "area-16":"¿Te gustaría aprender cómo convertir las necesidades de una familia en una distribución de espacios funcional?"
};
const CONCEPTS=[
 ["area-1","replanteo","El replanteo traslada al terreno la ubicación, ejes y referencias definidos en los planos."],
 ["area-1","fundacion(?:es)?|cimientos?","Las fundaciones transmiten al terreno las cargas de una construcción; su diseño requiere evaluación técnica."],
 ["area-1","bloques?|mamposteria|pegar bloques","La mampostería construye muros con unidades como bloques o ladrillos, unidas según las especificaciones de la obra."],
 ["area-1","frisos?|frisar","El friso recubre un muro para protegerlo y preparar su superficie."],
 ["area-2","circuitos?","Un circuito eléctrico es un conjunto de componentes conectados que permiten el paso de corriente en condiciones determinadas."],
 ["area-2","tableros?(?: electricos?)?","Un tablero distribuye y protege los circuitos eléctricos de una instalación."],
 ["area-2","iluminacion","La iluminación se planifica para lograr una luz adecuada a la actividad y a las características del espacio."],
 ["area-3","fugas?","Una fuga es la pérdida no deseada de agua en una instalación; localizarla permite orientar su reparación."],
 ["area-3","bombas?(?: de agua)?","Las bombas de agua permiten mover el líquido y aportar presión según las necesidades de la instalación."],
 ["area-3","instalaciones sanitarias|aguas servidas|desagues","Las instalaciones sanitarias recogen y conducen aguas residuales de manera higiénica."],
 ["area-4","encofrados?","Un encofrado es el molde temporal que da forma al concreto mientras adquiere resistencia."],
 ["area-4","muebles?|ebanisteria","La fabricación de muebles combina el diseño, la selección de materiales y las técnicas de unión y acabado."],
 ["area-5","concreto armado|hormigon armado","El concreto armado combina concreto y acero para aprovechar las propiedades estructurales de ambos materiales."],
 ["area-5","columnas?","Una columna es un elemento estructural que transmite cargas hacia otros elementos o las fundaciones."],
 ["area-5","vigas?","Una viga es un elemento estructural que recibe cargas y las transmite a sus apoyos."],
 ["area-5","losas?","Una losa es un elemento estructural superficial que forma parte de pisos, cubiertas u otras superficies."],
 ["area-6","autocad","AutoCAD es una herramienta de dibujo asistido por computadora utilizada para preparar y editar planos técnicos."],
 ["area-6","sketchup","SketchUp es una herramienta de modelado tridimensional para representar espacios y objetos."],
 ["area-6","lectura de planos","La lectura de planos consiste en interpretar medidas, símbolos, escalas y otras indicaciones de un proyecto."],
 ["area-7","computos metricos|metrado","Los cómputos métricos cuantifican las partidas y materiales de una obra a partir de sus planos y especificaciones."],
 ["area-7","precios unitarios","El análisis de precios unitarios estima el costo de ejecutar una unidad de una partida de obra."],
 ["area-7","presupuestos?","Un presupuesto reúne las cantidades y costos estimados para desarrollar un proyecto."],
 ["area-8","soldadura|soldar","La soldadura es un conjunto de procesos que unen materiales; exige formación y medidas de seguridad."],
 ["area-9","impermeabilizacion","La impermeabilización protege las superficies frente a la penetración de agua y humedad."],
 ["area-9","drywall","El drywall es un sistema de construcción liviana con placas y una estructura de soporte."],
 ["area-10","primeros auxilios","Los primeros auxilios son las medidas iniciales de asistencia hasta que se obtenga atención adecuada."],
 ["area-11","estacion total","La estación total es un instrumento topográfico que mide ángulos y distancias para obtener posiciones."],
 ["area-11","nivelacion|niveles","La nivelación topográfica determina diferencias de altura entre puntos del terreno."],
 ["area-12","aire acondicionado|refrigeracion","Los sistemas de refrigeración y aire acondicionado transfieren calor para mantener condiciones térmicas determinadas."],
 ["area-13","inteligencia artificial|\\bia\\b","La inteligencia artificial utiliza sistemas informáticos para apoyar tareas como analizar datos, producir estimaciones y organizar información."],
 ["area-14","paneles solares|fotovoltaica","Los paneles fotovoltaicos convierten la luz solar en electricidad."],
 ["area-14","inversores?","Un inversor convierte corriente continua en corriente alterna de acuerdo con las características de un sistema eléctrico."],
 ["area-15","cctv|videovigilancia|camaras de seguridad","La videovigilancia utiliza cámaras y sistemas de registro o monitoreo para apoyar la seguridad de un espacio."],
 ["area-15","control de acceso","El control de acceso administra quién puede entrar a espacios o sistemas autorizados."],
 ["area-6","bim","BIM es una metodología de trabajo que integra información y modelos digitales de una edificación para apoyar el desarrollo y coordinación de proyectos."],
 ["area-16","distribucion de espacios","La distribución de espacios organiza las áreas de un edificio de acuerdo con usos, accesibilidad, circulación y necesidades de sus usuarios."],
 ["area-16","fachadas?","La fachada es la cara exterior de un edificio y expresa parte de su diseño, materiales y relación con el entorno."],
 ["area-16","diseno arquitectonico","El diseño arquitectónico define la organización, forma y función de una edificación mediante ideas, planos y representaciones."]
];
const introFor=id=>INTRO.find(a=>a[0]===id);
const conceptFor=s=>CONCEPTS.find(c=>new RegExp("(?:^|[^a-z0-9])(?:"+c[1]+")(?:$|[^a-z0-9])","i").test(s))||null;
function responseFor(text,topic=null,direct=false){
 const s=norm(text).replace(/@dmdorientadorbot\b/g,"").replace(/^(?:dmd\s+)?orientador\s*[:,]?\s*/,"").trim(), plain=s.replace(/[¿?¡!.,;:]+/g,"").trim();
 const result=(kind,text,area=null,promo=true)=>({kind,text,area,promo});
 if(!s&&direct)return result("welcome","¡Hola! Soy DMD Orientador, el asistente automático de la academia. ¿Qué oficio o tema técnico te interesa?");
 if(/\b(hay alguien|alguien (?:aqui|en linea|conectado)|esta alguien|alguien responde|me escuchan|me leen|hay gente|estas ahi|quien esta|estan ahi)\b/.test(s))return result("presence","¡Aquí estoy! 👋 Soy DMD Orientador, el asistente automático de la comunidad. Aunque no haya un administrador conectado, puedo orientarte sobre nuestros cursos. ¿Qué oficio o tema te interesa? Para conversar con una persona, también puedes contactarnos por WhatsApp.");
 if(/^(?:hola(?: a todos| comunidad| a todas| buenas)?|buenas(?: tardes| noches)?|buenos dias|saludos(?: a todos)?|holaa+|hey|que tal|como estan|como estas|buen dia)(?:\s+(?:dmd|orientador))?$/.test(plain))return result("greeting","¡Hola, bienvenido a DMD! 👷 Soy tu orientador automático. Tenemos 96 cursos proyectados en 16 áreas técnicas. ¿Te gustaría aprender arquitectura, electricidad, plomería u otra especialidad?");
 if(direct&&/^(?:muchas )?gracias(?:\s+(?:dmd|orientador|amigo))?$/.test(plain))return result("thanks","¡Con gusto! Cuenta conmigo para orientarte sobre la academia. 🙌",null,false);
 if(/\b(whatsapp|facebook|contacto|contactar|contactarme|atencion personalizada|hablar con alguien|hablar con una persona)\b/.test(s)&&(/[¿?]|\b(como|donde|cual|quiero|numero|telefono|link|pasame|necesito)\b/.test(s)||direct))return result("contact","Puedes escribir al equipo DMD por WhatsApp para solicitar información o coordinar atención personalizada. "+(FACEBOOK?"También tienes nuestra página oficial de Facebook.":"El catálogo es nuestro punto oficial de información; el enlace de Facebook se incorporará cuando DMD lo confirme."));
 if(/\b(precio[s]?|cuanto cuesta[n]?|cuanto vale[n]?|cuanto sale[n]?|cuanto cobran|pago[s]?|inscrib(?:ir|irme|irse|o|e|en|as|a)|inscripcion(?:es)?|comprar|matricula|certificado[s]?|diploma[s]?)\b/.test(s)&&(/[¿?]|\b(como|donde|cual|quiero|necesito|cuanto|tienen|dan)\b/.test(s)||direct))return result("commercial","La academia organiza los cursos por módulos, con precios en dólares según su complejidad. Consulta el catálogo y confirma disponibilidad, tarifas, inscripción o certificados con DMD por WhatsApp antes de pagar.");
 if(/\b(que cursos|cuales cursos|cursos tienen|cursos hay|catalogo|que ofrecen|que ensenan|que puedo aprender|donde (?:puedo )?(?:seguir )?aprend(?:er|iendo)|como (?:puedo )?seguir aprendiendo)\b/.test(s)&&!recognizeArea(s)&&!topic)return result("catalog","¡Tenemos una propuesta de 96 cursos en 16 especialidades! Construcción, electricidad, plomería, carpintería, arquitectura, topografía, energía solar, IA y más. Los programas se irán habilitando progresivamente. ¿Qué área te gustaría explorar?");
 const question=/[¿?]|^(?:que|cual(?:es)?|como|por que|para que|donde|quien|cuanto)\b|\b(me interesa|quiero (?:saber|aprender|estudiar)|explicame|busco|necesito (?:aprender|informacion)|me gustaria|quisiera aprender)\b/.test(s);
 const c=conceptFor(s), area=recognizeArea(s)||null, short=s.split(/\s+/).length<=3;
 const a=c?introFor(c[0]):introFor(area?.[0]||topic?.[0]);
 const topicQuestion=topic&&/\b(que cursos|cuales cursos|cursos tienen|cursos hay|que ofrecen|que ensenan|que puedo aprender|aprender|aprendiendo|como empiezo|como empezar|como comienzo|por donde empiezo|inscripcion)\b/.test(s);
 if(a&&((area||c)&&(question||learningIntent(s)||direct||short)||topicQuestion||direct&&topic)){
  // Solo una introducción orientativa, nunca un procedimiento técnico o un curso completo.
  return result("technical",(c?c[2]:a[1])+"\n\nEn DMD proyectamos formación en "+a[2]+". Si quieres profundizar, revisa el área en la academia o escríbenos por WhatsApp. "+HOOKS[a[0]],a[0]);
 }
 if(direct||(/\b(ayuda|orientacion|informacion)\b/.test(s)&&question)||/^¿?\s*(que es|que significa)\b/.test(s))return result("fallback","¡Con gusto intento orientarte! Soy un asistente automático con información introductoria de DMD, no un instructor en vivo. Dime la especialidad que te interesa o consulta el catálogo. Para una duda técnica concreta, un profesional de DMD puede orientarte por WhatsApp.",topic?.[0]||null);
 return null;
}

// Solamente se guardan señales de ritmo por hilo, no identidades ni texto.
// Una respuesta entre personas marca el hilo activo; dos mensajes ordinarios en
// menos de 15 s también. Las preguntas explícitas al Orientador no elevan el ritmo.
const chatThread=m=>m.is_topic_message&&Number(m.message_thread_id)>1?String(m.message_thread_id):"0";
async function busy(env,m){const row=await env.DB.prepare("SELECT until_ms FROM cooldowns WHERE scope=?").bind("busy:"+chatThread(m)).first();return Number(row?.until_ms||0)>Date.now()}
async function markBusy(env,m){const until=Date.now()+90000;await env.DB.prepare("INSERT INTO cooldowns(scope,until_ms) VALUES(?,?) ON CONFLICT(scope) DO UPDATE SET until_ms=max(cooldowns.until_ms,excluded.until_ms)").bind("busy:"+chatThread(m),until).run()}
async function noteHumanTraffic(env,m,explicitHumanReply=false){
 if(explicitHumanReply){await markBusy(env,m);return}
 if(!await acquire(env,"pace:"+chatThread(m),15000))await markBusy(env,m);
 else if(await busy(env,m))await markBusy(env,m);
}
async function occasionalPromo(env,m,text,topic){
 if(!learningIntent(text))return;
 const a=recognizeArea(text)||topic;if(!a)return;
 // Como máximo un anuncio contextual por día en toda la comunidad y uno
 // por especialidad cada 48 horas. No se interrumpe una respuesta a otro miembro.
 if(!await acquire(env,"quiet-promo-global",86400000))return;
 if(!await acquire(env,"quiet-promo:"+a[0],172800000))return;
 await send(env,"orientador",m,"Si quieren profundizar en "+a[1]+", en DMD tenemos una ruta de formación proyectada para esta especialidad. Pueden consultar opciones y próximas aperturas en el catálogo.",areaUrl(a[0]),true);
}

async function orientReply(env,m,result,direct=false){
 const thread=m.is_topic_message&&m.message_thread_id>1?m.message_thread_id:0;
 // Límites por tipo e hilo, sin guardar el mensaje, nombre o perfil del usuario. Permitimos
 // una pregunta inmediatamente después de un saludo sin el límite publicitario anterior.
 if(!await acquire(env,"orient:"+thread+":"+(direct?"direct:":"")+result.kind,result.kind==="welcome"?20000:direct?3000:5000))return;
 return send(env,"orientador",m,result.text,result.promo?areaUrl(result.area):null,true);
}

const BOT = {guardian:"GUARDIAN_TOKEN",orientador:"ORIENTADOR_TOKEN"};
const norm = x => String(x||"").normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase();
const areaUrl = id => ACADEMIA + (id ? "?area="+encodeURIComponent(id)+"#catalogo" : "#catalogo");
const json = (data, status=200) => new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const cmd = message => /^\/([a-z_]+)(?:@([a-zA-Z0-9_]+))?(?:\s|$)/i.exec(message||"");
const replyOptions = m => m.is_topic_message && Number(m.message_thread_id)>1 ? {message_thread_id:m.message_thread_id} : {};
const normalizeChat = v => /^-100\d{5,18}$/.test(String(v||"")) ? String(v) : null;
class TelegramError extends Error { constructor(method, code, detail){super(method+" rechazado ("+String(code)+"): "+String(detail||"error").slice(0,150));this.name="TelegramError";this.method=method;this.code=Number(code)||0;} }
async function api(env,bot,method,args={}){
  const token=env[BOT[bot]];
  if(!token)throw new Error("Falta el secreto "+BOT[bot]);
  let r;
  try { r=await fetch("https://api.telegram.org/bot"+token+"/"+method,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(args)}); }
  catch { throw new Error("Telegram no respondió; verifica el resultado antes de repetir."); }
  let result;try { result=await r.json(); } catch { throw new Error("Respuesta de Telegram no comprobada."); }
  if(!r.ok||!result.ok)throw new TelegramError(method,result.error_code||r.status,result.description);
  return result.result;
}
function constantEqual(a,b){if(typeof a!=="string"||typeof b!=="string")return false;let d=a.length^b.length;for(let i=0;i<Math.max(a.length,b.length);i++)d|=(a.charCodeAt(i)||0)^(b.charCodeAt(i)||0);return d===0;}
async function webhookSecret(env,bot){
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(env.ADMIN_SECRET),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const v=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode("DMD:webhook:"+bot));
  return Array.from(new Uint8Array(v),b=>b.toString(16).padStart(2,"0")).join("");
}
function ready(env){return !!(env.DB&&env.GUARDIAN_TOKEN&&env.ORIENTADOR_TOKEN&&typeof env.ADMIN_SECRET==="string"&&env.ADMIN_SECRET.length>=32)}
async function initialize(env){
  await env.DB.batch([
    env.DB.prepare("CREATE TABLE IF NOT EXISTS settings (k TEXT PRIMARY KEY, v TEXT NOT NULL)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS topics (area_id TEXT PRIMARY KEY, name TEXT NOT NULL, state TEXT NOT NULL CHECK(state IN ('pending','ready','failed')), thread_id INTEGER UNIQUE, error TEXT)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS cooldowns (scope TEXT PRIMARY KEY, until_ms INTEGER NOT NULL)")
  ]);
}
async function get(env,k){const row=await env.DB.prepare("SELECT v FROM settings WHERE k=?").bind(k).first();return row?.v||null;}
async function put(env,k,v){await env.DB.prepare("INSERT INTO settings(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(k,String(v)).run();}
async function state(env){return {chat_id:await get(env,"chat_id"),welcome:await get(env,"welcome"),topics:(await env.DB.prepare("SELECT area_id,name,state,thread_id,error FROM topics ORDER BY rowid").all()).results||[]};}
async function acquire(env,scope,period){const now=Date.now();return !!await env.DB.prepare("INSERT INTO cooldowns(scope,until_ms) VALUES(?,?) ON CONFLICT(scope) DO UPDATE SET until_ms=excluded.until_ms WHERE cooldowns.until_ms<=? RETURNING scope").bind(scope,now+period,now).first();}
async function send(env,bot,m,text,link=null,orientation=false){const buttons=link?[[{text:"Explorar cursos DMD",url:link}]]:[];if(orientation&&link){buttons.push([{text:"WhatsApp DMD",url:WHATSAPP}]);if(FACEBOOK)buttons.push([{text:"Facebook DMD",url:FACEBOOK}])}const p={chat_id:m.chat.id,text,...replyOptions(m),...(orientation&&m.message_id>0?{reply_parameters:{message_id:m.message_id,allow_sending_without_reply:true}}:{}),link_preview_options:{is_disabled:true},...(buttons.length?{reply_markup:{inline_keyboard:buttons}}:{})};return api(env,bot,"sendMessage",p);}
function recognizeArea(text) {const s=norm(text);return AREAS.find(a=>new RegExp("(?:^|[^a-z0-9])(?:"+a[2]+")(?:$|[^a-z0-9])","i").test(s))||null;}
function learningIntent(text){return /\b(curso[s]?|capacitacion|formacion|aprender|estudiar|tutorial|clases?)\b/.test(norm(text)) && /[¿?]|\b(quiero|busco|necesito|recomienda|como|donde|alguien|interesa)\b/.test(norm(text));}
function looksLikeSpam(text){
  const s=norm(text), urls=(String(text||"").match(/https?:\/\/[^\s<>]+/gi)||[]).map(x=>x.toLowerCase());
  const repeated=urls.some(u=>urls.filter(v=>v===u).length>=3);
  const scam=/\b(ganancias garantizadas|dinero facil|duplica tu dinero|rentabilidad garantizada|inversion sin riesgo)\b/.test(s);
  return urls.length>0&&((scam&&/\b(invierte|deposito|paga|contacta|escribeme|transferencia|binance|bitcoin)\b/.test(s))||(repeated&&/\b(compra|gana|oferta|promocion|invierte)\b/.test(s)));
}

// Guardia conservadora: texto y leyendas; no presupone que una foto sin texto sea ofensiva.
function offensiveText(value){
 const s=norm(value);
 if(!s)return null;
 // No castigar citas/preguntas informativas sobre el significado de una expresión.
 if(/^(?:¿?que significa|¿?como se dice|por favor no (?:digan|usen)|no se permite decir|ejemplo de expresion)\b/.test(s))return null;
 if(/\b(te voy a matar|voy a matarte|te voy a golpear|te voy a reventar|te voy a partir la cara|vete a la mierda|hijo de puta|hija de puta|maldito idiota|maldita idiota|eres (?:un|una) (?:idiota|imbecil|estupido|estupida|cabron|cabrona|pendejo|pendeja)|callate (?:idiota|imbecil|estupido|estupida))\b/.test(s))return {level:"grave",reason:"insulto directo o amenaza"};
 if(/https?:\/\/(?:www\.)?(?:pornhub\.com|xvideos\.com|xnxx\.com)(?:[\/?:#]|$)/.test(s)||/\b(?:vendo|envio|mand[ao]|comparte)\s+(?:fotos? (?:porno|desnudas?)|nudes|pornografia|videos? porno)\b/.test(s))return {level:"grave",reason:"material sexual explícito o promoción no permitida"};
 if(/\b(mierda|carajo|coño|cono|puta|puto|imbecil|idiota|estupido|estupida|pendejo|pendeja|cabron|cabrona)\b/.test(s)){
  // "cono" es un término válido en construcción; no sancionar diámetros o figuras ni palabras técnicas.
  if(!/\b(mierda|carajo|coño|puta|puto|imbecil|idiota|estupido|estupida|pendejo|pendeja|cabron|cabrona)\b/.test(String(value).toLowerCase())&&!/\b(mierda|carajo|puta|puto|imbecil|idiota|estupido|estupida|pendejo|pendeja|cabron|cabrona)\b/.test(s))return null;
  return {level:"leve",reason:"lenguaje vulgar u ofensivo"};
 }
 return null;
}
async function strikeKey(env,chatId,userId){
 // Identificador temporal pseudónimo: no guardamos nombres, ID de Telegram ni mensajes.
 const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(env.ADMIN_SECRET),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const day=new Date().toISOString().slice(0,10);
 const v=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode("DMD:strike:"+day+":"+chatId+":"+userId));
 return Array.from(new Uint8Array(v),b=>b.toString(16).padStart(2,"0")).join("").slice(0,32);
}
async function handleViolation(env,m,violation){
 const member=await api(env,"guardian","getChatMember",{chat_id:m.chat.id,user_id:m.from.id});
 if(["creator","administrator"].includes(member.status))return false;
 // Solo retirar el mensaje ofensivo concreto; nunca borrar el historial de un usuario.
 await api(env,"guardian","deleteMessage",{chat_id:m.chat.id,message_id:m.message_id});
 let detail="Se ha retirado un mensaje por "+violation.reason+". Mantengamos un entorno respetuoso y profesional. /reglas";
 if(violation.level==="grave"){
  // Tres infracciones graves diferenciadas durante el día UTC. Los conteos vencen,
  // no se almacenan textos ni contenido multimedia. Dedupe del mensaje borrado.
  const sid=await strikeKey(env,m.chat.id,m.from.id);
  await env.DB.prepare("DELETE FROM cooldowns WHERE scope LIKE 'strike:%' AND until_ms<=?").bind(Date.now()).run();
  let count=0;
  for(let i=1;i<=3;i++){if(await acquire(env,"strike:"+sid+":"+i,86400000)){count=i;break}}
  if(count===3){
    try{
      const me=await api(env,"guardian","getMe");
      const perms=await api(env,"guardian","getChatMember",{chat_id:m.chat.id,user_id:me.id});
      if(perms.can_restrict_members){
        await api(env,"guardian","restrictChatMember",{chat_id:m.chat.id,user_id:m.from.id,permissions:{can_send_messages:false,can_send_audios:false,can_send_documents:false,can_send_photos:false,can_send_videos:false,can_send_video_notes:false,can_send_voice_notes:false,can_send_polls:false,can_send_other_messages:false,can_add_web_page_previews:false,can_change_info:false,can_invite_users:false,can_pin_messages:false,can_manage_topics:false},use_independent_chat_permissions:true,until_date:Math.floor(Date.now()/1000)+86400});
        detail+=" Por reincidencia grave, se ha suspendido la publicación durante 24 horas. La administración revisará si corresponde una expulsión.";
      }else detail+=" Se detectó reincidencia grave. La administración debe revisar y decidir una sanción; el bot no tiene permiso de restringir miembros.";
    }catch{detail+=" Se detectó reincidencia grave. La administración debe comprobar si procede una sanción.";}
  }
 }
 if(await acquire(env,"modnotice",30000))await send(env,"guardian",m,detail);
 return true;
}
async function flagReport(env,m){
 const target=m.reply_to_message;
 if(!target||target.from?.is_bot||target.message_id===m.message_id){
  if(await acquire(env,"report-help:"+chatThread(m),20000))await send(env,"guardian",m,"Para reportar un contenido ofensivo, responde al mensaje o imagen con /reportar@DMDGuardianBot. La administración lo revisará.");
  return;
 }
 // El reporte no elimina ni sanciona por sí solo: impide denuncias abusivas.
 await env.DB.prepare("DELETE FROM cooldowns WHERE scope LIKE 'report:%' AND until_ms<=?").bind(Date.now()).run();
 if(!await acquire(env,"report:"+chatThread(m)+":"+target.message_id,86400000))return;
 // Responder al contenido señalado, sin publicarlo nuevamente ni guardar imágenes.
 await api(env,"guardian","sendMessage",{chat_id:m.chat.id,...replyOptions(m),text:"⚠️ Aviso de moderación: un miembro ha señalado este contenido. Administración DMD, por favor revisen el mensaje. La denuncia no implica una sanción automática.",reply_parameters:{message_id:target.message_id,allow_sending_without_reply:false},link_preview_options:{is_disabled:true}});
}

async function owner(env,m){
  if(!m.from||m.from.is_bot||m.sender_chat)return false;
  const c=await api(env,"guardian","getChatMember",{chat_id:m.chat.id,user_id:m.from.id});
  return c.status==="creator";
}
async function topicArea(env,m){
  if(!m.is_topic_message||Number(m.message_thread_id)<=1)return null;
  const row=await env.DB.prepare("SELECT area_id FROM topics WHERE thread_id=? AND state='ready'").bind(m.message_thread_id).first();
  return AREAS.find(a=>a[0]===row?.area_id)||null;
}
// Telegram may attach the forum's service/root message to an ordinary post.
function humanReplyTo(m){
  const r=m.reply_to_message;
  if(!r)return null;
  if(r.forum_topic_created||(m.is_topic_message&&Number(m.message_thread_id)>1&&Number(r.message_id)===Number(m.message_thread_id)))return null;
  return r.from||null;
}
async function onMessage(env,bot,m,edited=false){
  if(!m?.chat)return "ignorado";
  const anonymous=m.chat.type==="supergroup"&&m.sender_chat?.id===m.chat.id;
  if(!anonymous&&(!m.from||m.from.is_bot||m.sender_chat))return "ignorado";
  const text=m.text||m.caption||"", parsed=cmd(text), command=parsed?.[1]?.toLowerCase(), target=parsed?.[2]?.toLowerCase();
  if(!anonymous&&bot==="guardian"&&command==="dmd_id"&&(!target||target===GUARDIAN)&&["group","supergroup"].includes(m.chat.type)){
    if(await owner(env,m))await send(env,bot,m,"Identificador del grupo: "+m.chat.id+"\nSolo copia este número en el panel de instalación DMD. No es un token.");
    return "comando";
  }
  const bound=await get(env,"chat_id");
  if(!bound||String(m.chat.id)!==bound)return "fuera_grupo";
  if(!edited&&bot==="orientador"&&Array.isArray(m.new_chat_members)&&m.new_chat_members.some(u=>!u.is_bot)){
    if(await busy(env,m))return "dialogo";
    return await orientReply(env,m,{kind:"welcome",text:"¡Bienvenido a DMD Comunidad Técnica! 👷 Soy DMD Orientador, el asistente automático. Aquí puedes compartir conocimientos, hacer preguntas y explorar 16 especialidades con 96 cursos proyectados. Cuéntame qué te gustaría aprender; si necesitas atención humana, escribe a DMD por WhatsApp.",area:null,promo:true})?"bienvenida":"limite";
  }
  if(!text)return "sin_texto";
  if(command&&!edited){
    if(command==="estado"&&(!target||target===(bot==="guardian"?GUARDIAN:ORIENTADOR))){
      if(!await acquire(env,"estado:"+bot+":"+chatThread(m),3000))return "limite";
      await send(env,bot,m,bot==="guardian"?"🛡️ DMD Guardián en línea. Recibí tu mensaje. Consulta /reglas@DMDGuardianBot o responde al contenido ofensivo con /reportar@DMDGuardianBot.":"👋 DMD Orientador en línea. Recibí tu mensaje. Pregúntame por cualquiera de las 16 áreas técnicas.",bot==="orientador"?areaUrl(null):null,bot==="orientador");
      return "estado_enviado";
    }
    if(bot==="guardian"&&command==="reglas"&&(!target||target===GUARDIAN)){await send(env,bot,m,RULES);return "reglas";}
    if(bot==="guardian"&&command==="reportar"&&(!target||target===GUARDIAN)){await flagReport(env,m);return "reporte";}
    if(bot==="orientador"&&["cursos","curso","ayuda","start"].includes(command)&&(!target||target===ORIENTADOR)){
      if(!await acquire(env,"cmd:"+String(m.message_thread_id||0),8000))return "limite";
      const area=recognizeArea(text)||await topicArea(env,m);
      const a=introFor(area?.[0]);
      await send(env,bot,m,a?a[1]+"\n\nExplora la formación en "+a[2]+". Consulta contenidos y apertura en DMD.":"¡Hola! Soy DMD Orientador. Explora las 16 áreas y los 96 cursos proyectados. Puedes preguntarme «¿Qué es la arquitectura?» o «¿Qué cursos tienen?».",areaUrl(area?.[0]),true);
      return "comando_enviado";
    }
    return "comando_otro";
  }
  // Cada bot recibe mensajes directamente de Telegram; el Guardián nunca debe
  // ser el intermediario necesario para una respuesta del Orientador.
  const violation=looksLikeSpam(text)?{level:"grave",reason:"publicidad repetitiva o promoción financiera sospechosa"}:offensiveText(text);
  if(bot==="guardian"){
    if(violation&&!anonymous&&await handleViolation(env,m,violation))return "moderado";
    return violation?"contenido_no_orientado":"vigilado";
  }
  if(violation)return "contenido_no_orientado";
  if(edited)return "editado";
  const replyTo=humanReplyTo(m),direct=/@dmdorientadorbot\b|^\s*(?:dmd\s+)?orientador(?:\s|[:,])/i.test(text)||replyTo?.username?.toLowerCase()===ORIENTADOR;
  // A genuine reply to another member is dialogue, not a forum-root reply.
  if(!direct&&((replyTo&&replyTo.id!==m.from?.id)||/^\s*@[a-z0-9_]+\b/i.test(text))){await noteHumanTraffic(env,m,true);return "dialogo";}
  let topic=await topicArea(env,m);
  if(!topic&&direct&&replyTo?.username?.toLowerCase()===ORIENTADOR){
    for(const row of m.reply_to_message?.reply_markup?.inline_keyboard||[])for(const button of row){
      try{const u=new URL(button.url);if(u.origin===new URL(ACADEMIA).origin&&u.pathname===new URL(ACADEMIA).pathname)topic=AREAS.find(a=>a[0]===u.searchParams.get("area"))||topic}catch{}
    }
  }
  const response=responseFor(text,topic,direct);
  if(direct)return response&&await orientReply(env,m,response,true)?"orientado":"limite";
  if(!response){await noteHumanTraffic(env,m);return "sin_pregunta";}
  if(await busy(env,m)){await occasionalPromo(env,m,text,topic);return "dialogo";}
  return await orientReply(env,m,response)?"orientado":"limite";
}
function errorLabel(e){return e instanceof TelegramError?"telegram:"+e.method+":"+e.code:"internal";}
async function processUpdate(env,bot,update){
  const m=update.message||update.edited_message;
  let outcome;
  try{outcome=await onMessage(env,bot,m,!!update.edited_message)}catch(e){outcome=errorLabel(e)}
  // Save only operational status, never message contents, IDs or identities.
  if(outcome!=="fuera_grupo"&&outcome!=="ignorado"){
    const status=JSON.stringify({at:new Date().toISOString(),outcome});
    await put(env,"diag:last_"+bot,status);
    if(["orientado","bienvenida","estado_enviado","reglas","reporte","comando_enviado","moderado"].includes(outcome))await put(env,"diag:success_"+bot,status);
    if(outcome==="internal"||outcome.startsWith("telegram:"))await put(env,"diag:error_"+bot,status);
  }
}
async function diagnosticProbe(env){
  // One explicit D1 administrator request, atomically claimed; no public send endpoint.
  const claim=await env.DB.prepare("UPDATE settings SET v='running' WHERE k='diagnostic_probe' AND v='pending' RETURNING k").first();
  if(!claim)return;
  try{
    const id=await get(env,"chat_id");if(!id)throw new Error("no group");
    try{await refreshRegistration(env)}catch(e){await put(env,"diag:registration",errorLabel(e))}
    for(const bot of Object.keys(BOT)){
      const diagnosis={at:new Date().toISOString()};
      try{
        const me=await api(env,bot,"getMe");
        diagnosis.identity=me.username?.toLowerCase()===(bot==="guardian"?GUARDIAN:ORIENTADOR);
        if(!diagnosis.identity)throw new Error("unexpected bot");
        const hook=await api(env,bot,"getWebhookInfo");
        diagnosis.webhook=hook.url===PRODUCTION+"/webhook/"+bot;
        diagnosis.pending=Number(hook.pending_update_count)||0;
        const member=await api(env,bot,"getChatMember",{chat_id:id,user_id:me.id});
        diagnosis.member=member.status;
        diagnosis.delete=!!member.can_delete_messages;
        diagnosis.restrict=!!member.can_restrict_members;
        diagnosis.receive_all=member.status==="administrator"||!!me.can_read_all_group_messages;
        if(bot==="guardian"){
          await send(env,bot,{chat:{id}},"🛡️ Prueba técnica DMD · Guardián conectado. Usa /estado@DMDGuardianBot para comprobar la recepción.");
        }else{
          const r=responseFor("¿Qué es la arquitectura?");
          await send(env,bot,{chat:{id}},"👋 Prueba técnica DMD · Orientador conectado.\n\n"+r.text,areaUrl(r.area),true);
        }
        diagnosis.sent=true;
      }catch(e){diagnosis.error=errorLabel(e)}
      await put(env,"diag:"+bot,JSON.stringify(diagnosis));
    }
  }catch(e){await put(env,"diag:probe",errorLabel(e))}
  finally{await put(env,"diagnostic_probe","done")}
}

async function register(env,origin){
  const result={};
  for(const bot of Object.keys(BOT)){
    const me=await api(env,bot,"getMe");
    await api(env,bot,"setWebhook",{url:origin+"/webhook/"+bot,secret_token:await webhookSecret(env,bot),allowed_updates:bot==="guardian"?["message","edited_message"]:["message"],drop_pending_updates:false,max_connections:2});
    await api(env,bot,"setMyCommands",{commands:bot==="guardian"?[{command:"estado",description:"Comprobar conexión del Guardián"},{command:"reglas",description:"Normas de la comunidad"},{command:"reportar",description:"Responder a un mensaje ofensivo para solicitar revisión"},{command:"dmd_id",description:"Identificador del grupo (propietario)"}]:[{command:"estado",description:"Comprobar conexión del Orientador"},{command:"cursos",description:"Explorar el catálogo DMD"},{command:"curso",description:"Buscar formación del tema"},{command:"ayuda",description:"Orientación académica"}]});
    result[bot]="@"+me.username;
  }
  return result;
}
async function refreshRegistration(env){
 if(await get(env,"webhook_release")===RELEASE)return;
 if(!await acquire(env,"webhook-refresh:"+RELEASE,3600000))return;
 await register(env,"https://dmd-telegram.misaelfuenmayor2021.workers.dev");
 await put(env,"webhook_release",RELEASE);
}

async function bind(env,chatId){
  const requested=normalizeChat(chatId)||(/^@DMDComunidadTecnica$/i.test(String(chatId||""))?"@DMDComunidadTecnica":null);
  if(!requested)throw new Error("Usa @DMDComunidadTecnica o el identificador -100… facilitado por Guardián.");
  const chat=await api(env,"guardian","getChat",{chat_id:requested});
  const id=normalizeChat(chat.id);if(!id)throw new Error("No se pudo verificar el supergrupo.");
  const existing=await get(env,"chat_id");if(existing&&existing!==id)throw new Error("Ya hay un grupo vinculado. No se cambia automáticamente.");
  if(chat.type!=="supergroup"||!chat.is_forum)throw new Error("Activa Temas/Topics en la configuración del grupo primero.");
  const g=await api(env,"guardian","getMe"),o=await api(env,"orientador","getMe");
  const gm=await api(env,"guardian","getChatMember",{chat_id:id,user_id:g.id});
  if(gm.status!=="administrator"||!gm.can_manage_topics||!gm.can_delete_messages||!gm.can_pin_messages)throw new Error("Guardián necesita gestionar temas, eliminar mensajes y fijar mensajes.");
  const om=await api(env,"guardian","getChatMember",{chat_id:id,user_id:o.id});
  if(!["member","administrator","restricted"].includes(om.status)||om.status==="restricted"&&!om.is_member)throw new Error("Agrega Orientador al grupo como miembro.");
  await put(env,"chat_id",id);return {chat_id:id,title:chat.title,guardian:"@"+g.username,orientador:"@"+o.username};
}
async function topics(env){
  const id=await get(env,"chat_id");if(!id)throw new Error("Vincula primero un grupo verificado.");
  let created=0;
  for(const a of AREAS){
    if(created>=4)break;
    const old=await env.DB.prepare("SELECT state FROM topics WHERE area_id=?").bind(a[0]).first();
    if(old?.state==="ready"||old?.state==="pending")continue;
    const claim=await env.DB.prepare("INSERT INTO topics(area_id,name,state) VALUES(?,?,'pending') ON CONFLICT(area_id) DO UPDATE SET state='pending',error=NULL WHERE topics.state='failed' RETURNING area_id").bind(a[0],a[1]).first();
    if(!claim)continue;
    let topic;
    try{topic=await api(env,"guardian","createForumTopic",{chat_id:id,name:a[1]});}
    catch(e){
      // Ambiguous failures remain pending: do not recreate until a human verifies Telegram.
      if(e instanceof TelegramError)await env.DB.prepare("UPDATE topics SET state='failed',error=? WHERE area_id=?").bind(e.message,a[0]).run();
      else await env.DB.prepare("UPDATE topics SET error=? WHERE area_id=?").bind("Comprobar Telegram antes de repetir.",a[0]).run();
      break;
    }
    await env.DB.prepare("UPDATE topics SET state='ready',thread_id=?,error=NULL WHERE area_id=?").bind(topic.message_thread_id,a[0]).run();
    created++;
  }
  return {created,...await state(env)};
}
async function welcome(env){
  const id=await get(env,"chat_id");if(!id)throw new Error("Vincula primero el grupo.");
  const prior=await get(env,"welcome");
  if(prior==="pending")throw new Error("Hay un envío por comprobar. Revisa el grupo antes de repetir.");
  let msg=prior;
  if(!msg){
    // INSERT OR IGNORE claims the single public welcome post.
    const claim=await env.DB.prepare("INSERT OR IGNORE INTO settings(k,v) VALUES('welcome','pending') RETURNING v").first();
    if(!claim)throw new Error("Operación en curso; comprueba el grupo.");
    try{const sent=await api(env,"guardian","sendMessage",{chat_id:id,text:WELCOME,link_preview_options:{is_disabled:true},reply_markup:{inline_keyboard:[[{text:"Academia DMD",url:ACADEMIA}]]}});msg=String(sent.message_id);await put(env,"welcome",msg);}
    catch(e){if(e instanceof TelegramError)await env.DB.prepare("DELETE FROM settings WHERE k='welcome' AND v='pending'").run();throw e;}
  }
  await api(env,"guardian","pinChatMessage",{chat_id:id,message_id:Number(msg),disable_notification:true});
  return {pinned:true,message_id:msg};
}
const ADMIN_HTML = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DMD · Instalación Telegram</title><style>body{font:16px system-ui;background:#f2f5fa;color:#142b43;max-width:720px;margin:32px auto;padding:0 18px}main{background:white;padding:24px;border-radius:18px;box-shadow:0 8px 35px #142b4312}label{display:block;margin-top:14px}input,button{font:inherit;padding:12px;border:1px solid #c6d1df;border-radius:9px}input{box-sizing:border-box;width:100%}button{background:#0f3558;color:white;cursor:pointer;margin:8px 4px 0 0}button:disabled{opacity:.5;cursor:wait}pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;background:#eef3f8;padding:14px;border-radius:10px}small{color:#5b6b7a}</style><main><h1>DMD · Instalación Telegram</h1><p>Panel privado para registrar, vincular y supervisar los bots oficiales. No guardamos la clave en el navegador.</p><label>Clave privada de instalación <input id="secret" type="password" autocomplete="off" minlength="32"></label><button data-action="register">1. Registrar webhooks</button><label>Identificador del grupo (Guardían: /dmd_id) <input id="chat" inputmode="text" placeholder="@DMDComunidadTecnica o -100…"></label><button data-action="bind">2. Verificar y vincular</button><button data-action="topics">3. Crear 4 temas siguientes</button><button data-action="welcome">4. Fijar bienvenida</button><button data-action="status">Ver estado</button><p><small>Activa Temas en Telegram, agrega ambos bots, da a Guardián permisos de gestión de temas, eliminación y fijación. Repite la creación de temas hasta comprobar 16. Si aparece pending, verifica en Telegram antes de repetir.</small></p><pre id="output" aria-live="polite">Listo para configurar.</pre></main><script>for(const b of document.querySelectorAll('button'))b.addEventListener('click',async()=>{const out=document.getElementById('output'),secret=document.getElementById('secret').value;if(secret.length<32){out.textContent='Introduce la clave privada de instalación.';return;}const buttons=[...document.querySelectorAll('button')];buttons.forEach(x=>x.disabled=true);out.textContent='Procesando…';try{const r=await fetch('/admin/action',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+secret},body:JSON.stringify({action:b.dataset.action,chat_id:document.getElementById('chat').value.trim()})});out.textContent=JSON.stringify(await r.json(),null,2);}catch(e){out.textContent='No se pudo confirmar. Revisa el estado antes de repetir.';}finally{buttons.forEach(x=>x.disabled=false);}});</script></html>`;
export {AREAS,areaUrl,learningIntent,looksLikeSpam,recognizeArea,constantEqual,normalizeChat,responseFor,onMessage,replyOptions,offensiveText};
export default {
  async fetch(request,env,ctx){
    const url=new URL(request.url),path=url.pathname;
    if(path==="/"&&request.method==="GET"){if(ready(env)&&url.origin===PRODUCTION)ctx.waitUntil(diagnosticProbe(env).catch(()=>{}));return json({service:"DMD Telegram",configured:ready(env),release:RELEASE});}
    if(path==="/admin"&&request.method==="GET")return new Response(ADMIN_HTML,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store","referrer-policy":"no-referrer","x-frame-options":"DENY","x-content-type-options":"nosniff","content-security-policy":"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; form-action 'none'; frame-ancestors 'none'"}});
    if(!ready(env))return json({error:"Configuración privada pendiente."},503);
    if(path==="/admin/action"&&request.method==="POST"){
      if(!constantEqual(request.headers.get("authorization"),"Bearer "+env.ADMIN_SECRET))return json({error:"No autorizado"},401);
      try{
        const input=await request.json();await initialize(env);
        const actions={register:()=>register(env,url.origin),bind:()=>bind(env,input.chat_id),topics:()=>topics(env),welcome:()=>welcome(env),status:()=>state(env)};
        if(!Object.hasOwn(actions,input.action))return json({error:"Acción inválida"},400);
        return json({ok:true,result:await actions[input.action]()});
      }catch(e){return json({ok:false,error:e instanceof TelegramError?e.message:String(e.message||"Error de instalación").slice(0,220)},400);}
    }
    const bot=path.match(/^\/webhook\/(guardian|orientador)$/)?.[1];
    if(!bot||request.method!=="POST")return json({error:"No encontrado"},404);
    if(!constantEqual(request.headers.get("x-telegram-bot-api-secret-token"),await webhookSecret(env,bot)))return json({error:"No autorizado"},401);
    try{
      const update=await request.json();
      // Accept only Telegram-verified updates. Retry-resistant actions use DB cooldowns.
      if(url.hostname==="dmd-telegram.misaelfuenmayor2021.workers.dev")ctx.waitUntil(refreshRegistration(env).catch(()=>{}));
      ctx.waitUntil(processUpdate(env,bot,update).catch(()=>{ /* Operational status only. */ }));
      return json({ok:true});
    }catch{return json({error:"Actualización inválida"},400);}
  }
};
