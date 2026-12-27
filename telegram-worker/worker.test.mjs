import test from 'node:test';
import assert from 'node:assert/strict';
import worker, {AREAS,areaUrl,learningIntent,looksLikeSpam,recognizeArea,constantEqual,normalizeChat,responseFor,onMessage,replyOptions} from './worker.mjs';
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
  r=await worker.fetch(new Request('https://dmd.example/'),env,{});assert.equal(r.status,200);assert.deepEqual(await r.json(),{service:'DMD Telegram',configured:true,release:'orientador-conversacional-2'});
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
test('el Guardián deriva, Orientador responde, y no hay duplicados ni mensajes fuera del grupo',async()=>{
 const original=globalThis.fetch,calls=[],scopes=new Set();
 globalThis.fetch=async(url,options)=>{calls.push({url,body:JSON.parse(options.body)});return new Response(JSON.stringify({ok:true,result:{message_id:101,status:'member'}}),{headers:{'content-type':'application/json'}})};
 const fake={GUARDIAN_TOKEN:'mock_guardian',ORIENTADOR_TOKEN:'mock_orientador',DB:{prepare(q){return {bind(...a){return {async first(){
  if(q.startsWith('SELECT v'))return {v:'-1001234567890'};
  if(q.startsWith('SELECT area_id FROM topics'))return {area_id:'area-16'};
  if(q.startsWith('INSERT INTO cooldowns')){if(scopes.has(a[0]))return null;scopes.add(a[0]);return {scope:a[0]}}
  throw Error('Consulta no prevista');
 }}}}}}};
 try {
  const m={chat:{id:-1001234567890,type:'supergroup'},from:{id:123,is_bot:false},message_id:36,is_topic_message:true,message_thread_id:16,text:'¿Qué es arquitectura?'};
  await onMessage(fake,'guardian',m);await onMessage(fake,'orientador',m);await onMessage(fake,'guardian',m);
  await onMessage(fake,'guardian',{...m,text:'¿Hay alguien aquí?',message_id:37});
  await onMessage(fake,'guardian',{...m,text:undefined,new_chat_members:[{id:444,is_bot:false}],is_topic_message:false,message_thread_id:1});
  await onMessage(fake,'guardian',{...m,chat:{id:-1000000000000,type:'supergroup'}});
  await onMessage(fake,'guardian',{...m,reply_to_message:{from:{id:12,username:'miembro'}},text:'¿Qué es topografía?'});
  assert.equal(calls.length,3);
  assert.ok(calls.every(c=>c.url.endsWith('/botmock_orientador/sendMessage')));
  assert.equal(calls[0].body.message_thread_id,16);
  assert.equal(calls[0].body.reply_parameters.message_id,36);
  assert.ok(calls[0].body.reply_markup.inline_keyboard[0][0].url.includes('area-16'));
  assert.ok(calls[0].body.reply_markup.inline_keyboard[1][0].url.startsWith('https://wa.me/'));
  assert.equal(calls[2].body.message_thread_id,undefined);
 }finally{globalThis.fetch=original}
});
