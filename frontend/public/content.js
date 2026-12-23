(() => {
  const editor = window.parent !== window && location.search.includes('preview=1');
  const studio = editor && document.referrer ? new URL(document.referrer).origin : '';
  const originals = new WeakMap();
  let content = {edits:[]}, selecting = false, pending = false;
  const send = data => { if (editor) parent.postMessage(data,studio); };
  const scope = el => {
    const box = el.closest('footer,nav,section,article,dialog');
    return location.pathname+' • '+(box?.id || box?.dataset.framerName || box?.tagName || 'Page');
  };
  function fields(root, callback) {
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    while(walker.nextNode()){
      const node=walker.currentNode;
      const el=node.nodeType===3?node.parentElement:node;
      if(!el || el.closest('script,style,noscript,textarea,option,svg,code,[data-studio-ignore]')) continue;
      const type=node.nodeType===3?'text':node.tagName==='IMG'?'image':node.tagName==='A'?'link':null;
      if(!type)continue;
      let value=type==='text'?node.data.trim():node.getAttribute(type==='link'?'href':'src');
      if(!value || value.startsWith('data:'))continue;
      if(type==='link')value=value.replace(location.origin,'');
      let item=originals.get(node);
      if(!item || (item.current!==value && item.from!==value)){
        item={type,scope:scope(el),from:value,current:value,srcset:el.getAttribute('srcset')};
        originals.set(node,item);
      }
      callback(node,item,value);
    }
  }
  const key=e=>JSON.stringify([e.scope,e.type,e.from]);
  function render(){
    pending=false;
    const edits=new Map((content.edits||[]).map(e=>[key(e),e.to]));
    fields(document.body,(node,item,value)=>{
      const next=edits.get(key(item))??item.from;
      if(next===value)return;
      item.current=next;
      if(item.type==='text')node.data=node.data.replace(value,()=>next);
      else if(item.type==='link')node.setAttribute('href',next);
      else {
        if(next===item.from && item.srcset)node.setAttribute('srcset',item.srcset);
        else node.removeAttribute('srcset');
        node.src=next;
      }
    });
    const gallery=document.querySelector('[data-studio-gallery]');
    if(gallery && gallery.dataset.version!==JSON.stringify(content.gallery||[])){
      gallery.dataset.version=JSON.stringify(content.gallery||[]);
      gallery.replaceChildren(...(content.gallery||[]).map(item=>{
        const fig=document.createElement('figure'),caption=document.createElement('figcaption');
        const media=document.createElement(/\.(mp4|webm)$/.test(item.url)?'video':'img');
        media.src=item.url;
        if(media.tagName==='VIDEO'){media.controls=true;media.preload='metadata'}else{media.alt=item.title;media.loading='lazy'}
        caption.textContent=item.title;
        fig.append(media,caption);return fig;
      }));
    }
  }
  function apply(data){
    if(Array.isArray(data.members)){
      const members=data.members.map(m=>{
        const title=m.title || m.designation || 'Member';
        const rank=/\bfounder\b/i.test(title) || m.isClubLead ? 0 :
          /\b(lead|leader|head|president)\b/i.test(title) || m.isTeamLead ? 1 : 2;
        return {...m,title,rank,images:m.images || [],initials:m.name.trim().split(/\s+/).slice(0,2).map(n=>n[0]).join('').toUpperCase()};
      }).sort((a,b)=>a.rank-b.rank);
      data={...data,members};
    }
    content=data;
    window.labContent=data;
    if(data.members)window.TEAM_CAROUSEL_MEMBERS=data.members.map(m=>({...m,role:m.title,cardImage:m.images[0]?.url,originalImage:m.images[0]?.url}));
    document.dispatchEvent(new CustomEvent('lab-content',{detail:data}));
    render();
  }
  async function start(){
    if(editor){
      const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(studio));
      if(Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')!=='ea4e857631fc92ea85000a30e4ac16fc1d8931967a0675a0b9c0ae463f29dcf5')return;
    }
    const observer=new MutationObserver(()=>{
      if(pending || (!editor&&!content.edits?.length))return;
      pending=true;setTimeout(render,120);
    });
    observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['src','href']});
    if(editor){
      const style=document.createElement('style');
      style.textContent='body.picking :is(a,button,p,h1,h2,h3,h4,span,img,li,div):hover:not(:has(:hover)){outline:2px solid #9742ed!important;cursor:crosshair!important}';
      document.head.append(style);
      window.addEventListener('message',event=>{
        if(event.origin!==studio||event.source!==parent||event.data?.kind!=='draft')return;
        selecting=event.data.selecting;
        document.body.classList.toggle('picking',selecting);
        apply(event.data.data);
      });
      document.addEventListener('click',event=>{
        if(!selecting)return;
        event.preventDefault();event.stopImmediatePropagation();
        render();
        const options=[];
        const add=node=>{
          const item=originals.get(node);
          if(item&&!options.some(x=>key(x)===key(item)))options.push({scope:item.scope,from:item.from,type:item.type,to:item.current});
        };
        const closest=event.target.closest('a,button')||event.target;
        add(closest);add(event.target);
        fields(closest,add);
        if(options.length)send({kind:'selection',options:options.slice(0,20)});
      },true);
      send({kind:'ready'});
    }else {
      const data=await fetch('/cms/content',{cache:'no-store'}).then(r=>r.ok?r.json():{}).catch(()=>({}));
      if(!data.members && (location.pathname.startsWith('/members') || location.pathname==='/' || location.pathname.startsWith('/humorphic'))){
        try{
          const [list,photos]=await Promise.all(['/directory.json','/lab-members/catalogue'].map(path=>fetch(path).then(r=>r.json())));
          data.members=list.map(m=>{
            const match=photos.members.find(p=>p.name===m.name);
            return {...m,title:m.isClubLead?'Founder':match?.title || m.designation,images:match?.images || []};
          });
        }catch{}
      }
      apply(data);
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
