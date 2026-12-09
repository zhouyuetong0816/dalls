import {stickerMembers,listStickerMembers,loadStickerMember} from './sticker-members.js?v=exhibition1';
const moods=[['happy','开心'],['sad','难过'],['speechless','无语'],['surprised','惊讶']];
export function createStickers(){
 const page=document.createElement('section');page.id='stickers-page';
 page.innerHTML='<div class="sticker-intro"><span>LITTLE EMOTIONS, SAME SOUL.</span><h1>让小情绪，<br>替你说句话。</h1><p>选一只小家伙，做成四种专属表情包。</p></div><div class="sticker-layout"><aside class="sticker-library"><h2>今天谁来表达？</h2><div class="sticker-member-list" role="group" aria-label="选择制作表情包的娃娃"></div><p>在档案袋里保存的新娃娃，也会出现在这里。</p><a href="#create">去创作自己的娃娃</a></aside><div class="sticker-workspace"><div class="sticker-heading"><div><span>FOUR LITTLE MOODS</span><h2 data-member-name></h2></div><button type="button" data-generate>制作四张表情包</button></div><label class="sticker-background"><input type="checkbox" data-transparent>透明背景</label><p class="sticker-status" role="status" aria-live="polite"></p><p class="sticker-share-notice">制作完成后会生成手机扫码下载二维码，持有码的人可查看这组图片。</p><div class="sticker-grid"></div><section class="sticker-share" hidden aria-label="手机扫码下载表情包"><h3>扫码，把小情绪带走。</h3><p data-share-status role="status"></p><img data-share-qr hidden alt="手机扫码下载这组表情包" width="240" height="240"><div class="sticker-share-actions"><a data-share-open hidden target="_blank" rel="noopener">打开手机下载页</a><button data-share-save type="button" hidden>保存二维码</button><button data-share-retry type="button" hidden>重新生成二维码</button></div></section><p class="sticker-footnote">沿用小程序新版脸谱 · 开心 / 难过 / 无语 / 惊讶 · 保留身体、嘴筒、鼻子与配件，仅改变眼睛并添加泪珠或问号，不叠加文字。</p></div></div><div class="sticker-render-host" aria-hidden="true"></div><dialog class="sticker-preview"><button type="button" data-close aria-label="关闭表情包预览">×</button><img alt=""><a data-preview-save>保存 PNG</a></dialog><dialog class="sticker-share-dialog" aria-labelledby="sticker-share-title" aria-describedby="sticker-share-question"><button type="button" data-share-close aria-label="关闭扫码下载提示">×</button><h2 id="sticker-share-title">表情包做好啦！</h2><p id="sticker-share-question">需要扫码下载到手机吗？</p><img data-dialog-qr alt="扫码下载刚制作好的四张表情包" width="260" height="260"><p class="sticker-share-dialog-hint">用手机扫一扫，即可查看四张图片并保存。持有二维码的人均可查看。</p><div class="sticker-share-dialog-actions"><a data-dialog-open target="_blank" rel="noopener">打开下载页</a><button type="button" data-share-dismiss autofocus>暂时不用</button></div></dialog>';
 let members=stickerMembers.map(m=>({...m,front:m.src})),selected=null,generation=0,busy=false,refreshing=false,sharing=false;
 const outputs=new Map(),list=page.querySelector('.sticker-member-list'),grid=page.querySelector('.sticker-grid'),status=page.querySelector('.sticker-status'),generate=page.querySelector('[data-generate]'),modal=page.querySelector('dialog');
 for(const [id,name] of moods){
  const card=document.createElement('article');card.className='sticker-tile';card.dataset.emotion=id;
  card.innerHTML='<button type="button" class="sticker-art" disabled><img alt=""><span class="sticker-placeholder"></span></button><div><span></span><button type="button" data-save disabled>保存 PNG</button></div>';
  card.querySelector('.sticker-placeholder').textContent=name;card.querySelector('div>span').textContent=name;
  card.querySelector('img').alt=name+'表情包';card.querySelector('img').hidden=true;
  card.querySelector('.sticker-art').setAttribute('aria-label','放大预览'+name+'表情包');
  card.querySelector('[data-save]').addEventListener('click',()=>save(id));
  card.querySelector('.sticker-art').addEventListener('click',()=>{modal.querySelector('img').src=outputs.get(id);modal.querySelector('img').alt=selected.name+' · '+name;const link=modal.querySelector('a');link.href=outputs.get(id);link.download=filename(id);modal.showModal();});grid.append(card);
 }
 function filename(id){return (selected.name||'snoot').replace(/[\\/:*?"<>|]/g,'-')+'-'+id+'.png';}
 function save(id){const a=document.createElement('a');a.href=outputs.get(id);a.download=filename(id);a.click();status.textContent='已导出 '+id.toUpperCase()+' PNG。';}
 const sharePanel=page.querySelector('.sticker-share'),shareStatus=page.querySelector('[data-share-status]'),shareQR=page.querySelector('[data-share-qr]'),shareOpen=page.querySelector('[data-share-open]'),shareSave=page.querySelector('[data-share-save]'),shareRetry=page.querySelector('[data-share-retry]');
 const shareModal=page.querySelector('.sticker-share-dialog');
 function clear(){if(shareModal.open)shareModal.close();shareModal.querySelector('[data-dialog-qr]').removeAttribute('src');shareModal.querySelector('[data-dialog-open]').removeAttribute('href');sharing=false;sharePanel.hidden=true;shareQR.hidden=shareOpen.hidden=shareSave.hidden=shareRetry.hidden=true;shareQR.removeAttribute('src');shareOpen.removeAttribute('href');outputs.clear();for(const card of grid.children){const image=card.querySelector('img');image.removeAttribute('src');image.hidden=true;card.querySelector('.sticker-placeholder').hidden=false;card.querySelectorAll('button').forEach(b=>b.disabled=true);}}
 function select(id){
  const member=members.find(m=>m.id===id)||members.find(m=>m.name==='Bnaear')||members[0];if(!member)return;
  if(selected?.id===member.id){selected=member;page.querySelector('[data-member-name]').textContent=member.name;return;}
  generation++;busy=false;generate.disabled=false;page.querySelector('[data-transparent]').disabled=false;selected=member;clear();page.querySelector('[data-member-name]').textContent=member.name;generate.textContent='制作四张表情包';
  for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.memberId===member.id));
  status.textContent='点击制作，生成这只娃娃的四种小情绪。';
 }
 function drawList(){list.replaceChildren();for(const member of members){const b=document.createElement('button');b.type='button';b.dataset.memberId=member.id;b.setAttribute('aria-pressed',String(member.id===selected?.id));const image=new Image();image.src=member.front;image.alt='';image.loading='lazy';const name=document.createElement('span');name.textContent=member.name;b.append(image,name);b.addEventListener('click',()=>{history.replaceState(null,'','#stickers/'+encodeURIComponent(member.id));select(member.id);});list.append(b);}}
 function showImage(id,url){outputs.set(id,url);const card=grid.querySelector('[data-emotion="'+id+'"]');card.querySelector('img').src=url;card.querySelector('img').hidden=false;card.querySelector('.sticker-placeholder').hidden=true;card.querySelectorAll('button').forEach(b=>b.disabled=false);}
 async function refresh(){if(refreshing)return;refreshing=true;try{members=[...await listStickerMembers(),...members.filter(m=>m.transient)];drawList();const id=decodeURIComponent(location.hash.split('/')[1]||'');if(!page.hidden){select(id||selected?.id);}}catch(error){status.textContent='正在使用本站娃娃；本机档案暂时没打开。'+error.message;}finally{refreshing=false;}}
 generate.addEventListener('click',async()=>{
  if(busy||!selected)return;const member=selected,token=++generation;busy=true;page.querySelector('[data-transparent]').disabled=true;generate.disabled=true;clear();status.textContent='正在读取 '+member.name+' 的制作档案…';
  const cancelled=()=>token!==generation||page.hidden;
  try{
   const [full,{renderStickerSet}]=await Promise.all([loadStickerMember(member),import('./sticker-renderer.js?v=eyealign5')]);
   if(cancelled())return;
   status.textContent='正在制作四张表情包，请稍等…';
   await renderStickerSet(page.querySelector('.sticker-render-host'),full.state,(emotion,canvas)=>{if(!cancelled())showImage(emotion.id,canvas.toDataURL('image/png'));},cancelled,page.querySelector('[data-transparent]').checked);
   if(!cancelled()){status.textContent='四张表情包做好了，点击图片放大，或逐张保存 PNG。';generate.textContent='重新制作';makeShare(token);}
  }catch(error){if(!cancelled())status.textContent='没有制作完成：'+error.message+' 请点击制作重试。';}
  finally{if(token===generation){busy=false;generate.disabled=false;page.querySelector('[data-transparent]').disabled=false;}}
 });
 async function makeShare(token){
  if(sharing||outputs.size!==4)return;sharing=true;sharePanel.hidden=false;shareRetry.hidden=true;shareStatus.textContent='正在准备手机可下载的图片与二维码…';
  const pack={format:'snoot-sticker-pack-v1',name:selected.name,created:Date.now(),images:moods.map(([id])=>({id,data:outputs.get(id)}))};
  try{
   const [{saveSharedStickerPack},{stickerDownloadURL},{qrDataURL}]=await Promise.all([import('./shared-family.js?v=exhibition1'),import('./sticker-pack.js?v=qrshare7'),import('./qr-code.js?v=qrshare7')]);
   if(token!==generation)return;
   const code=await saveSharedStickerPack(pack);if(token!==generation)return;
   const url=stickerDownloadURL(code);shareQR.src=qrDataURL(url);shareOpen.href=url;shareQR.hidden=shareOpen.hidden=shareSave.hidden=false;shareStatus.textContent='扫码即可打开这次生成的四张图片。手机上可长按保存；重新制作会生成新的二维码。';shareModal.querySelector('[data-dialog-qr]').src=shareQR.src;shareModal.querySelector('[data-dialog-open]').href=url;if(!page.hidden&&page.isConnected){if(modal.open)modal.close();shareModal.showModal();}
  }catch(error){if(token===generation){shareStatus.textContent='图片已做好，二维码暂未生成：'+error.message;shareRetry.hidden=false;}}
  finally{if(token===generation)sharing=false;}
 }
 shareModal.querySelectorAll('[data-share-close],[data-share-dismiss]').forEach(button=>button.addEventListener('click',()=>shareModal.close()));
 shareModal.addEventListener('click',e=>{if(e.target!==shareModal)return;const r=shareModal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)shareModal.close();});
 shareRetry.addEventListener('click',()=>makeShare(generation));
 shareSave.addEventListener('click',()=>{const link=document.createElement('a');link.href=shareQR.src;link.download=filename('下载二维码');link.click();});
 page.querySelector('[data-close]').addEventListener('click',()=>modal.close());modal.addEventListener('click',e=>{if(e.target!==modal)return;const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();});
 page.querySelector('[data-transparent]').addEventListener('change',()=>{generation++;clear();status.textContent='背景已更换，请重新制作四张表情包。';});
 window.addEventListener('site-page-change',e=>{if(e.detail==='stickers'){drawList();select(decodeURIComponent(location.hash.split('/')[1]||''));refresh();}else{generation++;busy=false;if(sharing){sharing=false;shareStatus.textContent='扫码下载准备已暂停，可重新生成二维码。';shareRetry.hidden=false;}generate.disabled=false;page.querySelector('[data-transparent]').disabled=false;if(modal.open)modal.close();if(shareModal.open)shareModal.close();}});
 window.addEventListener('sticker-design-ready',e=>{const member=e.detail;if(!member?.state?.form)return;members=members.filter(m=>!m.transient);members.push(member);selected=null;drawList();select(member.id);});
 for(const event of ['family-added','family-updated','family-rendered'])window.addEventListener(event,e=>{const member=e.detail;if(!member?.id)return;const i=members.findIndex(m=>m.id===member.id);if(i<0)members.push(member);else members[i]={...members[i],...member};drawList();if(selected?.id===member.id){selected=null;select(member.id);}});
 drawList();return page;
}
