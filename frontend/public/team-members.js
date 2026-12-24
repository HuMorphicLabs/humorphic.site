// Seed biographies used by studio/prepare.mjs. Live profiles come from Studio.
window.TEAM_CAROUSEL_MEMBERS = [
  {
    id: 'akshansh',
    cardImage: '/lab-members/media/Akshansh/Akshansh%201.jpeg',
    originalImage: '/team/original/akshansh.jpg',
    name: 'Akshansh Tamrakar',
    role: 'Club Founder/president',
    bio: 'Leading team coordination, task allocation, and full-system hardware/software integration for the Humorphic humanoid robot.',
    linkedin: '',
    github: '',
  },
  {
    id: 'juned',
    cardImage: '/lab-members/media/Junaid/Junaid%201.png',
    originalImage: '/team/original/juned.jpg',
    name: 'Juned Khan',
    role: 'Team Lead - Stimulation & Virtual Testing',
    bio: 'Overseeing virtual robot simulation, motor movement verification, and kinematics validation before physical deployment.',
    linkedin: '',
    github: '',
  },
  {
    id: 'sachin',
    cardImage: '/lab-members/media/Sachin/Sachin%201.png',
    originalImage: '/team/original/sachin.jpg',
    name: 'Sachin Vishwakarma',
    role: 'Team Lead - Artificial Intelligence (AI)',
    bio: 'Directing AI research, autonomous perception pipelines, and intelligent behavior integration for the robotics platform.',
    linkedin: '',
    github: '',
  },
  {
    id: 'pavan',
    cardImage: '/lab-members/media/Pavan/Pavan%201.png',
    originalImage: '/team/original/pavan.jpg',
    name: 'Pavan Sen',
    role: 'Stimulation & Virtual Testing',
    bio: 'Validating joint trajectories, actuator response, and virtual testing scenarios inside the Humorphic Lab simulation stack.',
    linkedin: '',
    github: '',
  },
  {
    id: 'rahul',
    cardImage: '/lab-members/media/Rahul/Rahul%201.png',
    originalImage: '/team/original/rahul.jpg',
    name: 'Rahul Tamrakar',
    role: 'Media & Communication',
    bio: 'Documenting hardware milestones, benchtop tests, and visual storytelling for HumorPHiC labs.',
    linkedin: '',
    github: '',
  },
  {
    id: 'rishi',
    cardImage: '/lab-members/media/Rishi/Rishi%201.png',
    originalImage: '/team/original/rishi.jpg',
    name: 'Rishi Vishwakarma',
    role: 'Artificial Intelligence (AI)',
    bio: 'Building and testing AI software modules and perception workflows for autonomous humanoid operation.',
    linkedin: '',
    github: '',
  },
  {
    id: 'Rama',
    cardImage: '/lab-members/media/Rama/Rama%201.png',
    originalImage: '/team/original/Rama.jpg',
    name: 'Rama Vishwakarma',
    role: 'Artificial Intelligence (AI)',
    bio: 'Building and testing AI software modules and perception workflows for autonomous humanoid operation.',
    linkedin: '',
    github: '',
  },
  {
    id: 'Priyangi',
    cardImage: '/lab-members/media/Priyangi/Priyangi%201.png',
    originalImage: '/team/original/Priyangi.jpg',
    name: 'Priyangi Soni',
    role: 'Artificial Intelligence (AI)',
    bio: 'Building and testing AI software modules and perception workflows for autonomous humanoid operation.',
    linkedin: '',
    github: '',
  },
];

// Keep one persistent card per person. Only the portrait changes on a return visit.
// Sample the visible crop beneath the caption, including object-position: 50% 20%.
function matchCaption(link) {
  const image=link.querySelector('img');
  const caption=link.querySelector('.mc-info');
  const w=link.clientWidth,h=link.clientHeight;
  if(!image?.naturalWidth || !w || !h || image.hidden)return;
  const scale=Math.max(w/image.naturalWidth,h/image.naturalHeight);
  const canvas=document.createElement('canvas');
  canvas.width=24;canvas.height=8;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  ctx.drawImage(image,
    (caption.offsetLeft+(image.naturalWidth*scale-w)*.5)/scale,
    (caption.offsetTop+(image.naturalHeight*scale-h)*.2)/scale,
    caption.offsetWidth/scale,caption.offsetHeight/scale,0,0,24,8);
  const pixels=ctx.getImageData(0,0,24,8).data;
  let dark=0;
  for(let i=0;i<pixels.length;i+=4){
    if(pixels[i+3]>128 && .213*pixels[i]+.715*pixels[i+1]+.072*pixels[i+2]<145)dark++;
  }
  caption.classList.toggle('mc-light',dark>pixels.length/8);
}

class LabCatalogue extends HTMLElement {
  connectedCallback() {
    this.dataset.studioIgnore = '';
    this.index = 0;
    this.refresh = () => {
      const members = window.labContent?.members;
      if (!members || this.members === members) return;
      this.members = members;
      this.index = 0;
      this.innerHTML = '<div class="mc-stage"></div><div class="mc-nav"><button aria-label="Previous member"></button><button aria-label="Next member"></button></div>';
      this.sizes?.disconnect();
      this.sizes=new ResizeObserver(entries=>entries.forEach(entry=>matchCaption(entry.target)));
      const stage = this.querySelector('.mc-stage');
      this.cards = members.map(member => {
        const link = document.createElement('a');
        link.setAttribute('aria-label','View profile for '+member.name);
        link.href = '/members?id=' + encodeURIComponent(member.id);
        link.innerHTML = '<span class="mc-initials"></span><div class="mc-info"><strong></strong><span></span></div>';
        link.querySelector('.mc-initials').textContent = member.initials;
        link.querySelector('strong').textContent = member.name;
        link.querySelector('.mc-info span').textContent = member.title;
        const urls = [...new Set(member.images.map(photo=>photo.url))];
        let last = 0, seen = false;
        const img = document.createElement('img');
        img.alt = '';
        img.onload = () => matchCaption(link);
        img.onerror = () => {
          img.hidden=true;
          link.querySelector('.mc-info').classList.remove('mc-light');
        };
        if (urls.length) {
          img.src = urls[0];
          link.prepend(img);
        }
        stage.append(link);
        if(urls.length)this.sizes.observe(link);
        return {link,visit(){
          if (seen && urls.length>1) {
            last = (last+1+Math.floor(Math.random()*(urls.length-1)))%urls.length;
            img.hidden=false;
            img.src=urls[last];
          }
          seen=true;
        }};
      });
      this.querySelectorAll('button').forEach((btn,i)=>{
        btn.hidden = members.length < 2;
        btn.innerHTML='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>';
        btn.onclick = () => this.step(i ? 1 : -1);
      });
      this.paint();
    };
    this.onkeydown = e => {
      if(['ArrowRight','ArrowLeft'].includes(e.key)){
        e.preventDefault();
        this.step(e.key==='ArrowRight'?1:-1);
        if(e.target.closest('.mc-stage'))this.cards[this.index].link.focus({preventScroll:true});
      }
    };
    let start;
    this.onpointerdown = e => {start=[e.clientX,e.clientY]};
    this.onpointerup = e => {
      if(!start)return;
      const dx=e.clientX-start[0];
      if(Math.abs(dx)>Math.max(45,Math.abs(e.clientY-start[1]))){
        this.step(dx<0?1:-1);
        this.addEventListener('click',stop,{capture:true,once:true});
        setTimeout(()=>this.removeEventListener('click',stop,true),350);
      }
      start=null;
    };
    function stop(e){e.preventDefault()}
    this.onpointercancel=()=>{start=null};
    this.observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting && !this.visible)this.cards?.[this.index]?.visit();
      this.visible=entry.isIntersecting;
      this.schedule();
    });
    this.observer.observe(this);
    document.addEventListener('lab-content',this.refresh);
    this.refresh();
  }
  schedule(){
    clearTimeout(this.timer);
    if(!this.visible)return;
    this.timer=setTimeout(()=>{
      const paused=document.hidden || this.matches(':has(:focus-visible)') ||
        matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(paused || !this.cards || this.cards.length<2)this.schedule();
      else this.step(1);
    },6000);
  }
  step(dir){
    this.schedule();
    const count=this.cards?.length;
    if(!count || count<2)return;
    this.index=(this.index+dir+count)%count;
    this.paint();
  }
  paint(){
    const count=this.cards.length;
    this.cards.forEach(({link,visit},i)=>{
      let d=(i-this.index+count)%count;
      if(d>count/2)d-=count;
      // Keep the next cards mounted so they can glide in from both edges.
      link.toggleAttribute('data-away',Math.abs(d)>2);
      link.inert=Math.abs(d)>2;
      d=Math.max(-3,Math.min(3,d));
      link.tabIndex=d===0?0:-1;
      link.style.setProperty('--slot',d);
      link.style.setProperty('--depth',Math.abs(d));
      link.setAttribute('aria-current',String(!d));
      if(!d && this.visible)visit();
    });
  }
  disconnectedCallback(){
    clearTimeout(this.timer);
    this.observer.disconnect();
    this.sizes?.disconnect();
    this.visible=false;
    document.removeEventListener('lab-content',this.refresh);
  }
}
customElements.define('lab-catalogue',LabCatalogue);
