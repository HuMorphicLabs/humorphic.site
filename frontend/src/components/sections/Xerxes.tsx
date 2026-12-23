'use client';

import { useEffect, useRef, useState } from 'react';
import { Minus, Plus, RotateCcw, Play, Box, Download } from 'lucide-react';
import styles from './Xerxes.module.css';

const parts = {
  torso:['Main body','The central frame supports the shoulder assemblies and connects the neck to the waist.'],
  front:['Front panel','The removable front panel closes the torso. Separate it to see the internal partition.'],
  back:['Back cover','This cover closes the rear opening of the main body. Rotate the model to inspect its mounting points.'],
  partition:['Partition wall','A divider inside the torso separates the upper compartment from the rest of the body.'],
  neck:['Neck mechanism','The pitch and roll joints sit above the shoulders. The upper connector provides the mounting point for a head.'],
  cover:['Top cover','This thin plate sits at the top of the neck mechanism.'],
  arms:['Shoulder drives','Servo motors, gears and support brackets connect each arm to the main body.'],
  hands:['Forearms and hands','The lower arm shells and hand pieces fit onto the arm connectors.'],
  battery:['Battery wall','This divider sits between the battery compartment and the torso.'],
  case:['Battery case','The tray below the main body provides space for the battery.'],
  waist:['Waist mechanism','The central coupling and drive gear link the upper frame to the two leg assemblies.'],
  legs:['Leg assemblies','Each leg combines servo drives and support brackets in a chain of articulated joints.'],
  feet:['Foot plates','The mirrored foot plates support the robot and connect to the lowest joints of the legs.'],
};
type Part = keyof typeof parts;
const initial = {target:0, progress:0, yaw:.49, pitch:.12, zoom:1, active:'', dirty:true};

export default function Xerxes(){
  const canvas=useRef<HTMLCanvasElement>(null);
  const state=useRef({...initial});
  const [value,setValue]=useState(0);
  const [active,select]=useState<Part>('torso');
  const [video,setVideo]=useState(false);
  const [status,setStatus]=useState('Loading Xerxes…');
  const player=useRef<HTMLVideoElement>(null);
  const update=(amount:number)=>{
    const v=Math.max(0,Math.min(100,Math.round(amount)));
    state.current.target=v/100;setValue(v);
  };
  const choose=(key:Part)=>{
    select(key);state.current.active=key;state.current.dirty=true;
  };
  useEffect(()=>{
    const el=canvas.current!;
    const s=state.current;
    let closed=false,frame=0,visible=false;
    let view:Awaited<ReturnType<typeof import('../3d/xerxes').createXerxes>>|undefined;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const resize=()=>{
      if(!view||!el.clientWidth)return;
      const scale=Math.min(devicePixelRatio,1.8);
      view.resize(Math.round(el.clientWidth*scale),Math.round(el.clientHeight*scale));
      s.dirty=true;
    };
    function paint(){
      if(closed||!visible||!view)return;
      const diff=s.target-s.progress;
      if(diff || s.dirty){
        s.progress=Math.abs(diff)<.001 || reduced.matches?s.target:s.progress+diff*.12;
        view.draw(s.progress,s.yaw,s.pitch,s.zoom,s.active);
        s.dirty=false;
      }
      frame=requestAnimationFrame(paint);
    }
    const size=new ResizeObserver(resize);
    size.observe(el);
    let started=false;
    const observe=new IntersectionObserver(async ([entry])=>{
      visible=entry.isIntersecting;
      cancelAnimationFrame(frame);
      if(!visible)return;
      if(!started){
        started=true;
        try{
          const {createXerxes}=await import('../3d/xerxes');
          const instance=await createXerxes(el);
          if(closed){instance.dispose();return}
          view=instance;resize();setStatus('');
        }catch{if(!closed){setStatus('3D unavailable. Showing the video.');setVideo(true)}return}
      }
      paint();
    },{rootMargin:'200px'});
    observe.observe(el);
    function wheel(e:WheelEvent){
      if(e.ctrlKey||!view||!e.deltaY)return;
      const delta=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?500:1);
      if((delta>0&&s.target===1)||(delta<0&&s.target===0))return;
      e.preventDefault();
      update(s.target*100+Math.sign(delta)*Math.max(1,Math.abs(delta)/7));
    }
    let drag:{x:number;y:number;yaw:number;pitch:number;start:number}|undefined;
    function down(e:PointerEvent){
      if(!e.isPrimary||!view)return;
      el.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY,yaw:s.yaw,pitch:s.pitch,start:s.target*100};
    }
    function move(e:PointerEvent){
      if(!drag||!e.isPrimary)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(e.pointerType==='touch'&&Math.abs(dy)>Math.abs(dx))update(drag.start-dy/2.5);
      else{s.yaw=drag.yaw+dx*.011;s.pitch=Math.max(-1.45,Math.min(1.45,drag.pitch+dy*.009));s.dirty=true}
    }
    function up(e:PointerEvent){
      if(!drag||!e.isPrimary)return;
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5){
        const box=el.getBoundingClientRect();
        const hit=view?.pick(2*(e.clientX-box.left)/box.width-1,1-2*(e.clientY-box.top)/box.height);
        if(hit && hit in parts)choose(hit as Part);
      }
      drag=undefined;
    }
    const cancel=()=>{drag=undefined};
    el.addEventListener('wheel',wheel,{passive:false});
    el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);
    el.addEventListener('pointerup',up);el.addEventListener('pointercancel',cancel);
    return ()=>{
      closed=true;observe.disconnect();size.disconnect();cancelAnimationFrame(frame);view?.dispose();
      el.removeEventListener('wheel',wheel);el.removeEventListener('pointerdown',down);
      el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',cancel);
    };
  },[]);
  function zoom(step:number){const s=state.current;s.zoom=Math.max(.6,Math.min(3,s.zoom+step));s.dirty=true}
  function reset(){Object.assign(state.current,initial);select('torso');setValue(0)}
  return <section id="anatomy" className={styles.section}>
    <div className={styles.title}><span>Robot anatomy</span><h2>Xerxes · Mark 1</h2>
      <p>Explore the assembly from the neck mechanism to the foot plates.</p></div>
    <div className={styles.panel}>
      <div className={styles.stage}>
        <div className={styles.top}>
          <button aria-pressed={!video} disabled={status.startsWith('3D')} onClick={()=>{player.current?.pause();setVideo(false)}}><Box size={16}/>3D view</button>
          <button aria-pressed={video} onClick={()=>{setVideo(true);player.current?.play().catch(()=>{})}}><Play size={16}/>Video</button>
          <a href="/xerxes.mp4" download aria-label="Download MP4"><Download size={18}/></a>
        </div>
        <div hidden={video} className={styles.viewport}>
          <canvas ref={canvas} aria-label="Xerxes Mark 1. Drag to rotate, scroll to separate parts." />
          {status && <p role="status">{status}</p>}
          <div className={styles.tools}>
            <button aria-label="Zoom in" onClick={()=>zoom(.2)}><Plus size={17}/></button>
            <button aria-label="Zoom out" onClick={()=>zoom(-.2)}><Minus size={17}/></button>
            <button aria-label="Reset view" onClick={reset}><RotateCcw size={17}/></button>
          </div>
        </div>
        <video hidden={!video} ref={player} src="/xerxes.mp4" controls playsInline preload="none" aria-label="Xerxes exploded view and reassembly"/>
        {!video && <div className={styles.controls}>
          <div><button onClick={()=>update(0)} aria-pressed={value===0}>Assemble</button><output>{value}%</output>
            <button onClick={()=>update(100)} aria-pressed={value===100}>Explode</button></div>
          <input type="range" aria-label="Assembly separation" min="0" max="100" value={value} onChange={e=>update(+e.target.value)}/>
          <small>Drag to rotate · Scroll or swipe up to separate · Tap a part to inspect</small>
        </div>}
      </div>
      <aside>
        <small>Assembly guide</small>
        <div className={styles.description} aria-live="polite"><h3>{parts[active][0]}</h3><p>{parts[active][1]}</p></div>
        <div className={styles.parts}>{(Object.keys(parts) as Part[]).map(key=>
          <button key={key} aria-pressed={active===key} onClick={()=>{choose(key);if(status.startsWith('3D'))return;player.current?.pause();setVideo(false);if(value<45)update(100)}}>{parts[key][0]}</button>)}</div>
      </aside>
    </div>
  </section>
}
