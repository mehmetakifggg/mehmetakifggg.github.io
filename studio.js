(function studio(){
const $=id=>document.getElementById(id);
const works=PROJECTS.flatMap(p=>p.images.map(item=>({...item,p})));
const pick=['afis-macbeth','too-simple','yasam-eriyor','drtusiyer-kapak','arka-bahce','afis-cat-on-mars','ill-miqella','kapak-corp','nat-nar','afis-cam-tipografi','afis-gozler','cowboy-bebop','ill-wukong','afis-evo-gospoda','kapak-biz-sen-ben'];
const featured=pick.map(key=>works.find(w=>w.img===key)).filter(Boolean);
const src=w=>'img/'+w.img+'.webp';
// Only the gallery uses responsive sources. Inspection always uses the original.
const previews={"drtusiyer-kapak":640,"drtusiyer-mobil":640,"drtusiyer-panel":900,"too-simple":650,"yasam-eriyor":650,"afis-walle": 600, "afis-pastirma": 643, "etut-manga-2": 900, "afis-evo-gospoda": 630, "kapak-turk-edebiyati": 900, "cowboy-bebop": 900, "web-1": 900, "nat-uzum": 900, "nat-nar": 636, "ill-wukong": 589, "afis-seninle": 630, "web-3": 900, "kapak-her-1": 900, "kapak-biz-sen-ben": 900, "etut-manga-1": 506, "arka-bahce-alt": 900, "ill-instagram": 900, "web-4": 900, "afis-macbeth": 636, "afis-cat-on-mars": 630, "cowboy-bebop-cd": 900, "afis-distorsiyon": 630, "kapak-corp": 900, "kapak-her-2": 900, "ill-miqella": 900, "arka-bahce": 900, "afis-gozler": 630, "web-2": 900, "nat-elma": 636, "ill-kesis-pixel": 1280, "nat-limon": 900, "nat-patlican": 900};
function gallerySource(image,w,slot){
  const small=previews[w.img],full=SIZES[w.img][0];
  if(small && small<full){
    image.sizes=slot;
    image.srcset='img/'+w.img+'_k.webp '+small+'w, '+src(w)+' '+full+'w';
  }
  image.src=src(w);
}
let lang='tr' ,group='all',list=works;
const t=(tr,en)=>lang==='tr'?tr:en;
const local=v=>typeof v==='string'?v:v[lang];
const pad=n=>String(n).padStart(2,'0');
const wrap=(i,n)=>(i%n+n)%n;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const easing='cubic-bezier(.18,.8,.22,1)';
function transition(node,from,duration,delay=0){
  if(motion.matches||!node.animate)return;
  node.getAnimations().filter(a=>a.id==='reveal').forEach(a=>a.cancel());
  return node.animate([from,{opacity:1,transform:'none'}],
    {id:'reveal',duration,delay,easing,fill:'backwards'});
}
const reveals='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  let order=0;
  for(const entry of entries){
    if(!entry.isIntersecting)continue;
    reveals.unobserve(entry.target);
    // Skip the entrance if the image is still decoding during a fast scroll.
    if(!entry.target.complete || !entry.target.naturalWidth)continue;
    const mobile=innerWidth<=760;
    transition(entry.target,{opacity:mobile ? .6 : .24,transform:mobile?'none':'translateY(18px)'},
      mobile?190:380,Math.min(order++,2)*(mobile?20:45));
  }
},{rootMargin:'0px 0px 30px'}):null;
const stage=$('stage'), viewer=$('viewer'), surface=$('surface'), art=$('art');
const size=featured.length;
let focus=0,phase=motion.matches?0:-1.6,raf=0,last=0,hold=null;
const slides=featured.map((w,i)=>{
  const b=document.createElement('button');
  b.className='print';
  const img=new Image();
  img.alt='';img.draggable=false;
  img.fetchPriority=i===0?'high':'low';
  img.decoding="async";
  b.append(img);stage.append(b);
  return b;
});
const compact=matchMedia('(max-width:760px)');
const ticks=slides.map(()=> $('ticks').appendChild(document.createElement('i')));
let pitch=1,stageHeight=0,depth=0;
function measureStage(){
  const width=stage.clientWidth,h=stage.clientHeight,phone=width<=760;
  pitch=width*(phone ? .57 : .244);
  stageHeight=h;stageWidth=width;
  depth=width*(phone ? .24 : .13);
  slides.forEach((b,i)=>{
    const [x,y]=SIZES[featured[i].img];
    const height=Math.min(h,width*(phone ? .62 : .29)*y/x);
    b.style.width=height*x/y+'px';
    b.firstElementChild.sizes=Math.ceil(height*x/y)+'px';
    b.style.height=height+'px';
    b.dataset.ratio=h/height;
  });
}
function renderStage(){
  const h=stageHeight;
  slides.forEach((b,i)=>{
    const d=wrap(i-phase+size/2,size)-size/2, a=Math.abs(d);
    const hidden=a>(compact.matches?2.35:3.6);
    if(b.hidden!==hidden)b.hidden=hidden;
    if(hidden)return;
    const image=b.firstElementChild;
    if(!image.hasAttribute('src'))gallerySource(image,featured[i],image.sizes);
    const near=Math.min(1,a);
    const scale=Math.min(1,Number(b.dataset.ratio)*(1-.1*near));
    const angle=-Math.sign(d)*(near*37+Math.max(0,a-1)*9);
    b.style.transform=`translate(-50%,-50%) translate3d(${pitch*d}px,${h*(.015*a-.035*a*a)}px,${-depth*a}px) rotateY(${angle}deg) rotateZ(${d*4}deg) scale(${scale})`;
    b.style.opacity=Math.max(0,1-.09*a-Math.max(0,a-2.6)*.77);
  });
}
function tick(now){
  if(hold){renderStage();raf=0;return}
  phase+=(focus-phase)*(1-Math.exp(-Math.min(60,now-last)/112));
  last=now;
  if(Math.abs(phase-focus)<.001)phase=focus;
  renderStage();
  raf=phase===focus?0:requestAnimationFrame(tick);
}
function go(n){
  focus=Math.round(n);
  const idx=wrap(focus,size),w=featured[idx];
  slides.forEach((b,i)=>{
    b.tabIndex=i===idx?0:-1;
    b.setAttribute('aria-label',local(featured[i].cap));
  });
  const k=document.createElement('small');
  k.textContent=pad(idx+1)+' / '+size;
  const changed=$('feature').dataset.slide!==String(idx);
  if(changed)ticks.forEach((tick,i)=>tick.classList.toggle('active',i===idx));
  $('feature').dataset.slide=idx;
  $('feature').replaceChildren(k,labelFor(w).split(' — ')[0]);
  if(changed)transition($('feature'),{opacity:.3,transform:'translateY(7px)'},240);
  if(motion.matches){phase=focus;renderStage()}
  else if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}
}
function showFeature(){
  const i=wrap(focus,size);
  const current=featured[i];
  if(current.p.slug==='drtusiyer'){
    const projectWorks=works.filter(w=>w.p===current.p);
    openArt(projectWorks,projectWorks.indexOf(current),slides[i].firstElementChild);
    return;
  }
  openArt(featured,i,slides[i].firstElementChild);
}
$('feature').onclick=showFeature;
stage.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  cancelAnimationFrame(raf);raf=0;
  hold={id:e.pointerId,x:e.clientX,y:e.clientY,phase,time:e.timeStamp,button:e.target.closest('button')};
  stage.setPointerCapture(e.pointerId);
};
stage.onpointermove=e=>{
  if(!hold||hold.id!==e.pointerId)return;
  const dx=e.clientX-hold.x;
  if(!hold.moved){
    const dy=e.clientY-hold.y;
    if(Math.max(Math.abs(dx),Math.abs(dy))<=7)return;
    if(e.pointerType==='touch'&&Math.abs(dy)>Math.abs(dx)){
      hold=null;go(focus);return;
    }
    hold.moved=true;
  }
  if(hold.moved){
    phase=hold.phase-dx/pitch;
    if(!raf)raf=requestAnimationFrame(tick);
  }
};
stage.onpointercancel=()=>{hold=null;go(focus)};
stage.onpointerup=e=>{
  if(!hold||hold.id!==e.pointerId)return;
  const a=hold;hold=null;
  if(a.moved){
    const speed=(a.x-e.clientX)/Math.max(80,e.timeStamp-a.time);
    go(phase+Math.max(-.7,Math.min(.7,speed*.65)));
  }else if(e.pointerType==='touch'&&Math.abs(e.clientY-a.y)>10){
    go(focus);
  }else if(a.button===slides[wrap(focus,size)]){
    go(focus);showFeature();
  }else go(focus+(a.x<stage.clientWidth/2?-1:1));
};
stage.onclick=e=>{if(e.detail===0&&e.target.closest('button'))showFeature()};
$('show').onclick=e=>{
  if(!e.target.closest('#stage,button,a')&&!window.getSelection().toString())go(focus+(e.clientX<innerWidth/2?-1:1));
};
// A short, tapered stroke, drawn with reusable segments behind the prints.
const strokes=Array.from({length:10},()=>{
  const el=document.createElement('i');
  $('trail').append(el);
  return el;
});
let penFrame=0,point=null;
const history=[];
function hideLight(){
  cancelAnimationFrame(penFrame);
  penFrame=0;history.length=0;point=null;
  strokes.forEach(s=>s.style.opacity=0);
}
function drawStroke(now){
  penFrame=0;
  if(point){history.unshift({...point,time:now});point=null}
  history.length=Math.min(history.length,strokes.length+1);
  while(history.length&&now-history.at(-1).time>170)history.pop();
  strokes.forEach((s,i)=>{
    const a=history[i],b=history[i+1];
    if(!b){s.style.opacity=0;return}
    const dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy);
    const fade=1-(now-b.time)/170;
    s.style.opacity=d>120?0:fade*.9;
    s.style.transform='translate3d('+b.x+'px,'+(b.y-2)+'px,0) rotate('+Math.atan2(dy,dx)+'rad) scale('+(d+.45)+','+fade*.85+')';
  });
  if(history.length)penFrame=requestAnimationFrame(drawStroke);
}
window.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||motion.matches||viewer.open||portraitView.open||hold)return;
  point={x:e.clientX,y:e.clientY};
  if(!penFrame)penFrame=requestAnimationFrame(drawStroke);
},{passive:true});
document.documentElement.addEventListener('pointerleave',hideLight);
window.addEventListener('blur',hideLight);
stage.addEventListener('pointerdown',hideLight);
const wall=$('wall'),jump=$('project-jump'),strip=$('strip');
const tiles=new Map();
let lastPick=null;
function labelFor(w){
  if(w.note)return local(w.cap);
  const project=local(w.p.title);
  if(w.img===w.p.cover && w.p.images.length===2)return project;
  return local(w.cap);
}
function makeTile(w){
  const button=document.createElement('button'),image=new Image();
  const text=document.createElement('span'),year=document.createElement('small');
  const [width,height]=SIZES[w.img];
  button.className='tile'+(width/height>1.45?' wide':'');
  image.width=width;image.height=height;image.loading='lazy';image.decoding='async';image.alt='';
  gallerySource(image,w,width/height>1.45?'(max-width:760px) 94vw, 62vw':'(max-width:760px) 45vw, 30vw');
  year.textContent=w.p.year;
  text.append(labelFor(w),year);
  button.append(image,text);
  button.onclick=()=>openArt(list,list.indexOf(w),image);
  wall.append(button);
  tiles.set(w,button);
  if(!motion.matches)reveals?.observe(image);
  if(w.p.video&&w.img===w.p.cover){
    const fig=document.createElement('figure'),video=document.createElement('video');
    fig.className='tile';video.controls=true;video.playsInline=true;video.preload='none';
    video.poster=previews[w.img]?'img/'+w.img+'_k.webp':src(w);video.src='img/'+w.p.video;
    const cap=document.createElement('figcaption');
    cap.textContent=local(w.p.title)+' · '+t('Hareketli kapak','Motion cover');
    fig.append(video,cap);wall.append(fig);
    button.media=fig;
  }
}
function filterWorks(animate=true){
  list=works.filter(w=>(group==='all'||w.p.group===group)&&(!jump.value||w.p.slug===jump.value));
  for(const [w,tile] of tiles){
    const off=!list.includes(w);
    tile.hidden=off;
    if(tile.media){
      tile.media.hidden=off;
      if(off)tile.media.querySelector('video').pause();
    }
  }
  $('total').textContent=pad(list.length)+t(' eser',' works');
  if(animate)list.slice(0,3).forEach((w,i)=>{
    const image=tiles.get(w).firstElementChild;
    if(image.complete)transition(image,{opacity:.55,transform:'translateY(8px)'},210,i*36);
  });
}
function selectGroup(key,animate=true){
  group=key;
  for(const b of $('filters').children)b.setAttribute('aria-pressed',b.dataset.key===key);
  jump.replaceChildren(new Option(t('Tüm projeler','All projects'),''));
  for(const p of PROJECTS){
    if(group==='all'||group===p.group)jump.add(new Option(local(p.title),p.slug));
  }
  jump.value='';
  filterWorks(animate);
}
jump.onchange=()=>{
  const pinned=$('filters').getBoundingClientRect().bottom<0;
  filterWorks(!pinned);
  if(pinned)$('archive').scrollIntoView({behavior:'instant'});
};
$('discover').onclick=()=>{
  const candidates=list.filter(w=>w!==lastPick);
  lastPick=candidates[Math.floor(Math.random()*candidates.length)]||list[0];
  openArt(list,list.indexOf(lastPick));
};
function archive(){
  const previousProject=jump.value;
  $('filters').replaceChildren();
  $('filters').ariaLabel=t('Kategoriler','Categories');
  const discover=$('discover').querySelector('span');
  discover.textContent=t('Rastgele keşfet','Surprise me');
  discover.dataset.short=t('Keşfet','Explore');
  $('discover').ariaLabel=discover.textContent;
  jump.ariaLabel=t('Projeye göre filtrele','Filter by project');
  strip.ariaLabel=t('Diğer eserler','Other works');
  for(const [key,name] of Object.entries({all:t('Tümü','All'),grafik:t('Grafik','Graphic'),cizim:t('Çizim','Drawing'),ekstra:t('Dijital','Digital')})){
    const b=document.createElement('button'),sup=document.createElement('sup');
    sup.textContent=pad(works.filter(w=>key==='all'||w.p.group===key).length);
    b.append(name,sup);b.dataset.key=key;
    b.onclick=()=>selectGroup(key);
    $('filters').append(b);
  }
  reveals?.disconnect();
  tiles.clear();wall.replaceChildren();
  works.forEach(makeTile);
  selectGroup(group,false);
  if(previousProject){
    jump.value=previousProject;
    filterWorks(false);
  }
}

function buildStrip(){
  strip.replaceChildren();
  thumbs.hidden=sequence.length<2;
  setStrip(!thumbs.hidden&&sequence!==featured);
  if(thumbs.hidden)return;
  sequence.forEach((w,i)=>{
    const b=document.createElement('button'),img=new Image();
    b.ariaLabel=labelFor(w);
    img.alt='';img.loading='lazy';img.decoding='async';img.draggable=false;
    img.src=previews[w.img]?'img/'+w.img+'_k.webp':src(w);
    b.append(img);
    b.onclick=()=>{if(i!==index)move(i-index)};
    strip.append(b);
  });
}
function syncStrip(step){
  if(strip.hidden)return;
  const active=strip.children[index];
  strip.querySelector('[aria-current]')?.removeAttribute('aria-current');
  active.setAttribute('aria-current','true');
  strip.scrollTo({left:active.offsetLeft+(active.offsetWidth-strip.clientWidth)/2,
    behavior:step&&!motion.matches?'smooth':'instant'});
}
let sequence=[],index=0,zoom=1,dx=0,dy=0,start=null;
const touches=new Map();
const magnify=$('magnify'),thumbs=$('thumbnails'),notes=$('notes');
let bounds,frame=0;
function renderZoom(){
  frame=0;
  if(!viewer.open||!bounds)return;
  const {width,height,sw,sh}=bounds;
  const clamp=(n,r)=>Math.max(-r,Math.min(r,n));
  dx=clamp(dx,Math.max(0,(width*zoom-sw)/2));
  dy=clamp(dy,Math.max(0,(height*zoom-sh)/2));
  art.style.transform='translate('+dx+'px,'+dy+'px) scale('+zoom+')';
  art.style.cursor=zoom>1?'grab':'pointer';
  const percent=Math.round(zoom*100);
  if($('reset').textContent!==percent+'%'){
    $('reset').textContent=percent+'%';
    magnify.value=percent;
    magnify.style.setProperty('--fill',(percent-100)/4+'%');
  }
  $('minus').disabled=zoom===1;
  $('plus').disabled=zoom===5;
}
function queueZoom(){
  if(!frame)frame=requestAnimationFrame(renderZoom);
}
function fit(){
  if(!viewer.open)return;
  const [w,h]=SIZES[sequence[index].img];
  const box=surface.getBoundingClientRect(),sw=box.width,sh=box.height;
  const factor=Math.min(sw*.86/w,sh*.98/h);
  const width=w*factor,height=h*factor;
  bounds={width,height,sw,sh,cx:box.left+sw/2,cy:box.top+sh/2};
  art.style.width=width+'px';art.style.height=height+'px';
  cancelAnimationFrame(frame);renderZoom();
}
function scale(n,x=bounds.cx,y=bounds.cy){
  cancelEntry();
  const next=Math.max(1,Math.min(5,n));
  const ratio=next/zoom;
  dx=dx*ratio+(x-bounds.cx)*(1-ratio);
  dy=dy*ratio+(y-bounds.cy)*(1-ratio);
  zoom=next;
  queueZoom();
}
magnify.oninput=()=>scale(Number(magnify.value)/100);
magnify.onkeydown=e=>e.stopPropagation();
function resizeView(change){
  cancelEntry();
  const from=viewer.open&&zoom===1?art.getBoundingClientRect():null;
  change();
  fit();
  if(!from?.width||motion.matches)return;
  const to=art.getBoundingClientRect();
  const x=from.left+from.width/2-to.left-to.width/2;
  const y=from.top+from.height/2-to.top-to.height/2;
  entryMotion=transition(art,{transform:'translate('+x+'px,'+y+'px) scale('+from.width/to.width+')',opacity:1},240);
}
function sheet(big){
  viewer.classList.toggle('expanded',big);
  $('sheet').setAttribute('aria-expanded',big);
  $('sheet').ariaLabel=big?t('Paneli küçült','Collapse panel'):t('Paneli genişlet','Expand panel');
}
const handle=$('sheet');
let pull=null,dragged=false;
handle.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  dragged=false;
  pull={id:e.pointerId,y:e.clientY};
  handle.setPointerCapture(e.pointerId);
};
handle.onpointercancel=()=>{pull=null};
handle.onpointerup=e=>{
  if(pull?.id!==e.pointerId)return;
  const delta=e.clientY-pull.y;
  pull=null;
  if(Math.abs(delta)<20)return;
  dragged=true;
  if(delta>0&&!viewer.classList.contains('expanded'))panel(false);
  else resizeView(()=>sheet(delta<0));
};
handle.onclick=e=>{
  if(!dragged||e.detail===0)resizeView(()=>sheet(!viewer.classList.contains('expanded')));
};
function panel(open){
  resizeView(()=>{
    sheet(false);
    $('details').hidden=!open;
    $('info').setAttribute('aria-expanded',open);
    $('info').querySelector('b').textContent=t('Bilgi','Info');
    $('info').ariaLabel=open?t('Bilgiyi kapat','Hide info'):t('Eser bilgisi','Artwork info');
  });
}
function setStrip(visible){
  strip.hidden=!visible;
  thumbs.setAttribute('aria-expanded',visible);
  thumbs.title=visible?t('Önizlemeleri gizle','Hide thumbnails'):t('Önizlemeleri göster','Show thumbnails');
  thumbs.ariaLabel=thumbs.title;
}
thumbs.onclick=()=>{
  resizeView(()=>setStrip(strip.hidden));
  syncStrip(0);
};
function artworkNote(w){
  if(w.note)return local(w.note);
  const notes={
    'afis-macbeth':t('William Shakespeare’in Macbeth oyunu için tiyatro afişi. Açık mavi zemindeki kırmızı el izleri bir kurukafa oluşturuyor. Eğik başlık, alttaki koyu alana doğru uzanıyor.','Theatre poster for William Shakespeare’s Macbeth. Red handprints form a skull against pale blue, with the slanted title extending into the darker area below.'),
    'ill-wukong':t('Wukong’un siyah beyaz portresinde yüz sola dönük. Saç ve kürkteki ince beyaz çizgiler, koyu zırhın kıvrımlarından ayrılıyor.','In this monochrome portrait, Wukong faces left. Fine white strokes in the hair and fur stand out against the curves of the dark armour.'),
    'cowboy-bebop':t('Cowboy Bebop film müzikleri için hareketli kapak. Şeffaf CD kutusunun içinde, siyah zemindeki kırmızı profil ile üstteki geniş beyaz şerit karşı karşıya geliyor.','Motion cover for the Cowboy Bebop soundtrack. Inside a transparent CD case, a red profile on black contrasts with a wide white strip above.'),
    'arka-bahce':t('Decoy ve Ally GD için hazırlanan single kapağında çiçeklerle dolu barok bir natürmort, bordo çerçeve ve beyaz tipografiyle birleşiyor.','The single cover for Decoy and Ally GD combines a floral Baroque still life with a burgundy border and bold white lettering.')
  };
  return notes[w.img] || local(w.p.lead);
}
let entryMotion;
function cancelEntry(){
  entryMotion?.cancel();
  entryMotion=null;
}
function paint(origin,step=0){
  cancelEntry();
  const w=sequence[index],p=w.p,dict=I18N[lang],details=$('details');
  zoom=1;dx=dy=0;
  art.style.backgroundImage=origin?.src?'url("'+origin.src+'")':'';
  art.onload=art.onerror=()=>{art.style.backgroundImage=''};
  art.alt=local(w.cap);art.src=src(w);art.style.imageRendering=w.pixel?'pixelated':'auto';
  $('caption').textContent=local(w.cap);
  $('counter').textContent=pad(index+1)+' / '+pad(sequence.length);
  $('series').textContent=local(p.title);
  notes.replaceChildren();
  function line(tag,value){
    const n=document.createElement(tag);n.textContent=value;notes.append(n);return n;
  }
  line('small',local(p.cat)+'  /  '+p.year);
  line('h2',local(w.cap)).id='art-title';
  line('p',artworkNote(w));
  const facts=line('dl','');
  const metadata=p.venue
    ? [[t('Yer','Venue'),local(p.venue)],[t('Açılış','Opening'),local(p.opening)]]
    : [p.role ? [t('Rolüm','My role'),local(p.role)] : [dict.client,local(p.client)],[dict.tools,p.tools]];
  for(const [label,value] of [...metadata,[t('Boyut','Dimensions'),SIZES[w.img].join(' × ')+' px']]){
    const dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=label;dd.textContent=value;facts.append(dt,dd);
  }
  if(p.url){
    const link=document.createElement('a');
    link.href=p.url;link.target='_blank';link.rel='noopener noreferrer';
    link.textContent=t('Siteyi ziyaret et','Visit website')+' ↗';
    line('p','').append(link);
  }
  if(p.case)for(const [key,value] of Object.entries(p.case[lang])){
    const part=line('details',''),summary=document.createElement('summary'),body=document.createElement('p');
    summary.textContent=dict[key];body.textContent=value;part.append(summary,body);
  }
  notes.scrollTop=0;syncStrip(step);fit();
  if(!details.hidden)transition(notes,{opacity:.5,transform:'translateY(6px)'},185);
  if(motion.matches)return;
  const end=art.getBoundingClientRect();
  const rect=origin?.rect;
  if(rect && rect.width && rect.bottom>0 && rect.top<innerHeight){
    const x=rect.left+rect.width/2-end.left-end.width/2;
    const y=rect.top+rect.height/2-end.top-end.height/2;
    const ratio=Math.min(rect.width/end.width,rect.height/end.height);
    entryMotion=transition(art,{transform:'translate('+x+'px,'+y+'px) scale('+ratio+')',opacity:.93},340);
  }else{
    entryMotion=transition(art,{opacity:.12,transform:'translateX('+step*26+'px)'},230);
  }
}
function openArt(items,i,source){
  const origin=source && {rect:source.getBoundingClientRect(),src:source.currentSrc};
  document.querySelector('video')?.pause();
  sequence=items;index=i;
  hideLight();buildStrip();viewer.showModal();panel(false);paint(origin);
}
function move(step){
  index=wrap(index+step,sequence.length);paint(null,Math.sign(step));
}
$('close').onclick=()=>viewer.close();
$('info').onclick=()=>panel($('details').hidden);
$('minus').onclick=()=>scale(zoom/1.3);
$('plus').onclick=()=>scale(zoom*1.3);
$('reset').onclick=()=>scale(1);
surface.onwheel=e=>{e.preventDefault();scale(zoom*Math.exp(-e.deltaY*.0025),e.clientX,e.clientY)};
function distance(){
  const [a,b]=touches.values();
  return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
}
surface.onpointerdown=e=>{
  if(e.button!==0)return;
  surface.setPointerCapture(e.pointerId);
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(touches.size===1)start={x:e.clientX,y:e.clientY,dx,dy,image:e.target===art};
  if(touches.size===2){
    const [a,b]=touches.values();
    start={distance:distance(),zoom,dx,dy,x:(a.x+b.x)/2-bounds.cx,y:(a.y+b.y)/2-bounds.cy};
  }
};
surface.onpointermove=e=>{
  if(!touches.has(e.pointerId))return;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(start.distance){
    if(touches.size===2){
      cancelEntry();
      const [a,b]=touches.values();
      zoom=Math.min(5,Math.max(1,start.zoom*distance()/start.distance));
      dx=(a.x+b.x)/2-bounds.cx-(start.x-start.dx)*zoom/start.zoom;
      dy=(a.y+b.y)/2-bounds.cy-(start.y-start.dy)*zoom/start.zoom;
      queueZoom();
    }
  }else if(zoom>1){
    dx=start.dx+e.clientX-start.x;dy=start.dy+e.clientY-start.y;queueZoom();
  }
};
surface.onpointerup=e=>{
  if(!touches.delete(e.pointerId)||!start)return;
  if(touches.size===1&&start.distance){
    start={...touches.values().next().value,dx,dy,afterPinch:true};
  }
  if(touches.size||start.afterPinch||start.distance)return;
  const x=e.clientX-start.x,y=e.clientY-start.y;
  if(Math.hypot(x,y)<7){
    if(start.image)panel($('details').hidden);
    else move(start.x<surface.getBoundingClientRect().left+surface.clientWidth/2?-1:1);
  }else if(zoom===1&&Math.abs(x)>42&&Math.abs(x)>Math.abs(y))move(x<0?1:-1);
  else if(e.pointerType==='touch'&&zoom===1&&Math.abs(y)>72&&Math.abs(y)>1.4*Math.abs(x)){
    if(y<0)panel(true);
    else if(!$('details').hidden)panel(false);
    else viewer.close();
  }
};
surface.onpointercancel=()=>touches.clear();
viewer.onclose=()=>{
  cancelEntry();
  touches.clear();
  cancelAnimationFrame(frame);frame=0;bounds=null;
  strip.replaceChildren();strip.hidden=true;
  if(sequence===featured)go(focus+wrap(index-focus+size/2,size)-size/2);
};
window.onkeydown=e=>{
  if(portraitView.open)return;
  const step=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
  if(viewer.open){
    if(step)move(step);
    if(e.key==='+'||e.key==='=')scale(zoom*1.3);
    if(e.key==='-')scale(zoom/1.3);
    if(e.key==='0')scale(1);
    if(e.key==='i')panel($('details').hidden);
  }else if(step&&window.scrollY<innerHeight*.55)go(focus+step);
};
// A changing browser toolbar does not resize the svh gallery.
let layoutFrame=0,stageWidth=0;
window.addEventListener('resize',()=>{
  if(layoutFrame)return;
  layoutFrame=requestAnimationFrame(()=>{
    layoutFrame=0;
    if(stageWidth!==stage.clientWidth||stageHeight!==stage.clientHeight){
      measureStage();renderStage();
    }
    if(viewer.open){fit();syncStrip(0)}
  });
});
function gestureLabel(){
  $('gesture').textContent=compact.matches?t('Yana kaydır','Swipe sideways'):t('Sürükle veya dokun','Drag or tap');
}
compact.addEventListener('change',gestureLabel);
function translate(){
  document.documentElement.lang=lang;
  const d=I18N[lang];
  document.querySelectorAll('[data-t]').forEach(el=>el.textContent=d[el.dataset.t]);
  $('lang').textContent=t('EN','TR');
  gestureLabel();
  $('categories').ariaLabel=t('Kategorilere dön','Back to categories');
  $('story').replaceChildren();
  for(const text of d.about_text){
    const p=document.createElement('p');
    p.innerHTML=text.replace(/(illüstrasyon|illustration|cover art)/i,'<strong>$1</strong>');
    $('story').append(p);
  }
  $('hello').replaceChildren(...d.contact_title.map((word,i)=>{
    const line=document.createElement('span');
    line.textContent=word+(i===0?' ':'');
    return line;
  }));
  for(const [id,entries] of [['skills',d.skills],['software',TOOLS]]){
    $(id).replaceChildren(...entries.map(label=>{
      const li=document.createElement('li');li.textContent=label;return li;
    }));
  }
  $('portrait').ariaLabel=t('Portreyi büyüt','Enlarge portrait');
  $('dismiss').ariaLabel=d.lb_close;
  document.querySelector('.book').href=SITE.pdf;
  $('send').href='mailto:'+SITE.email;
  $('send').ariaLabel=t('E-posta yaz','Write an email');
  $('copy').classList.remove('done');
  $('pdf').href=SITE.pdf;$('pdf').ariaLabel=d.pdf_btn;
  $('social').href=SITE.behance;
  $('email').href='mailto:'+SITE.email;$('email').textContent=SITE.email+' ↗';
  $('close').ariaLabel=d.lb_close;
  $('plus').ariaLabel=t('Yakınlaştır','Zoom in');$('minus').ariaLabel=t('Uzaklaştır','Zoom out');
  magnify.ariaLabel=t('Yakınlaştırma yüzdesi','Zoom percentage');
  $('reset').ariaLabel=t('Ekrana sığdır','Fit to screen');
  stage.ariaLabel=d.works_title;viewer.ariaLabel=d.lb_label;
  archive();measureStage();renderStage();go(focus);
}
$('lang').onclick=()=>{lang=t('en','tr');translate()};
const portraitView=$('portrait-view');
$('portrait').onclick=()=>{
  hideLight();
  portraitView.showModal();
  transition(portraitView.querySelector('img'),{opacity:.4,transform:'scale(.94)'},280);
};
portraitView.onclick=()=>portraitView.close();

let feedback;
$('copy').onclick=async()=>{
  const button=$('copy'),label=button.querySelector('span');
  clearTimeout(feedback);
  try{
    await navigator.clipboard.writeText(SITE.email);
    button.classList.add('done');
    label.textContent=I18N[lang].copied;
  }catch{
    label.textContent=I18N[lang].copy_fail;
    const selection=window.getSelection();
    const range=document.createRange();
    range.selectNodeContents($('email').firstChild);
    range.setEnd($('email').firstChild,SITE.email.length);
    selection.removeAllRanges();
    selection.addRange(range);
  }
  feedback=setTimeout(()=>{
    label.textContent=I18N[lang].copy;
    button.classList.remove('done');
  },2300);
};
translate();
// A project link opens the existing filtered archive, also when shared directly.
function showProjectFromHash(){
  const project=PROJECTS.find(p=>location.hash==='#proje/'+p.slug);
  if(!project)return;
  selectGroup(project.group,false);
  jump.value=project.slug;
  filterWorks(false);
  $('archive').scrollIntoView({behavior:'instant'});
}
window.addEventListener('hashchange',showProjectFromHash);
showProjectFromHash();
})();
