import {signInAdmin,isAdmin,signOutAdmin,cloudConfig,exhibitionStatus,configureExhibition,exhibitionMembers,moderateExhibition} from './shared-family.js?v=exhibition1';
const $=id=>document.getElementById(id);let rows=[],busy=false;
function message(text){$('status').textContent=text;}
function lock(on){busy=on;document.querySelectorAll('button').forEach(b=>b.disabled=on);}
async function refresh(){
 if(!await isAdmin()){$('login').hidden=false;$('admin').hidden=true;return;}
 $('login').hidden=true;$('admin').hidden=false;
 const [status,works]=await Promise.all([exhibitionStatus(),exhibitionMembers()]);rows=works;
 $('settings').elements.limit.value=status.daily_limit;$('settings').elements.accepting.checked=status.accepting;
 $('usage').textContent=`${status.day} · 已公开入档 ${status.used} / ${status.daily_limit} 件 · 剩余 ${status.remaining} 件${status.accepting?'':' · 已暂停'}`;
 await render();message('已连接作者后台。');
}
async function render(){
 $('works').replaceChildren();const config=await cloudConfig();
 const works=rows.filter(r=>$('filter').value==='all'||($('filter').value==='removed'?r.removed_at:r.audience));
 if(!works.length){$('works').textContent='暂时没有此类作品。';return;}
 for(const row of works){
  const card=document.createElement('article');card.className='work';
  const image=document.createElement('img');image.alt=row.name;image.loading='lazy';
  const title=document.createElement('strong');title.textContent=row.name;
  const info=document.createElement('small');info.textContent=new Date(row.created).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai'})+' · '+(row.removed_at?'已下架':row.audience?'观众作品':'已有共享档案');
  const button=document.createElement('button');button.textContent=row.removed_at?'恢复到公开档案':'下架此作品';
  button.onclick=async()=>{if(busy||!confirm(`${button.textContent}「${row.name}」？${row.removed_at?'':'可在作者后台恢复。'}`))return;lock(true);try{await moderateExhibition(row.id,!row.removed_at,row.revision);await refresh();}catch(e){message(e.message);}finally{lock(false);}};
  card.append(image,title,info,button);$('works').append(card);
  fetch(config.url+'/storage/v1/object/public/family-designs/'+row.object_path).then(r=>{if(!r.ok)throw Error();return r.json();}).then(m=>{const src=m.thumbnail||m.front;if(typeof src==='string'&&/^data:image\/(png|webp|jpeg);base64,/.test(src))image.src=src;}).catch(()=>{image.alt='封面暂时无法加载 · '+row.name;});
 }
}
$('login').onsubmit=async e=>{e.preventDefault();if(busy)return;lock(true);message('正在验证作者身份…');try{await signInAdmin(e.target.elements.email.value.trim(),e.target.elements.password.value);e.target.reset();await refresh();}catch(e){message(e.message);}finally{lock(false);}};
$('settings').onsubmit=async e=>{e.preventDefault();if(busy)return;lock(true);try{await configureExhibition(Number(e.target.elements.limit.value),e.target.elements.accepting.checked);await refresh();message('每日名额与入档开关已保存。');}catch(e){message(e.message);}finally{lock(false);}};
$('filter').onchange=()=>render().catch(e=>message(e.message));$('refresh').onclick=()=>refresh().catch(e=>message(e.message));$('logout').onclick=()=>{signOutAdmin();refresh().catch(e=>message(e.message));};
refresh().catch(e=>message('后台暂未连接：'+e.message));
