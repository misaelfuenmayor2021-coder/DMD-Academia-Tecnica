import test from 'node:test';
import assert from 'node:assert/strict';
import worker, {AREAS,areaUrl,learningIntent,looksLikeSpam,recognizeArea,constantEqual,normalizeChat} from './worker.mjs';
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
  r=await worker.fetch(new Request('https://dmd.example/'),env,{});assert.equal(r.status,200);assert.deepEqual(await r.json(),{service:'DMD Telegram',configured:true});
});
test('admin HTML never includes private environment values',async()=>{
  const r=await worker.fetch(new Request('https://dmd.example/admin'),env,{});
  const html=await r.text();assert.equal(r.status,200);assert.ok(html.includes('Registrar webhooks'));assert.ok(!html.includes(env.ADMIN_SECRET));assert.ok(!html.includes(env.GUARDIAN_TOKEN));
});
