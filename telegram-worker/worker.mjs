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
const RULES = "DMD Comunidad Técnica · Normas\n1. Respeto y trato profesional.\n2. Comparte dudas y experiencias técnicas; evita publicidad ajena, estafas y mensajes repetidos.\n3. No publiques datos personales, claves, comprobantes ni materiales de pago.\n4. No compartas enlaces de acceso privado de los cursos.\n5. La formación y las recomendaciones del grupo no sustituyen la evaluación de un profesional en trabajos de riesgo.\n6. Reporta abusos a la administración. Las sanciones personales las decide un administrador humano.";
const WELCOME = "¡Bienvenidos a DMD Comunidad Técnica!\nComunidad gratuita para oficios, construcción y tecnología. Consulta las 16 especialidades de nuestra academia, explora los cursos y solicita información. Los programas y sus precios se habilitarán conforme estén preparados.\n\n" + ACADEMIA + "\n\nUsa /cursos para el catálogo y /reglas para las normas.";
const BOT = {guardian:"GUARDIAN_TOKEN",orientador:"ORIENTADOR_TOKEN"};
const norm = x => String(x||"").normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase();
const areaUrl = id => ACADEMIA + (id ? "?area="+encodeURIComponent(id)+"#catalogo" : "#catalogo");
const json = (data, status=200) => new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const cmd = message => /^\/([a-z_]+)(?:@([a-zA-Z0-9_]+))?(?:\s|$)/i.exec(message||"");
const replyOptions = m => m.message_thread_id ? {message_thread_id:m.message_thread_id} : {};
const normalizeChat = v => /^-100\d{5,18}$/.test(String(v||"")) ? String(v) : null;
class TelegramError extends Error { constructor(method, code, detail){super(method+" rechazado ("+String(code)+"): "+String(detail||"error").slice(0,150));this.name="TelegramError"} }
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
async function send(env,bot,m,text,link=null){const p={chat_id:m.chat.id,text,...replyOptions(m),link_preview_options:{is_disabled:true},...(link?{reply_markup:{inline_keyboard:[[{text:"Explorar cursos DMD",url:link}]]}}:{})};return api(env,bot,"sendMessage",p);}
function recognizeArea(text) {const s=norm(text);return AREAS.find(a=>new RegExp("(?:^|[^a-z0-9])(?:"+a[2]+")(?:$|[^a-z0-9])","i").test(s))||null;}
function learningIntent(text){return /\b(curso[s]?|capacitacion|formacion|aprender|estudiar|tutorial|clases?)\b/.test(norm(text)) && /[¿?]|\b(quiero|busco|necesito|recomienda|como|donde|alguien|interesa)\b/.test(norm(text));}
function looksLikeSpam(text){
  const s=norm(text), urls=(String(text||"").match(/https?:\/\/[^\s<>]+/gi)||[]).map(x=>x.toLowerCase());
  const repeated=urls.some(u=>urls.filter(v=>v===u).length>=3);
  const scam=/\b(ganancias garantizadas|dinero facil|duplica tu dinero|rentabilidad garantizada|inversion sin riesgo)\b/.test(s);
  return urls.length>0&&((scam&&/\b(invierte|deposito|paga|contacta|escribeme|transferencia|binance|bitcoin)\b/.test(s))||(repeated&&/\b(compra|gana|oferta|promocion|invierte)\b/.test(s)));
}
async function owner(env,m){
  if(!m.from||m.from.is_bot||m.sender_chat)return false;
  const c=await api(env,"guardian","getChatMember",{chat_id:m.chat.id,user_id:m.from.id});
  return c.status==="creator";
}
async function topicArea(env,m){
  if(!m.message_thread_id)return null;
  const row=await env.DB.prepare("SELECT area_id FROM topics WHERE thread_id=? AND state='ready'").bind(m.message_thread_id).first();
  return AREAS.find(a=>a[0]===row?.area_id)||null;
}
async function onMessage(env,bot,m){
  if(!m?.chat||!m.from||m.from.is_bot||m.sender_chat)return;
  const text=m.text||m.caption||"", command=cmd(text)?.[1]?.toLowerCase();
  if(!text)return;
  if(bot==="guardian"&&command==="dmd_id"&&["group","supergroup"].includes(m.chat.type)){
    if(await owner(env,m))await send(env,bot,m,"Identificador del grupo: "+m.chat.id+"\nSolo copia este número en el panel de instalación DMD. No es un token.");
    return;
  }
  const bound=await get(env,"chat_id");
  if(!bound||String(m.chat.id)!==bound)return; // No outreach or moderation anywhere else.
  if(command){
    if(bot==="guardian"&&command==="reglas")await send(env,bot,m,RULES);
    if(bot==="orientador"&&["cursos","curso","ayuda","start"].includes(command)){
      if(!await acquire(env,"cmd:"+String(m.message_thread_id||0),15000))return;
      const area=await topicArea(env,m)||recognizeArea(text);
      await send(env,bot,m,area?"Explora la formación de "+area[1]+". Consulta contenidos y apertura en la academia.":"Explora las 16 áreas y los 96 cursos proyectados de DMD Academia Técnica.",areaUrl(area?.[0]));
    }
    return;
  }
  if(bot!=="guardian")return;
  if(looksLikeSpam(text)){
    const member=await api(env,"guardian","getChatMember",{chat_id:m.chat.id,user_id:m.from.id});
    if(!["creator","administrator"].includes(member.status)){
      await api(env,"guardian","deleteMessage",{chat_id:m.chat.id,message_id:m.message_id});
      if(await acquire(env,"modnotice",60000))await send(env,"guardian",m,"Se retiró publicidad repetitiva o una promoción financiera sospechosa. Si fue un error, consulta a la administración. /reglas");
      return;
    }
  }
  if(!learningIntent(text))return;
  const area=recognizeArea(text)||await topicArea(env,m);
  if(!area)return;
  // Global and topic-specific limit: at most one contextual recommendation per 10 minutes, per topic hourly.
  if(!await acquire(env,"promo-global",600000))return;
  if(!await acquire(env,"promo:"+area[0],3600000))return;
  await send(env,"orientador",m,"Puede interesarte la formación en "+area[1]+". Revisa el catálogo DMD y consulta cuándo abra la inscripción.",areaUrl(area[0]));
}
async function register(env,origin){
  const result={};
  for(const bot of Object.keys(BOT)){
    const me=await api(env,bot,"getMe");
    await api(env,bot,"setWebhook",{url:origin+"/webhook/"+bot,secret_token:await webhookSecret(env,bot),allowed_updates:["message"],drop_pending_updates:false,max_connections:2});
    await api(env,bot,"setMyCommands",{commands:bot==="guardian"?[{command:"reglas",description:"Normas de la comunidad"},{command:"dmd_id",description:"Identificador del grupo (propietario)"}]:[{command:"cursos",description:"Explorar el catálogo DMD"},{command:"curso",description:"Buscar formación del tema"},{command:"ayuda",description:"Orientación académica"}]});
    result[bot]="@"+me.username;
  }
  return result;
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
export {AREAS,areaUrl,learningIntent,looksLikeSpam,recognizeArea,constantEqual,normalizeChat};
export default {
  async fetch(request,env,ctx){
    const url=new URL(request.url),path=url.pathname;
    if(path==="/"&&request.method==="GET")return json({service:"DMD Telegram",configured:ready(env)});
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
      ctx.waitUntil(onMessage(env,bot,update.message).catch(()=>{ /* Don't log raw updates, message text, tokens, or identities. */ }));
      return json({ok:true});
    }catch{return json({error:"Actualización inválida"},400);}
  }
};
