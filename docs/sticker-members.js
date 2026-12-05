import {archiveMembers} from './archive-members.js?v=necklace1';
import {offlineMembers} from './offline-members.js?v=seamsall1';
import {familyMembers,localFamilyMembers} from './family-store.js?v=fabricsave3';
import {loadSharedMember} from './shared-family.js?v=fabricsave3';
import {restoreArchive} from './archive-edit.js';
export const stickerMembers=[...archiveMembers,...offlineMembers];
export async function listStickerMembers(){
 const members=new Map(stickerMembers.map(m=>[m.id,{...m,front:m.src}]));
 for(const member of await familyMembers({summary:true}))members.set(member.id,{...members.get(member.id),...member});
 return [...members.values()];
}
export async function loadStickerMember(info){
 if(info.transient&&info.state?.form)return info;
 const local=(await localFamilyMembers()).find(m=>m.id===info.id&&m.state?.form);
 if(local?._pendingArchiveUpdate)return local;
 if(info.state?.form)return info;
 if(info._summary){try{return await loadSharedMember(info);}catch(error){if(!local&&!info.backup&&info.id!=='002')throw error;}}
 if(local)return local;
 async function json(path){const r=await fetch(path);if(!r.ok)throw Error('娃娃制作档案暂时没打开，请重试。');return r.json();}
 if(info.backup){
  const packed=await json(info.backup);
  if(packed.format!=='snoot-archive-backup-v1'||packed.encoding!=='gzip-base64')throw Error('档案格式不正确。');
  const bytes=Uint8Array.from(atob(packed.data),c=>c.charCodeAt(0));
  const member=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
  if(member.id!==info.id||!member.state?.form)throw Error('档案与娃娃不匹配。');
  return member;
 }
 if(info.id==='002'){
  const scenePromise=(async()=>{
   try{const r=await fetch('collection/002/scene.json.gz');if(!r.ok)throw Error('Compressed scene unavailable');return await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json();}
   catch{return json('collection/002/scene.json');}
  })();
  const [packed,design]=await Promise.all([scenePromise,json('collection/002/design.json')]);
  const state=restoreArchive(packed.scene||packed,design);if(design.expression)state.expression=structuredClone(design.expression);
  return {...info,state};
 }
 throw Error('这只娃娃缺少制作参数，请先从档案袋打开完整档案。');
}
