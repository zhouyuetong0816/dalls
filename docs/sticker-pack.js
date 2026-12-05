export const stickerMoods=[['happy','开心'],['sad','难过'],['speechless','无语'],['surprised','惊讶']];
export const MAX_STICKER_PACK=20*1024*1024;
const uuid='[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}';
const codePattern=new RegExp('^'+uuid+'/'+uuid+'$');
export function stickerSharePath(code){
 if(typeof code!=='string'||!codePattern.test(code))throw Error('二维码链接不完整，请重新扫描。');
 const [owner,id]=code.split('/');return owner+'/sticker-packs/'+id+'.json';
}
export function stickerDownloadURL(code,base=import.meta.url){
 stickerSharePath(code);const url=new URL('./sticker-download.html',base);url.hash=code;return url.href;
}
export function normalizeStickerPack(value){
 if(value?.format!=='snoot-sticker-pack-v1'||!Array.isArray(value.images)||value.images.length!==4)throw Error('这组表情包数据不完整。');
 const images=stickerMoods.map(([id])=>{
  const matches=value.images.filter(image=>image?.id===id),image=matches[0];
  if(matches.length!==1||typeof image.data!=='string'||image.data.length>8*1024*1024||!/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]*={0,2}$/.test(image.data))throw Error('表情图片格式不正确，请重新制作。');
  return {id,data:image.data};
 });
 const pack={format:'snoot-sticker-pack-v1',name:String(value.name||'我的娃娃').slice(0,60),created:Number(value.created)||Date.now(),images};
 if(JSON.stringify(pack).length>MAX_STICKER_PACK)throw Error('表情包文件过大，请保留图片后重新制作。');
 return pack;
}
