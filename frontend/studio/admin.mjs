import { compareSync, hashSync } from 'bcryptjs';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import parts from '../src/anatomy.json' with {type:'json'};
import page from './studio.html';

const keys = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));
const cookie = '__Host-studio';
const enc = new TextEncoder();
const digest = async s => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
const json = (data,status=200,headers={})=> Response.json(data,{status,headers});
const error = (message,status=400)=>json({error:message},status);
const get = async (store,key)=> (await store.get(key))?.json();
const sessionCookie = (value,age)=>({'Set-Cookie':cookie+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age});
const mediaTypes = {jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',mp4:'video/mp4',webm:'video/webm',glb:'model/gltf-binary'};
function format(bytes) {
  const head = String.fromCharCode(...bytes.slice(0,12));
  if (head.startsWith('\xff\xd8\xff')) return 'jpeg';
  if (head.startsWith('\x89PNG\r\n\x1a\n')) return 'png';
  if (head.startsWith('GIF89a') || head.startsWith('GIF87a')) return 'gif';
  if (head.startsWith('RIFF') && head.endsWith('WEBP')) return 'webp';
  if (head.slice(4,8)==='ftyp') return 'mp4';
  if (head.startsWith('\x1a\x45\xdf\xa3')) return 'webm';
  if (head.startsWith('glTF') && bytes.length>20) {
    const v = new DataView(bytes.buffer);
    if(v.getUint32(4,true)!==2 || v.getUint32(8,true)!==bytes.length || v.getUint32(16,true)!==0x4e4f534a) return;
    const length=v.getUint32(12,true);
    if(length>2000000) return;
    try {
      const doc=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+length)));
      if(doc.asset?.version==='2.0' && doc.meshes?.length && ![...doc.images||[],...doc.buffers||[]].some(x=>x.uri)) return 'glb';
    } catch {}
  }
}
function safeLink(value) {
  if(typeof value!=='string'||/[\\\s\x00-\x1F]/.test(value)) return false;
  try {return new URL(value,'https://humorphichlabs.club').protocol==='https:' && /^(https:\/\/|\/(?!\/)|#)/.test(value)} catch {return false}
}
const imagePath = s => typeof s==='string' && /^\/(cms\/media|lab-members\/media|images|gradia|team)\/[^?#]+(\?v=\d+)?$/.test(s) && !s.includes('..');
function validAnatomy(a) {
  const record=o=>o && typeof o==='object' && !Array.isArray(o);
  const media=(path,type)=>path===undefined || (typeof path==='string' &&
    /^\/cms\/media\/[a-f0-9-]{36}\.[a-z0-9]+$/.test(path) && type.test(path));
  const fields=(obj,check)=>obj===undefined || (record(obj) &&
    Object.entries(obj).every(([key,value])=>Object.hasOwn(parts,key) && check(value)));
  const text=(v,max)=>typeof v==='string' && v.trim().length>0 && v.length<=max;
  return record(a) && media(a.model,/\.glb$/) && media(a.video,/\.(mp4|webm)$/) &&
    fields(a.parts,v=>Array.isArray(v) && v.length===2 && text(v[0],100) && text(v[1],1600)) &&
    fields(a.nodes,v=>text(v,500));
}
function valid(data) {
  if(data.anatomy!==undefined && !validAnatomy(data.anatomy))return false;
  if(!Array.isArray(data.edits)||!Array.isArray(data.members)||!Array.isArray(data.models)) return false;
  if(!data.edits.every(e=>['text','link','image'].includes(e.type)&&typeof e.from==='string'&&e.from&&typeof e.to==='string'&&typeof e.scope==='string'&&
    (e.type==='text'||(e.type==='link'?safeLink(e.to):imagePath(e.to))))) return false;
  if(!data.models.every(m=>typeof m.title==='string'&&imagePath(m.url)&&m.url.endsWith('.glb')))return false;
  return data.members.every(m=>m.name?.trim()&&m.images.every(i=>imagePath(i.url))&&[m.linkedin,m.github].every(x=>!x||safeLink(x)));
}

async function handle(req,env) {
  const origin=env.STUDIO_ORIGIN, owner=env.ADMIN_EMAIL;
  if(!owner || !origin)return error('Setup required',503);
  const url = new URL(req.url), path=url.pathname, db=env.STORE;
  if(url.origin!==origin) return error('Unknown host',404);
  if(['GET','HEAD'].includes(req.method) && path==='/') return new Response(page,{headers:{'content-type':'text/html;charset=utf-8'}});
  if(path==='/robots.txt') return new Response('User-agent: *\nDisallow: /');
  if(req.method!=='POST'||req.headers.get('Origin')!==origin||req.headers.get('X-Studio')!=='1') return error('Forbidden',403);
  const length=Number(req.headers.get('Content-Length'));
  if(!length || length>(path==='/upload'?32*1024*1024:900000))return error('Invalid size',413);
  const sid=req.headers.get('Cookie')?.match(/(?:^|; )__Host-studio=([a-f0-9-]{36})(?:;|$)/)?.[1];
  const sessionKey=sid?'sessions/'+await digest(sid):null;
  const account=await get(db,'account');
  const session=sessionKey && await get(db,sessionKey);
  const signed=!!(session&&session.expires>Date.now()&&session.version===(account?.version||0));
  const client=env.GOOGLE_CLIENT_ID||'';
  if(path==='/status')return json({signed,client,setup:!account});
  if(path==='/login'){
    if(!(await env.LOGIN_LIMIT.limit({key:req.headers.get('CF-Connecting-IP')||'unknown'})).success)return error('Wait one minute and try again.',429);
    const {email,password,credential,code}=await req.json();
    const denied=()=>error('Sign-in failed. Check your account or setup code.',401);
    if(credential && client){
      try {
        const {payload}=await jwtVerify(credential,keys,{algorithms:['RS256'],issuer:['https://accounts.google.com','accounts.google.com'],audience:client,requiredClaims:['exp','iat','sub'],maxTokenAge:'5m'});
        if(payload.email!==owner||payload.email_verified!==true)return denied();
        if(!await db.put('used/'+await digest(credential),'1',{onlyIf:{etagDoesNotMatch:'*'}}))return denied();
      }catch{return denied()}
    }else{
      if(email?.trim().toLowerCase()!==owner||typeof password!=='string'||password.length<12||enc.encode(password).length>72)return denied();
      if(!account){
        const activation=await get(db,'activation');
        if(!activation||activation.expires<Date.now()||await digest(code)!==activation.hash)return denied();
        if(!await db.put('account',JSON.stringify({hash:hashSync(password,10),version:1}),{onlyIf:{etagDoesNotMatch:'*'}}))return denied();
        await db.delete('activation');
      }else if(!compareSync(password,account.hash))return denied();
    }
    const id=crypto.randomUUID();
    await db.put('sessions/'+await digest(id),JSON.stringify({version:(await get(db,'account'))?.version||0,expires:Date.now()+28800000}));
    return json({ok:true},200,sessionCookie(id,28800));
  }
  if(!signed)return error('Sign in to continue.',401);
  if(path==='/defaults')return json(await get(db,'defaults'));
  if(path==='/logout'){await db.delete(sessionKey);return json({},200,sessionCookie('',0))}
  if(path==='/upload'){
    const bytes=new Uint8Array(await req.arrayBuffer()), ext=format(bytes);
    if(!ext)return error('Use JPEG, PNG, WebP, GIF, MP4, WebM or a self-contained GLB 2.0.');
    const key='media/'+crypto.randomUUID()+'.'+ext;
    await db.put(key,bytes,{httpMetadata:{contentType:mediaTypes[ext]},customMetadata:{name:encodeURIComponent(req.headers.get('X-Name')||'upload').slice(0,200)}});
    return json({url:'/cms/'+key});
  }
  const input=await req.json();
  if(path==='/list'){
    const result=await db.list({prefix:input.history?'history/':'media/',include:['customMetadata'],cursor:input.cursor,limit:100});
    return json({items:result.objects.map(o=>({key:o.key,name:o.customMetadata?.name,date:o.uploaded,size:o.size})),cursor:result.truncated?result.cursor:null});
  }
  if(path==='/read'){
    const key=/^history\/\d+-[a-f0-9-]+$/.test(input.key)?input.key:'live';
    const item=await db.get(key);
    return json({parts,data:item?await item.json():null,etag:item?.etag||''});
  }
  if(path==='/publish'){
    if(!valid(input.data)||!input.data.gallery?.every(i=>imagePath(i.url)&&typeof i.title==='string'))return error('Check all fields, media and HTTPS links.');
    const data=JSON.stringify({...input.data,updatedAt:Date.now()});
    const prior=await db.get('live');
    if((prior?.etag||'')!==input.etag)return error('A newer version exists. Reload before publishing.',409);
    await db.put('history/'+(9999999999999-Date.now())+'-'+crypto.randomUUID(),prior?prior.body:JSON.stringify(await get(db,'defaults')));
    const saved=await db.put('live',data,{onlyIf:prior?{etagMatches:prior.etag}:{etagDoesNotMatch:'*'}});
    return saved?json({etag:saved.etag}):error('Reload the latest content before publishing.',409);
  }
  return error('Unknown request',404);
}

export default {
  async fetch(request,env) {
    let res;
    try {res=await handle(request,env)} catch {res=error('Request failed. Check the input and try again.',400)}
    res.headers.set('Cache-Control','no-store');
    res.headers.set('X-Robots-Tag','noindex, nofollow, noarchive');
    res.headers.set('X-Content-Type-Options','nosniff');
    res.headers.set('Referrer-Policy','strict-origin-when-cross-origin');
    res.headers.set('Cross-Origin-Opener-Policy','same-origin-allow-popups');
    res.headers.set('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; script-src 'self' 'unsafe-inline' https://accounts.google.com; style-src 'self' 'unsafe-inline' https://accounts.google.com; img-src 'self' https://humorphichlabs.club https://*.googleusercontent.com data:; connect-src 'self' https://accounts.google.com https://humorphichlabs.club; frame-src https://accounts.google.com https://humorphichlabs.club");
    return res;
  }
};
