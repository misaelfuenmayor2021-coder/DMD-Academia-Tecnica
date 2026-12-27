import test from 'node:test';
import assert from 'node:assert/strict';
import worker, {AREAS,areaUrl,learningIntent,looksLikeSpam,recognizeArea,constantEqual,normalizeChat,responseFor,onMessage,replyOptions,offensiveText} from './worker.mjs';
test('16 unique academic topics and usable public area links',()=>{
  assert.equal(AREAS.length,16);
  assert.equal(new Set(AREAS.map(a=>a[0])).size,16);
  for(const a of AREAS){assert.ok(a[1].length<=128);const u=new URL(areaUrl(a[0]));assert.equal(u.searchParams.get('area'),a[0]);assert.equal(u.hash,'#catalogo');assert.equal(u.protocol,'https:')}
});
test('learning intent and precise topic recognition',()=>{
  assert.equal(learningIntent('¿Dónde puedo aprender topografía?'),true);
  assert.equal(recognizeArea('¿Dónde puedo aprender topografía?')[0],'area-11');
  assert.equal(recognizeArea('Quiero un curso de plomería')[0],'area-3');
  assert.equal(learningIntent('Hoy instalé una tubería'),false);
  assert.equal(recognizeArea('Fuimos al centro'),null);
});
test('conservative spam detection: educational and ordinary links allowed',()=>{
  assert.equal(looksLikeSpam('Manual de electricidad https://example.org/manual'),false);
  assert.equal(looksLikeSpam('No existe dinero fácil en un proyecto'),false);
  assert.equal(looksLikeSpam('Invierte ahora, ganancias garantizadas https://example.org/offer'),true);
  assert.equal(looksLikeSpam('Compra https://x.example https://x.example https://x.example'),true);
  assert.equal(looksLikeSpam('Ejemplos https://x.example https://x.example https://x.example'),false);
});
test('validates group ids and secrets',()=>{
  assert.equal(normalizeChat('-1001234567890'),'-1001234567890');
  assert.equal(normalizeChat('1234'),null);
  assert.equal(normalizeChat('-100abc'),null);
  assert.equal(constantEqual('abc','abc'),true);
  assert.equal(constantEqual('abc','abd'),false);
  assert.equal(constantEqual('abc','abcd'),false);
});
const env={DB:{},GUARDIAN_TOKEN:'dummy-not-a-live-token',ORIENTADOR_TOKEN:'dummy-not-a-live-token',ADMIN_SECRET:'test-dummy-private-secret-with-length-32'};
test('unconfigured and unauthorized admin requests fail closed',async()=>{
  let r=await worker.fetch(new Request('https://dmd.example/admin/action',{method:'POST'}),{},{});assert.equal(r.status,503);
  r=await worker.fetch(new Request('https://dmd.example/admin/action',{method:'POST',headers:{authorization:'Bearer wrong'}}),env,{});assert.equal(r.status,401);
  r=await worker.fetch(new Request('https://dmd.example/webhook/guardian',{method:'POST',headers:{'x-telegram-bot-api-secret-token':'wrong'}}),env,{});assert.equal(r.status,401);
  r=await worker.fetch(new Request('https://dmd.example/'),env,{});assert.equal(r.status,200);assert.deepEqual(await r.json(),{service:'DMD Telegram',configured:true,release:'bots-independientes-6'});
});
test('admin HTML never includes private environment values',async()=>{
  const r=await worker.fetch(new Request('https://dmd.example/admin'),env,{});
  const html=await r.text();assert.equal(r.status,200);assert.ok(html.includes('Registrar webhooks'));assert.ok(!html.includes(env.ADMIN_SECRET));assert.ok(!html.includes(env.GUARDIAN_TOKEN));
});

test('conversación orientadora con respuestas cortas, orientación y respeto a otros participantes',()=>{
 assert.equal(responseFor('¿Hay alguien aquí?').kind,'presence');
 assert.equal(responseFor('Hola').kind,'greeting');
 assert.equal(responseFor('¿Cómo me inscribo?').kind,'commercial');
 assert.equal(responseFor('¿Qué cursos tienen?').kind,'catalog');
 assert.equal(responseFor('¿Qué es la arquitectura?').area,'area-16');
 assert.match(responseFor('¿Qué es la arquitectura?').text,/diseña y organiza espacios/);
 assert.equal(responseFor('¿Qué es una estación total?').area,'area-11');
 assert.equal(responseFor('¿Qué es una especialidad desconocida?').kind,'fallback');
 assert.equal(responseFor('Hoy instalé una tubería'),null);
 assert.equal(responseFor('Gracias',null,true).promo,false);
 for(const a of AREAS)assert.equal(responseFor('¿Dónde puedo seguir aprendiendo?',a).area,a[0]);
});
test('General no se envía como hilo explícito; un tema real conserva su identificador',()=>{
 assert.deepEqual(replyOptions({message_thread_id:1,is_topic_message:true}),{});
 assert.deepEqual(replyOptions({message_thread_id:99}),{});
 assert.deepEqual(replyOptions({message_thread_id:99,is_topic_message:true}),{message_thread_id:99});
});
test('cada bot recibe su webhook y Orientador responde sin duplicados ni mensajes fuera del grupo',async()=>{
 const original=globalThis.fetch,calls=[],scopes=new Map();
 globalThis.fetch=async(url,options)=>{calls.push({url,body:JSON.parse(options.body)});return new Response(JSON.stringify({ok:true,result:{message_id:101,status:'member'}}),{headers:{'content-type':'application/json'}})};
 const fake={GUARDIAN_TOKEN:'mock_guardian',ORIENTADOR_TOKEN:'mock_orientador',DB:{prepare(q){return {bind(...a){return {async first(){
  if(q.startsWith('SELECT v'))return {v:'-1001234567890'};
  if(q.startsWith('SELECT area_id FROM topics'))return {area_id:'area-16'};
  if(q.startsWith('SELECT until_ms'))return {until_ms:scopes.get(a[0])||0};
  if(q.startsWith('INSERT INTO cooldowns')){if((scopes.get(a[0])||0)>a[2])return null;scopes.set(a[0],a[1]);return {scope:a[0]}}
  throw Error('Consulta no prevista');
 },async run(){if(q.startsWith('INSERT INTO cooldowns'))scopes.set(a[0],a[1]);else if(!q.startsWith('DELETE FROM cooldowns'))throw Error(q)}}}}}}};
 try {
  const m={chat:{id:-1001234567890,type:'supergroup'},from:{id:123,is_bot:false},message_id:36,is_topic_message:true,message_thread_id:16,text:'¿Qué es arquitectura?'};
  await onMessage(fake,'guardian',m);await onMessage(fake,'orientador',m);await onMessage(fake,'orientador',m);
  await onMessage(fake,'orientador',{...m,text:'¿Hay alguien aquí?',message_id:37});
  await onMessage(fake,'orientador',{...m,text:undefined,new_chat_members:[{id:444,is_bot:false}],is_topic_message:false,message_thread_id:1});
  await onMessage(fake,'orientador',{...m,chat:{id:-1000000000000,type:'supergroup'}});
  await onMessage(fake,'orientador',{...m,reply_to_message:{from:{id:12,username:'miembro'}},text:'¿Qué es topografía?'});
  assert.equal(calls.length,3);
  assert.ok(calls.every(c=>c.url.endsWith('/botmock_orientador/sendMessage')));
  assert.equal(calls[0].body.message_thread_id,16);
  assert.equal(calls[0].body.reply_parameters.message_id,36);
  assert.ok(calls[0].body.reply_markup.inline_keyboard[0][0].url.includes('area-16'));
  assert.ok(calls[0].body.reply_markup.inline_keyboard[1][0].url.startsWith('https://wa.me/'));
  assert.equal(calls[2].body.message_thread_id,undefined);
 }finally{globalThis.fetch=original}
});

test('lenguaje ofensivo, amenazas y términos técnicos no se confunden',()=>{
 assert.equal(offensiveText('Eres un idiota').level,'grave');
 assert.equal(offensiveText('Qué mierda').level,'leve');
 assert.equal(offensiveText('Te voy a matar').level,'grave');
 assert.equal(offensiveText('Diseñamos un cono de concreto'),null);
 assert.equal(offensiveText('¿Qué significa idiota?'),null);
 assert.equal(offensiveText('No estoy de acuerdo con ese cálculo'),null);
});
test('no interrumpe diálogo humano; acepta preguntas dirigidas, publicidad contextual muy infrecuente',async()=>{
 const original=globalThis.fetch,calls=[],scopes=new Map();
 globalThis.fetch=async(url,options)=>{calls.push({url,body:JSON.parse(options.body)});return new Response(JSON.stringify({ok:true,result:{message_id:101,status:'member'}}),{headers:{'content-type':'application/json'}})};
 const fake={GUARDIAN_TOKEN:'mock_guardian',ORIENTADOR_TOKEN:'mock_orientador',DB:{prepare(q){return {bind(...a){return {async first(){
  if(q.startsWith('SELECT v'))return {v:'-1001234567890'};
  if(q.startsWith('SELECT area_id FROM topics'))return {area_id:'area-16'};
  if(q.startsWith('SELECT until_ms'))return {until_ms:scopes.get(a[0])||0};
  if(q.startsWith('INSERT INTO cooldowns')){if((scopes.get(a[0])||0)>a[2])return null;scopes.set(a[0],a[1]);return {scope:a[0]}}
  throw Error(q);
 },async run(){if(q.startsWith('INSERT INTO cooldowns'))scopes.set(a[0],a[1]);else throw Error(q)}}}}}}};
 try {
  const m={chat:{id:-1001234567890,type:'supergroup'},from:{id:123,is_bot:false},message_id:36,is_topic_message:true,message_thread_id:16,text:'¿Qué es arquitectura?'};
  await onMessage(fake,'orientador',m);
  await onMessage(fake,'orientador',{...m,text:'Sí, mañana revisamos el plano',reply_to_message:{from:{id:999,username:'persona'}}});
  await onMessage(fake,'orientador',{...m,text:'¿Qué es carpintería?'});
  assert.equal(calls.length,1);
  await onMessage(fake,'orientador',{...m,text:'Orientador, ¿Qué es carpintería?'});
  assert.equal(calls.length,2);
  await onMessage(fake,'orientador',{...m,text:'Quiero un curso de arquitectura'});
  await onMessage(fake,'orientador',{...m,text:'Quiero un curso de electricidad'});
  assert.equal(calls.length,3);
  assert.ok(scopes.get('quiet-promo-global')>Date.now()+86000000);
  assert.equal(responseFor('¿Mañana llueve?',AREAS[15]),null);
 }finally{globalThis.fetch=original}
});

test('Guardián retira abuso, protege admins, restringe reincidencia y reporta imágenes sin sanción automática',async()=>{
 const original=globalThis.fetch,calls=[],scopes=new Map();
 globalThis.fetch=async(url,options)=>{const method=url.split('/').at(-1),body=JSON.parse(options.body);calls.push({method,body});let result={message_id:101,status:'member'};
  if(method==='getMe')result={id:88,username:'DMDGuardianBot'};
  if(method==='getChatMember'&&body.user_id===88)result={status:'administrator',can_restrict_members:true};
  if(method==='getChatMember'&&body.user_id===777)result={status:'administrator'};
  return new Response(JSON.stringify({ok:true,result}),{headers:{'content-type':'application/json'}});
 };
 const fake={ADMIN_SECRET:'test-only-admin-secret-with-length-32',GUARDIAN_TOKEN:'mock_guardian',ORIENTADOR_TOKEN:'mock_orientador',DB:{prepare(q){return {bind(...a){return {async first(){
  if(q.startsWith('SELECT v'))return {v:'-1001234567890'};
  if(q.startsWith('SELECT area_id FROM topics'))return {area_id:'area-16'};
  if(q.startsWith('SELECT until_ms'))return {until_ms:scopes.get(a[0])||0};
  if(q.startsWith('INSERT INTO cooldowns')){if((scopes.get(a[0])||0)>a[2])return null;scopes.set(a[0],a[1]);return {scope:a[0]}}
  throw Error(q);
 },async run(){if(q.startsWith('INSERT INTO cooldowns'))scopes.set(a[0],a[1]);else if(!q.startsWith('DELETE FROM cooldowns'))throw Error(q)}}}}}}};
 try{
  const m={chat:{id:-1001234567890,type:'supergroup'},from:{id:123,is_bot:false},message_id:36,is_topic_message:true,message_thread_id:16,text:'Eres un idiota'};
  for(let i=0;i<3;i++) await onMessage(fake,'guardian',{...m,message_id:36+i});
  assert.equal(calls.filter(c=>c.method==='deleteMessage').length,3);
  assert.equal(calls.filter(c=>c.method==='restrictChatMember').length,1);
  assert.ok(calls.find(c=>c.method==='restrictChatMember').body.until_date>Math.floor(Date.now()/1000)+86300);
  assert.ok(!calls.some(c=>c.method==='banChatMember'));
  await onMessage(fake,'guardian',{...m,from:{id:777,is_bot:false},message_id:55});
  assert.equal(calls.filter(c=>c.method==='deleteMessage').length,3);
  const report={...m,message_id:90,text:'/reportar@DMDGuardianBot',reply_to_message:{message_id:89,photo:[{file_id:'test-image'}],from:{id:124,is_bot:false}}};
  await onMessage(fake,'guardian',report);
  await onMessage(fake,'guardian',report);
  assert.equal(calls.filter(c=>c.method==='sendMessage'&&c.body.reply_parameters?.message_id===89).length,1);
  assert.equal(calls.filter(c=>c.method==='deleteMessage').length,3);
 }finally{globalThis.fetch=original}
});

test('forum root is not dialogue, anonymous admin receives orientation, genuine reply stays quiet',async()=>{
 const original=globalThis.fetch,calls=[],scopes=new Map();
 globalThis.fetch=async(url,options)=>{calls.push({url,body:JSON.parse(options.body)});return new Response(JSON.stringify({ok:true,result:{message_id:101,status:'administrator'}}),{headers:{'content-type':'application/json'}})};
 const fake={GUARDIAN_TOKEN:'mock_guardian',ORIENTADOR_TOKEN:'mock_orientador',DB:{prepare(q){return {bind(...a){return {async first(){
  if(q.startsWith('SELECT v'))return {v:'-1001234567890'};
  if(q.startsWith('SELECT area_id FROM topics'))return {area_id:'area-16'};
  if(q.startsWith('SELECT until_ms'))return {until_ms:scopes.get(a[0])||0};
  if(q.startsWith('INSERT INTO cooldowns')){if((scopes.get(a[0])||0)>a[2])return null;scopes.set(a[0],a[1]);return {scope:a[0]}}
  throw Error(q);
 },async run(){if(q.startsWith('INSERT INTO cooldowns'))scopes.set(a[0],a[1]);else throw Error(q)}}}}}}};
 try{
  const m={chat:{id:-1001234567890,type:'supergroup'},from:{id:123,is_bot:false},message_id:36,is_topic_message:true,message_thread_id:16,text:'¿Qué es arquitectura?'};
  assert.equal(await onMessage(fake,'orientador',{...m,reply_to_message:{message_id:16,forum_topic_created:{name:'Arquitectura'},from:{id:88,is_bot:true}}}),'orientado');
  assert.equal(await onMessage(fake,'orientador',{...m,text:'¿Hay alguien aquí?',reply_to_message:{message_id:16,from:{id:88,is_bot:true}}}),'orientado');
  const anonymous={...m,from:{id:1087968824,is_bot:true},sender_chat:{id:m.chat.id,type:'supergroup'},message_thread_id:17,message_id:40,reply_to_message:{message_id:17,from:{id:88,is_bot:true}}};
  assert.equal(await onMessage(fake,'orientador',anonymous),'orientado');
  assert.equal(await onMessage(fake,'orientador',{...anonymous,text:'Eres un idiota'}),'contenido_no_orientado');
  assert.equal(await onMessage(fake,'orientador',{...anonymous,sender_chat:{id:-1001234000000,type:'channel'}}),'ignorado');
  assert.equal(await onMessage(fake,'orientador',{...m,reply_to_message:{message_id:20,from:{id:12,username:'miembro'}}}),'dialogo');
  assert.equal(await onMessage(fake,'guardian',{...m,text:'/estado@DMDGuardianBot'}),'estado_enviado');
  assert.equal(await onMessage(fake,'orientador',{...anonymous,text:'/estado@DMDOrientadorBot'}),'estado_enviado');
  assert.equal(calls.length,5);
  assert.ok(calls[0].body.reply_markup.inline_keyboard[0][0].url.includes('area-16'));
  assert.ok(calls[3].url.endsWith('/botmock_guardian/sendMessage'));
  assert.ok(calls[4].url.endsWith('/botmock_orientador/sendMessage'));
 }finally{globalThis.fetch=original}
});

// End-to-end entrypoint test: real HMAC validation with dummy credentials and
// separate Telegram webhook deliveries; no external requests or real secrets.
test('webhooks autenticados independientes: orientación, vigilancia y estados',async()=>{
 const original=globalThis.fetch,calls=[],settings=new Map([['chat_id','-1001234567890']]),scopes=new Map();
 globalThis.fetch=async(url,options)=>{calls.push({url,body:JSON.parse(options.body)});return new Response(JSON.stringify({ok:true,result:{message_id:101,status:'administrator'}}),{headers:{'content-type':'application/json'}})};
 const fake={GUARDIAN_TOKEN:'mock_guardian',ORIENTADOR_TOKEN:'mock_orientador',ADMIN_SECRET:'mock-dummy-secret-not-valid-in-production',DB:{prepare(q){return {bind(...a){return {async first(){
  if(q.startsWith('SELECT v'))return {v:settings.get(a[0])};
  if(q.startsWith('SELECT area_id FROM topics'))return {area_id:'area-16'};
  if(q.startsWith('SELECT until_ms'))return {until_ms:scopes.get(a[0])||0};
  if(q.startsWith('INSERT INTO cooldowns')){if((scopes.get(a[0])||0)>a[2])return null;scopes.set(a[0],a[1]);return {scope:a[0]}}
  throw Error(q);
 },async run(){if(q.startsWith('INSERT INTO settings'))settings.set(a[0],a[1]);else if(q.startsWith('INSERT INTO cooldowns'))scopes.set(a[0],a[1]);else throw Error(q)}}}}}}};
 const m={chat:{id:-1001234567890,type:'supergroup'},from:{id:11,is_bot:false},message_id:36,is_topic_message:true,message_thread_id:16,text:'¿Qué es la arquitectura?',reply_to_message:{message_id:16,forum_topic_created:{name:'Arquitectura'},from:{id:99,is_bot:true}}};
 async function deliver(bot,message,valid=true){
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(fake.ADMIN_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const bytes=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode('DMD:webhook:'+bot));
  const secret=Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
  const pending=[];
  const reply=await worker.fetch(new Request('https://dmd.example/webhook/'+bot,{method:'POST',headers:{'x-telegram-bot-api-secret-token':valid?secret:'invalid','content-type':'application/json'},body:JSON.stringify({update_id:777,message})}),fake,{waitUntil(p){pending.push(p)}});
  await Promise.all(pending);return reply.status;
 }
 try{
  assert.equal(await deliver('orientador',m,false),401);assert.equal(calls.length,0);
  assert.equal(await deliver('guardian',m),200);assert.equal(calls.length,0);assert.equal(JSON.parse(settings.get('diag:last_guardian')).outcome,'vigilado');
  assert.equal(await deliver('orientador',m),200);assert.equal(calls.length,1);assert.match(calls[0].body.text,/diseña y organiza espacios/);assert.equal(JSON.parse(settings.get('diag:success_orientador')).outcome,'orientado');
  assert.equal(await deliver('guardian',{...m,message_id:37,text:'/estado@DMDGuardianBot'}),200);assert.equal(calls.length,2);assert.equal(JSON.parse(settings.get('diag:success_guardian')).outcome,'estado_enviado');
 }finally{globalThis.fetch=original}
});
