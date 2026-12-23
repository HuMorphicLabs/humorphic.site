'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Github, Linkedin, X } from 'lucide-react';
import styles from './members.module.css';

type Member = {
  id:string; name:string; initials:string; rank:number; title:string; teams:string[];
  bio?:string; linkedin?:string; github?:string; images:{url:string}[];
};
const groups=['Founder','Team leaders','Members'];
const url=(m:Member)=>'/members?id='+encodeURIComponent(m.id);

function Portrait({member:m}:{member:Member}){
  const ref=useRef<HTMLAnchorElement>(null);
  const [photo,setPhoto]=useState(0);
  const count=m.images.length;
  useEffect(()=>{
    if(count<2)return;
    let seen=false;
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      if(seen)setPhoto(i=>(i+1+Math.floor(Math.random()*(count-1)))%count);
      seen=true;
    });
    observer.observe(ref.current!);
    return ()=>observer.disconnect();
  },[count]);
  return <a ref={ref} className={styles.card} href={url(m)}>
    <div className={styles.portrait}>{m.images[photo] ?
      <img loading="lazy" src={m.images[photo].url} alt=""/> : m.initials}</div>
    <div><strong>{m.name}</strong><p>{m.title}</p></div><ArrowRight size={20}/>
  </a>;
}

function Album({member:m}:{member:Member}){
  const dialog=useRef<HTMLDialogElement>(null);
  const [index,setIndex]=useState(0);
  const count=m.images.length;
  const step=(delta:number)=>setIndex(i=>(i+delta+count)%count);
  if(!count)return <div className={styles.monogram} aria-hidden="true">{m.initials}</div>;
  return <div className={styles.album}>
    {m.images.map(({url},i)=><button key={i} aria-label={`Enlarge photo ${i+1}`}
      onClick={()=>{setIndex(i);dialog.current?.showModal()}}>
      <img src={url} alt={`${m.name}, photo ${i+1}`} loading={i<4?'eager':'lazy'}/>
    </button>)}
    <dialog ref={dialog} aria-label={m.name+' photos'} onKeyDown={e=>{
      if(e.key==='ArrowLeft')step(-1);
      if(e.key==='ArrowRight')step(1);
    }}>
      <img src={m.images[index]?.url} alt={m.name}/>
      <div className={styles.actions}>
        {count>1 && <><button aria-label="Previous photo" onClick={()=>step(-1)}><ArrowLeft/></button>
        <span>{index+1} / {count}</span>
        <button aria-label="Next photo" onClick={()=>step(1)}><ArrowRight/></button></>}
        <button aria-label="Close photos" onClick={()=>dialog.current?.close()}><X/></button>
      </div>
    </dialog>
  </div>;
}

export default function Members(){
  const [members,setMembers]=useState<Member[]>();
  const [id,setId]=useState<string|null>(null);
  useEffect(()=>{
    const sync=()=>{
      const data=(window as Window & {labContent?:{members?:Member[]}}).labContent;
      if(!data)return;
      const key=new URLSearchParams(location.search).get('id');
      setId(key);setMembers(data.members || []);
      document.title=(data.members?.find(m=>m.id===key)?.name || 'Member directory')+' | HumorPHiC labs';
    };
    sync();document.addEventListener('lab-content',sync);
    return ()=>document.removeEventListener('lab-content',sync);
  },[]);
  if(!members)return <div className={styles.root} role="status">Loading profiles…</div>;
  const index=members.findIndex(m=>m.id===id);
  const m=members[index];
  const prev=members[(index-1+members.length)%members.length],next=members[(index+1)%members.length];
  return <div className={styles.root} data-studio-ignore="">
    <a className={styles.back} href={id?'/members':'/'}><ArrowLeft size={18}/>{id?'All members':'Home'}</a>
    {m ? <>
      <article className={styles.profile}>
        <Album member={m}/>
        <div className={styles.info}>
          <small>{['Founder','Team leader','Member'][m.rank]}</small>
          <h1>{m.name}</h1>
          {!['founder','team leader','member','team member'].includes(m.title.toLowerCase()) && <h2>{m.title}</h2>}
          {m.bio?.trim() && <p>{m.bio}</p>}
          {!!m.teams?.length && <div className={styles.teams}>{m.teams.map(t=><span key={t}>{t}</span>)}</div>}
          <div className={styles.actions}>
            {m.linkedin && <a href={m.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin size={19}/>LinkedIn</a>}
            {m.github && <a href={m.github} target="_blank" rel="noopener noreferrer"><Github size={19}/>GitHub</a>}
          </div>
        </div>
      </article>
      {members.length>1 && <nav className={styles.pager} aria-label="Other profiles">
        <a href={url(prev)}><ArrowLeft/>{prev.name}</a><a href={url(next)}>{next.name}<ArrowRight/></a>
      </nav>}
    </> : <>
      <h1>{id?'Profile unavailable':'Meet the team'}</h1>
      {!members.length && <p>No profiles available right now.</p>}
      {groups.map((label,rank)=>{
        const team=members.filter(person=>person.rank===rank);
        return team.length>0 && <section key={label}><h2>{label}</h2>
          <div className={styles.grid}>{team.map(person=><Portrait key={person.id} member={person}/>)}</div>
        </section>;
      })}
    </>}
  </div>;
}
