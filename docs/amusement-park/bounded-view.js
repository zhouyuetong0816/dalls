import {clampView,coverLayout,photoPosition} from './view-layout.js?v=parkground20261222';
import {createPhotoCards} from './photo-cards.js?v=parkground20261222';
const asset=name=>new URL(name+'?v=parkground20261222',import.meta.url).href;
export function mountBoundedView(page){
 const host=page.querySelector('.park-world'),canvas=page.querySelector('canvas'),ctx=canvas.getContext('2d'),fallback=page.querySelector('.park-rest'),cards=createPhotoCards(page),cache=new Map(),buttons=new Map();
 let manifest,photos=[],progress=8,pending=0,width=0,height=0,drag=null,loading=false;
 const visible=()=>!page.hidden&&!document.hidden;
 function schedule(){if(!pending&&visible())pending=requestAnimationFrame(paint);}
 function imageAt(index){
  if(cache.has(index))return cache.get(index);
  const image=new Image();cache.set(index,image);image.onload=schedule;image.onerror=()=>{image.dataset.failed='true';if(!page.dataset.viewReady)page.querySelector('.park-loading').textContent='画面暂时没打开，请点重置视角重试。';};image.src=asset(manifest.frames[index].file);return image;
 }
 function paint(){
  pending=0;if(!manifest||!visible()||!width||!height)return;
  const lo=Math.floor(progress),hi=Math.min(manifest.frames.length-1,lo+1),t=progress-lo,a=imageAt(lo),b=imageAt(hi),layout=coverLayout(width,height,manifest.width,manifest.height,manifest.contentBounds);
  const ready=image=>image.complete&&image.naturalWidth>0;
  if(ready(a)||ready(b)){
   ctx.clearRect(0,0,width,height);ctx.globalAlpha=1;ctx.drawImage(ready(a)?a:b,layout.x,layout.y,manifest.width*layout.scale,manifest.height*layout.scale);
   if(ready(a)&&ready(b)&&hi!==lo){ctx.globalAlpha=t;ctx.drawImage(b,layout.x,layout.y,manifest.width*layout.scale,manifest.height*layout.scale);ctx.globalAlpha=1;}
   fallback.hidden=true;canvas.hidden=false;page.dataset.viewReady='true';
  }
  for(const [key,button]of buttons){const p=photoPosition(manifest.frames[lo].spots[key],manifest.frames[hi].spots[key],t,layout,manifest.width,manifest.height);button.style.left=p.x+'px';button.style.top=p.y+'px';button.style.width=p.width+'px';button.style.height=p.height+'px';}
  for(const i of [lo-1,hi+1])if(i>=0&&i<manifest.frames.length)imageAt(i);
  // Keep only nearby decoded images; do not hold an entire panorama in memory.
  for(const [i,image]of cache)if(Math.abs(i-progress)>2.5){image.onload=null;image.removeAttribute('src');cache.delete(i);}
  canvas.dataset.view=progress.toFixed(2);
 }
 function resize(){width=host.clientWidth;height=host.clientHeight;if(!width||!height)return;const ratio=Math.min(window.devicePixelRatio||1,1.25);canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);schedule();}
 async function start(){
  if(manifest){resize();return;}if(loading||!visible())return;loading=true;
  try{
   const [views,entries]=await Promise.all(['views.json','photos.json'].map(name=>fetch(asset(name)).then(r=>{if(!r.ok)throw Error(name);return r.json();})));
   if(!Array.isArray(views.frames)||views.frames.length<2||!Array.isArray(entries))throw Error('Invalid scene data');
   manifest=views;photos=entries;progress=manifest.defaultIndex;
   for(const entry of photos){const button=document.createElement('button');button.className='park-photo-spot';button.dataset.photo=entry.id;button.setAttribute('aria-label','查看'+entry.name+'的照片');button.innerHTML='<span>是否查看图片</span>';button.addEventListener('click',event=>{if(event.detail===0)cards.open(entry);});host.append(button);buttons.set(entry.id,button);}
   resize();
  }catch(error){page.querySelector('.park-loading').textContent='场景暂时没打开，请刷新重试。';console.error('Playground views',error);}finally{loading=false;}
 }
 host.addEventListener('pointerdown',event=>{if(!manifest||event.button!==0)return;drag={x:event.clientX,y:event.clientY,progress,key:event.target.closest('[data-photo]')?.dataset.photo,moved:false};host.setPointerCapture(event.pointerId);host.classList.add('is-dragging');});
 host.addEventListener('pointermove',event=>{if(!drag)return;const dx=event.clientX-drag.x,dy=event.clientY-drag.y;if(Math.hypot(dx,dy)>5)drag.moved=true;progress=clampView(drag.progress-dx/Math.max(360,width)*manifest.frames.length,manifest.frames.length-1);schedule();});
 function release(event){if(!drag)return;const old=drag;drag=null;host.classList.remove('is-dragging');if(event.type==='pointerup'&&!old.moved&&old.key){const entry=photos.find(p=>p.id===old.key);if(entry)cards.open(entry);}}
 host.addEventListener('pointerup',release);host.addEventListener('pointercancel',release);
 canvas.addEventListener('keydown',event=>{if(!manifest)return;if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();progress=clampView(progress+(event.key==='ArrowLeft'?1:-1),manifest.frames.length-1);schedule();}});
 page.querySelector('[data-reset]').addEventListener('click',()=>{if(manifest){for(const [i,image]of cache)if(image.dataset.failed)cache.delete(i);progress=manifest.defaultIndex;schedule();}else start();});
 new ResizeObserver(resize).observe(host);new MutationObserver(()=>{if(visible())start();else{cards.close();cancelAnimationFrame(pending);pending=0;}}).observe(page,{attributes:true,attributeFilter:['hidden']});
 document.addEventListener('visibilitychange',()=>{if(visible())schedule();else{cancelAnimationFrame(pending);pending=0;}});Promise.resolve().then(start);
 return {close:()=>cards.close()};
}
