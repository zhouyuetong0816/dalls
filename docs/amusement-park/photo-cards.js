const asset=name=>new URL(name+'?v=postcards2',import.meta.url).href;
export function createPhotoCards(page){
 const modal=document.createElement('dialog');modal.className='cafe-photo-modal cafe-post-card cafe-instagram park-photo-card';modal.setAttribute('aria-label','游乐园照片');
 modal.innerHTML='<header class="post-header"><span class="post-avatar"></span><span class="post-username">snoot_club</span><button data-close aria-label="关闭照片">×</button></header><div class="post-image-wrap"><div class="cafe-photo-view"><img alt=""><p hidden>照片暂时没打开，请稍后再试。</p></div></div><div class="post-body"><div class="post-icons"><button data-like aria-label="点赞" aria-pressed="false">♡</button><span class="post-icon" aria-hidden="true">◯</span><svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 3L22 3L9 22L8 12Z M8 12L22 3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg><svg class="post-bookmark" width="21" height="23" viewBox="0 0 22 24" aria-hidden="true"><path d="M3 2H19V22L11 15L3 22Z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></div><b data-likes>0 likes</b><p class="post-caption"><b>snoot_club</b> a little place for little things.</p><p class="post-location"></p><small>SNOOT CLUB PLAYGROUND</small></div>';
 page.append(modal);let current,liked={};try{liked=JSON.parse(localStorage.getItem('snoot-park-photo-likes-v1')||'{}');}catch{}
 const image=modal.querySelector('img'),like=modal.querySelector('[data-like]');
 function showLike(){const on=!!liked[current.id];like.textContent=on?'♥':'♡';like.classList.toggle('liked',on);like.setAttribute('aria-pressed',String(on));modal.querySelector('[data-likes]').textContent=(on?1:0)+' likes';}
 like.addEventListener('click',()=>{if(!current)return;liked[current.id]=!liked[current.id];try{localStorage.setItem('snoot-park-photo-likes-v1',JSON.stringify(liked));}catch{}showLike();});
 modal.querySelector('[data-close]').addEventListener('click',()=>modal.close());
 modal.addEventListener('click',event=>{if(event.target!==modal)return;const r=modal.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)modal.close();});
 image.addEventListener('error',()=>{image.hidden=true;modal.querySelector('.cafe-photo-view p').hidden=false;});
 image.draggable=false;
 return {open(entry){current=entry;image.hidden=false;modal.querySelector('.cafe-photo-view p').hidden=true;image.src=asset(entry.src);image.alt=entry.alt;modal.querySelector('.post-location').textContent=entry.name;showLike();if(!modal.open)modal.showModal();},close(){if(modal.open)modal.close();}};
}
