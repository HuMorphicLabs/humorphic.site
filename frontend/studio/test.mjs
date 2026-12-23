import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import site from './public.mjs';
registerHooks({load(url,context,next){
  if(!url.endsWith('.html'))return next(url,context);
  return {shortCircuit:true,format:'module',source:'export default '+JSON.stringify(readFileSync(new URL(url),'utf8'))};
}});
const {default:studio}=await import('./admin.mjs');
const objects=new Map();
const env={STORE:{
  async put(k,v,cond){
    if(cond?.onlyIf?.etagDoesNotMatch && objects.has(k))return null;
    if(cond?.onlyIf?.etagMatches && objects.get(k)?.etag!==cond.onlyIf.etagMatches)return null;
    if(v instanceof ReadableStream)v=await new Response(v).text();
    const obj={etag:crypto.randomUUID(),json:()=>JSON.parse(v),get body(){return new Response(v).body}};
    objects.set(k,obj);return obj;
  },
  get:k=>objects.get(k),delete:k=>objects.delete(k)
},LOGIN_LIMIT:{limit:()=>({success:true})}};
const origin='https://studio.example.org';
env.ADMIN_EMAIL='owner@example.org';
env.STUDIO_ORIGIN=origin;
const call=(path,input={},cookie='',from=origin)=>studio.fetch(new Request(origin+'/'+path,{method:'POST',headers:{cookie,origin:from,'X-Studio':'1','Content-Length':'100'},body:input instanceof Uint8Array?input:JSON.stringify(input)}),env);
const code=crypto.randomUUID();
await env.STORE.put('activation',JSON.stringify({hash:createHash('sha256').update(code).digest('hex'),expires:Date.now()+60000}));
const account={email:env.ADMIN_EMAIL,password:crypto.randomUUID(),code};
for(const path of ['read','publish','upload','defaults','list'])assert.equal((await call(path)).status,401);
assert.equal((await call('login',{...account,code:''})).status,401);
assert.equal((await call('login',{...account,email:'nobody@example.org'})).status,401);
assert.equal((await call('login',account)).status,200);
assert.equal((await call('login',{...account,password:crypto.randomUUID()})).status,401);
const login=await call('login',account);
assert.equal(login.status,200);
const cookie=login.headers.get('set-cookie').split(';')[0];
assert.equal((await call('publish',{},cookie,'https://bad.invalid')).status,403);
assert.equal((await call('upload',new Uint8Array([1,2]),cookie)).status,400);
const upload=await call('upload',readFileSync('public/copper.png'),cookie);
assert.equal(upload.status,200);
const data={members:[],models:[],gallery:[{title:'Preview',url:(await upload.json()).url}],edits:[]};
await env.STORE.put('defaults',JSON.stringify({...data,gallery:[]}));
const model=(await (await call('upload',readFileSync('public/xerxes.glb'),cookie)).json()).url;
const video=(await (await call('upload',readFileSync('public/xerxes.mp4'),cookie)).json()).url;
assert.ok(model && video);
const defaults=(await (await call('read',{},cookie)).json()).parts;
assert.equal(Object.keys(defaults).length,13);
for(const anatomy of [{model:video},{video:model},{model:'https://bad.invalid/a.glb'},{parts:{feet:['','x']}},{parts:{bad:['A','B']}}]){
  assert.equal((await call('publish',{etag:'',data:{...data,anatomy}},cookie)).status,400);
}
data.anatomy={model,video,parts:{...defaults,feet:['Base','Edited feet']},nodes:{feet:'L,R'}};
const publish=await call('publish',{etag:'',data},cookie);
assert.equal(publish.status,200);
assert.equal((await call('publish',{etag:'',data},cookie)).status,409);
const snapshot=await (await call('read',{key:[...objects.keys()].find(k=>k.startsWith('history/'))},cookie)).json();
assert.equal(snapshot.data.gallery.length,0);
assert.deepEqual((await (await site.fetch(new Request('https://humorphichlabs.club/cms/content'),env)).json()).anatomy,data.anatomy);
assert.equal((await (await site.fetch(new Request('https://humorphichlabs.club/cms/content'),env)).json()).gallery.length,1);
assert.equal((await call('publish',{etag:(await publish.json()).etag,data:snapshot.data},cookie)).status,200);
assert.equal((await (await site.fetch(new Request('https://humorphichlabs.club/cms/content'),env)).json()).gallery.length,0);
await call('logout',{},cookie);
assert.equal((await call('read',{},cookie)).status,401);
console.log('Studio authentication, uploads, publication, conflict, rollback and logout checks passed');
