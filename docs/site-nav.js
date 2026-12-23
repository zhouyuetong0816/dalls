import {createGuide} from './guide-doll.js?v=fastboot1';
const header=document.querySelector('header');
const process=document.querySelector('#nav');document.querySelector('#design-desk').prepend(process);
const nav=document.querySelector('#site-nav')||document.createElement('nav');nav.id='site-nav';
nav.innerHTML=[['home','首页 / Home'],['about','品牌 / About'],['shop','商品 / Shop'],['create','创作 / Create'],['family','档案袋 / Archive'],['stickers','表情包 / Stickers'],['cafe','咖啡店 / Cafe'],['park','游乐园 / Park']].map(([page,name])=>`<button data-page="${page}">${name}</button>`).join('');header.insertBefore(nav,header.querySelector('small'));header.querySelector('small')?.remove();
const home=document.querySelector('#home-page');
const confetti=home.querySelector('.home-confetti');for(let i=0;i<22;i++){const piece=document.createElement('i');piece.className=i%3===0?'confetti-star':'confetti-paper';piece.style.cssText=`--x:${(i*37+9)%100}%;--delay:${-i*.93}s;--duration:${16+i%6*3}s;--size:${5+i%4*2}px;--drift:${i%2?-28:34}px;--tone:${['#e593ae','#d5b78a','#d6d2c9','#89a7bb','#f2bec6'][i%5]}`;confetti.append(piece);}

function placeholder(id){const node=document.createElement('section');node.id=id+'-page';node.hidden=true;return node;}
const about=placeholder('about');let shop=placeholder('shop'),park=placeholder('park'),stickers=placeholder('stickers');
document.querySelector('.brand-showcase').before(about,shop,stickers,park);
const loading=document.createElement('p');loading.className='page-load-status';loading.setAttribute('role','status');loading.setAttribute('aria-live','polite');loading.hidden=true;header.after(loading);
const ready={home:true},flights={};let navigation=0;
function loadPage(page){
 if(ready[page])return Promise.resolve();if(flights[page])return flights[page];
 flights[page]=(async()=>{
  if(page==='about'){const m=await import('./about-content.js?v=aboutsoft2');about.innerHTML=m.aboutContent;}
  else if(page==='shop'){const m=await import('./shop-page.js?v=sitefreeze1');const node=m.createShop();node.hidden=true;shop.replaceWith(node);shop=node;}
  else if(page==='park'){const m=await import('./amusement-park/view.js?v=parkground20261222');const node=m.createPark();node.hidden=true;park.replaceWith(node);park=node;}
  else if(page==='stickers'){const m=await import('./stickers.js?v=exhibition1');const node=m.createStickers();node.hidden=true;stickers.replaceWith(node);stickers=node;}
  else if(page==='create')await import('./app.js?v=exhibition1');
  else if(page==='family')await import('./collection.js?v=exhibition1');
  else if(page==='cafe')await import('./cafe.js?v=cafephotos20261222');
  ready[page]=true;
 })().catch(error=>{delete flights[page];throw error;});return flights[page];
}
function showLoadError(page,error){loading.replaceChildren(document.createTextNode('暂时无法打开此页面，请检查网络后重试。'));const button=document.createElement('button');button.textContent='刷新重试';button.onclick=()=>{location.hash='#'+page;location.reload();};loading.append(button);loading.hidden=false;console.warn('Page loading failed',page,error);}
async function route(page,options={}){
 page=aliases[page]||page;const ticket=++navigation;
 loading.hidden=!!ready[page];if(!ready[page])loading.textContent='正在打开'+(nav.querySelector('[data-page="'+page+'"]')?.textContent||'页面')+'…';
 try{await loadPage(page);if(ticket!==navigation)return;loading.hidden=true;routeReady(page,options);}catch(error){if(ticket===navigation)showLoadError(page,error);}
}
const family=document.querySelector('.brand-showcase');let currentPage='home',activeTransition=null,guide;
const scrollPositions=new Map();
const aliases={archive:'family'};
function parseRoute(hash){const raw=hash.slice(1).split('/')[0];return aliases[raw]||(['home','about','shop','create','family','cafe','stickers','park'].includes(raw)?raw:'home');}
function pages(){return {home,about,shop,create:document.querySelector('#design-desk'),family,cafe:document.querySelector('#cafe-page'),stickers,park};}
function notify(page){nav.querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===page));document.body.dataset.sitePage=page;window.dispatchEvent(new CustomEvent('site-page-change',{detail:page}));window.dispatchEvent(new Event('resize'));}
function routeReady(page,{historyMode='push',hash=null,opening=false,animate=true}={}){
 page=aliases[page]||page;if(!pages()[page])page='home';
 if(activeTransition){if(historyMode==='none'){guide.cancel();}else return;}
 if(page===currentPage){if(hash&&location.hash!==hash)history.replaceState(null,'',hash);notify(page);guide?.update();return;}
 const nodes=pages(),outgoing=nodes[currentPage],incoming=nodes[page],old=currentPage;
 scrollPositions.set(old,scrollY);const rect=outgoing.getBoundingClientRect();
 const nextHash=hash||'#'+page;
 if(historyMode!=='none')history[historyMode==='replace'?'replaceState':'pushState'](null,'',nextHash);
 currentPage=page;
 const canAnimate=animate&&guide?.enabled&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!canAnimate){for(const [key,node] of Object.entries(nodes))if(node)node.hidden=key!==page;window.scrollTo({top:historyMode==='none'?(scrollPositions.get(page)||0):0,behavior:'instant'});notify(page);guide?.update();return;}
 const stage=document.createElement('div');stage.className='guide-transition';stage.setAttribute('aria-hidden','true');
 const from=document.createElement('div'),to=document.createElement('div');from.className=to.className='guide-page-frame';from.inert=to.inert=true;
 const fromInner=document.createElement('div'),toInner=document.createElement('div');fromInner.className=toInner.className='guide-page-inner';
 const fromMark=document.createComment('guide-page-home'),toMark=document.createComment('guide-page-home');outgoing.before(fromMark);incoming.before(toMark);
 const focus=document.activeElement;focus?.blur();
 // Keep the live page nodes: canvases, input values and listeners are never cloned.
 stage.append(from,to);from.append(fromInner);to.append(toInner);document.body.append(stage);
 const top=Math.max(0,header.getBoundingClientRect().bottom);stage.style.top=top+'px';
 outgoing.hidden=false;incoming.hidden=false;fromInner.append(outgoing);toInner.append(incoming);
 fromInner.style.transform=`translateY(${rect.top-outgoing.getBoundingClientRect().top}px)`;to.style.transform=`translateX(${innerWidth}px)`;
 const previousOverflow=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';document.body.classList.add('guide-transitioning');nav.querySelectorAll('[data-page]').forEach(b=>b.disabled=true);
 const finish=()=>{fromMark.replaceWith(outgoing);toMark.replaceWith(incoming);outgoing.hidden=true;incoming.hidden=false;fromInner.style.transform='';stage.remove();document.documentElement.style.overflow=previousOverflow;document.body.classList.remove('guide-transitioning');nav.querySelectorAll('[data-page]').forEach(b=>b.disabled=false);activeTransition=null;window.scrollTo({top:historyMode==='none'?(scrollPositions.get(page)||0):0,behavior:'instant'});window.dispatchEvent(new Event('resize'));incoming.setAttribute('tabindex','-1');incoming.focus({preventScroll:true});guide.update();};
 activeTransition={finish};
 try{notify(page);guide.travel({from,to,finish,opening});}catch(error){finish();console.warn('Guide transition ended safely',error);}
}
guide=createGuide({getPage:()=>currentPage,go:page=>route(page)});
document.addEventListener('click',e=>{const sticker=e.target.closest('[data-sticker-member]');if(sticker){route('stickers',{hash:'#stickers/'+encodeURIComponent(sticker.dataset.stickerMember),animate:false});return;}const button=e.target.closest('[data-page],[data-follow],[data-free]');if(!button)return;if(button.hasAttribute('data-follow')){guide.setEnabled(true);route('about',{opening:true});}else if(button.hasAttribute('data-free')){guide.setEnabled(false);route('about');}else route(button.dataset.page);});
window.addEventListener('sticker-design-ready',event=>{if(!ready.stickers){const member=event.detail;loading.hidden=false;loading.textContent='正在打开表情包…';loadPage('stickers').then(()=>window.dispatchEvent(new CustomEvent('sticker-design-ready',{detail:member}))).catch(error=>showLoadError('stickers',error));return;}route('stickers',{hash:'#stickers/creation-preview',animate:false});});
window.addEventListener('family-edit',event=>{if(ready.create)return;const draft=event.detail;loading.hidden=false;loading.textContent='正在打开创作…';loadPage('create').then(()=>{loading.hidden=true;window.dispatchEvent(new CustomEvent('family-edit',{detail:draft}));}).catch(error=>showLoadError('create',error));});
window.addEventListener('family-added',()=>route('family',{animate:false}));window.addEventListener('family-edit-ready',()=>route('create',{animate:false}));
function restoreRoute(){route(parseRoute(location.hash),{historyMode:'none',hash:location.hash,animate:false});}
window.addEventListener('popstate',restoreRoute);window.addEventListener('hashchange',restoreRoute);
document.body.dataset.routerReady='true';
for(const [key,node]of Object.entries(pages()))if(node)node.hidden=key!=='home';notify('home');guide.update();
route(parseRoute(location.hash),{historyMode:'none',hash:location.hash,animate:false});
