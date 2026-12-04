import * as THREE from './vendor/three.module.js';
import {PlushView} from './plush3d.js?v=fabricsave3';
import {prepareFabricAssets} from './fabric-library.js?v=fabricsave3';
export const emotions=[{id:'happy',name:'开心'},{id:'sad',name:'难过'},{id:'speechless',name:'无语'},{id:'surprised',name:'惊讶'}];
// Keep sticker expressions on a cloned view; workshop and archive faces stay untouched.
export class StickerView extends PlushView{
 makeFace(){
  super.makeFace();if(!this.stickerEmotion)return;
  const w=this.state.form.face.width,emotion=this.stickerEmotion,muzzle=this.muzzleMesh;
  for(const [index,key] of ['leftEye','rightEye'].entries()){
   const original=this.faceGroup.children.find(o=>o.userData.facePart===key);if(!original)continue;
   if(emotion==='surprised'){original.scale.multiplyScalar(1.35);continue;}
   const p=original.position.clone(),radius=w*.014;
   this.faceGroup.remove(original);original.geometry.dispose();original.material.dispose();
   const surface=(x,y)=>{
    const q=1-((x-muzzle.position.x)/muzzle.scale.x)**2-((y-muzzle.position.y)/muzzle.scale.y)**2;
    return q>0?muzzle.position.z+muzzle.scale.z*Math.sqrt(q)+w*.035:p.z+w*.018;
   };
   const points=Array.from({length:25},(_,i)=>{
    const t=i/24,x=p.x+(t-.5)*w*.14,y=p.y+Math.sin(t*Math.PI)*w*.045*(emotion==='speechless'?0:emotion==='sad'?-1:1);
    return new THREE.Vector3(x,y,surface(x,y));
   });
   const eye=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),32,radius,8,false),new THREE.MeshStandardMaterial({color:'#111111',roughness:.8}));
   eye.userData={facePart:key,plastic:true};this.faceGroup.add(eye);
   if(emotion==='sad'||(emotion==='speechless'&&index===1)){
    const shape=new THREE.Shape(),r=w*.035;
    shape.moveTo(0,r);shape.bezierCurveTo(-r*.4,0,-r*1.5,-r*1.6,0,-r*1.8);shape.bezierCurveTo(r*1.5,-r*1.6,r*.4,0,0,r);
    const drop=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:w*.016,bevelEnabled:true,bevelSize:w*.008,bevelThickness:w*.008,bevelSegments:2,steps:1}),new THREE.MeshPhysicalMaterial({color:'#0066ff',roughness:.15,clearcoat:1}));
    drop.position.set(p.x,p.y-w*.12,surface(p.x,p.y-w*.12));this.faceGroup.add(drop);
   }
  }
  this.updateFurOccluders();
 }
}
export async function renderStickerSet(host,state,onImage,cancelled=()=>false,transparent=false){
 await prepareFabricAssets();if(cancelled())return;
 const snapshot=structuredClone(state);snapshot.selected=null;snapshot.step=4;snapshot.selectionMode='view';
 let view;
 try{
  view=new StickerView(host,snapshot,'final',{viewOnly:true,quality:'full'});
  for(const emotion of emotions){
   if(cancelled())return;
   view.stickerEmotion=emotion.id;view.makeFace();
   const image=new Image();image.src=view.captureTransparent(1024);await image.decode();
   if(cancelled())return;
   const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
   const ctx=canvas.getContext('2d');if(!transparent){ctx.fillStyle='#fffdfb';ctx.fillRect(0,0,1024,1024);}ctx.drawImage(image,0,0,1024,1024);
   if(emotion.id==='surprised'){ctx.fillStyle='#111';ctx.font='900 200px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';for(const [x,y,r] of [[.16,.25,-.18],[.85,.38,.14],[.28,.8,-.08]]){ctx.save();ctx.translate(1024*x,1024*y);ctx.rotate(r);ctx.fillText('?',0,0);ctx.restore();}}
   onImage(emotion,canvas);
   await new Promise(resolve=>requestAnimationFrame(resolve));
  }
 }finally{view?.destroy();}
}
