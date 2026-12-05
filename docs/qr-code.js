import {QRCode} from './vendor/qrcode.js';
export function qrDataURL(text){
 const holder=document.createElement('div');
 new QRCode(holder,{text,width:512,height:512,colorDark:'#000000',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.H});
 const source=holder.querySelector('canvas');if(!source)throw Error('二维码暂时无法生成，请重试。');
 const canvas=document.createElement('canvas');canvas.width=canvas.height=592;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,592,592);ctx.drawImage(source,40,40);
 return canvas.toDataURL('image/png');
}
