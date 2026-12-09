import {loadSharedStickerPack} from './shared-family.js?v=exhibition1';
import {stickerMoods} from './sticker-pack.js?v=qrshare7';
const status=document.querySelector('[data-status]'),grid=document.querySelector('[data-images]'),retry=document.querySelector('[data-retry]'),modal=document.querySelector('dialog');
let generation=0,urls=[];
function clear(){urls.forEach(url=>URL.revokeObjectURL(url));urls=[];grid.replaceChildren();if(modal.open)modal.close();}
function filename(name,id){return name.replace(/[\\/:*?"<>|]/g,'-')+'-'+id+'.png';}
async function load(){
 const token=++generation;clear();retry.hidden=true;document.querySelector('[data-name]').textContent='';status.textContent='正在打开这组表情包…';
 try{
  const pack=await loadSharedStickerPack(location.hash.slice(1));if(token!==generation)return;
  document.querySelector('[data-name]').textContent=pack.name;
  for(const [id,label] of stickerMoods){
   const data=pack.images.find(image=>image.id===id).data,bytes=Uint8Array.from(atob(data.split(',')[1]),c=>c.charCodeAt(0));
   const url=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));urls.push(url);
   const card=document.createElement('article'),button=document.createElement('button'),image=new Image(),title=document.createElement('h2'),save=document.createElement('a');
   button.type='button';button.className='art';button.setAttribute('aria-label','放大'+label+'表情包');image.src=data;image.alt=pack.name+' · '+label;image.width=image.height=1024;button.append(image);title.textContent=label;
   save.href=url;save.download=filename(pack.name,id);save.textContent='保存 PNG';save.setAttribute('aria-label','保存'+label+' PNG');
   button.addEventListener('click',()=>{modal.querySelector('img').src=data;modal.querySelector('img').alt=image.alt;const link=modal.querySelector('a');link.href=url;link.download=save.download;modal.showModal();});
   card.append(button,title,save);grid.append(card);
  }
  status.textContent='四张图片已打开，可逐张保存。';
 }catch(error){if(token===generation){status.textContent=error.message;retry.hidden=false;}}
}
document.querySelector('[data-close]').addEventListener('click',()=>modal.close());
retry.addEventListener('click',load);window.addEventListener('hashchange',load);window.addEventListener('pagehide',()=>{generation++;clear();});window.addEventListener('pageshow',e=>{if(e.persisted)load();});
load();
