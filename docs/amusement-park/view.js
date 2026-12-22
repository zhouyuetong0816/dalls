import {mountBoundedView} from './bounded-view.js?v=parkground20261222';
const asset=name=>new URL(name+'?v=parkground20261222',import.meta.url).href;
export function createPark(){
 const page=document.createElement('section');page.id='park-page';page.className='snoot-park';page.setAttribute('aria-label','SNOOT CLUB 游乐园');
 page.innerHTML='<div class="park-world"><img class="park-rest" src="'+asset('rest.webp')+'" alt="平缓草地上的完整游乐园"><canvas class="park-view-canvas" hidden tabindex="0" role="img" aria-label="左右拖动，在限定角度之间查看游乐园；悬停娃娃可以查看照片"></canvas><span class="park-loading" role="status">正在打开游乐园…</span></div><div class="park-hud"><a class="park-control" data-page="cafe" href="'+new URL('../#cafe',import.meta.url).href+'" aria-label="返回咖啡厅">← 返回</a><span class="park-wordmark">SNOOT CLUB <small>PLAYGROUND</small></span><div class="park-controls"><button class="park-control" data-reset>重置视角</button><button class="park-control" data-fullscreen aria-label="进入全屏">⛶ 全屏</button></div></div>';
 page.querySelector('[data-page]').addEventListener('click',event=>{if(document.querySelector('#site-nav'))event.preventDefault();});
 const viewer=mountBoundedView(page),full=page.querySelector('[data-fullscreen]');
 full.addEventListener('click',async()=>{try{if(document.fullscreenElement===page)await document.exitFullscreen();else if(page.requestFullscreen)await page.requestFullscreen();}catch{full.textContent='已铺满网页';}});
 document.addEventListener('fullscreenchange',()=>{const on=document.fullscreenElement===page;full.textContent=on?'⛶ 退出全屏':'⛶ 全屏';full.setAttribute('aria-label',on?'退出全屏':'进入全屏');});
 window.addEventListener('site-page-change',event=>{if(event.detail!=='park'){viewer.close();if(document.fullscreenElement===page)document.exitFullscreen().catch(()=>{});}});
 return page;
}
