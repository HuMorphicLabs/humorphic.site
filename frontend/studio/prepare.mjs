// Prepare the initial editable version from the built-in directory and portraits.
import {readFileSync,writeFileSync} from 'node:fs';
import {randomBytes,createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {runInNewContext} from 'node:vm';

const load = path=>JSON.parse(readFileSync(path,'utf8'));
const list=load('out/directory.json');
const photos=load('out/lab-members/catalogue').members;
const source=readFileSync('public/team-members.js','utf8');
const bios=runInNewContext(source.match(/window\.TEAM_CAROUSEL_MEMBERS = (\[[\s\S]*?\n\]);/)[1],{}, {timeout:1000});
const members=list.map(m=>{
 const match=photos.find(p=>p.name===m.name);
 const bio=bios.find(b=>b.name===m.name||b.cardImage===match?.images[0]?.url.split('?')[0]);
 return {...m,title:match?.title||m.designation,images:match?.images||[],bio:bio?.bio||'',linkedin:bio?.linkedin||'',github:bio?.github||''};
}).sort((a,b)=>Number(!!b.images.length)-Number(!!a.images.length));
writeFileSync(join(tmpdir(),'hp-defaults.json'),JSON.stringify({members,models:[],edits:[],gallery:[]}));
const code=randomBytes(24).toString('base64url');
writeFileSync(join(tmpdir(),'hp-activation.json'),JSON.stringify({hash:createHash('sha256').update(code).digest('hex'),expires:Date.now()+86400000}));
writeFileSync(join(tmpdir(),'HumorPHiC-setup.txt'),code,{mode:0o600,flag:'wx'});
