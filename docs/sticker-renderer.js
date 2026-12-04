import * as THREE from './vendor/three.module.js';
import {PlushView} from './plush3d.js?v=fabricsave3';
import {prepareFabricAssets,fabricProfile} from './fabric-library.js?v=fabricsave3';
export const emotions=[{id:'happy',name:'开心'},{id:'sad',name:'难过'},{id:'speechless',name:'无语'},{id:'surprised',name:'惊讶'}];
export function findStickerSpace(preferred,obstacles,area,unit,side,divider){
 const cx=(preferred.x0+preferred.x1)/2,cy=(preferred.y0+preferred.y1)/2,gap=unit*.045;
 let best=null,bestScore=Infinity;
 for(let iy=-12;iy<=28;iy++)for(let ix=-28;ix<=28;ix++){
  const dx=ix*unit*.09,dy=iy*unit*.09,r={x0:preferred.x0+dx,x1:preferred.x1+dx,y0:preferred.y0+dy,y1:preferred.y1+dy};
  const x=cx+dx,y=cy+dy;
  if(r.x0<area.x0||r.x1>area.x1||r.y0<area.y0||r.y1>area.y1||side*(x-divider)<unit*.09)continue;
  if(obstacles.some(b=>{
   if(r.x0<b.x1+gap&&r.x1>b.x0-gap&&r.y0<b.y1+gap&&r.y1>b.y0-gap)return true;
   if(!b.alignment)return false;
   const ax=Math.abs(x-(b.x0+b.x1)/2),ay=Math.abs(y-(b.y0+b.y1)/2);
   return (ax<unit*.15&&ay<unit*1.45)||(ay<unit*.1&&ax<unit*1.2);
  }))continue;
  const score=dx*dx+dy*dy;
  if(score<bestScore){best=r;bestScore=score;}
 }
 return best;
}
// Keep sticker expressions on a cloned view; workshop and archive faces stay untouched.
export class StickerView extends PlushView{
 snapshot(){this.layoutStickerDrops();return super.snapshot();}
 layoutStickerDrops(){
  const drops=this.faceGroup.children.filter(o=>o.userData.tear);if(!drops.length)return;
  this.scene.updateMatrixWorld(true);
  const projected=object=>{
   const box=new THREE.Box3().setFromObject(object,true),r={x0:Infinity,y0:Infinity,x1:-Infinity,y1:-Infinity};
   for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
    const p=new THREE.Vector3(x,y,z).project(this.camera);r.x0=Math.min(r.x0,p.x);r.x1=Math.max(r.x1,p.x);r.y0=Math.min(r.y0,p.y);r.y1=Math.max(r.y1,p.y);
   }return r;
  };
  const muzzle=projected(this.muzzleMesh),divider=(muzzle.x0+muzzle.x1)/2,unit=(muzzle.x1-muzzle.x0)/.96;
  const obstacles=[];
  for(const group of this.accessObjects||[])group.traverse(o=>{if(o.isMesh&&o.visible)obstacles.push({...projected(o),alignment:true});});
  for(const o of this.faceGroup.children)if(o.userData.facePart&&o!==this.muzzleMesh)obstacles.push({...projected(o),alignment:false});
  for(const drop of drops){
   const preferred=projected(drop),side=(preferred.x0+preferred.x1)/2<divider?-1:1;
   const area={x0:-.92,x1:.92,y0:drop.userData.sweat?muzzle.y1+unit*.025:Math.max(-.92,muzzle.y0),y1:drop.userData.sweat?.92:Math.min(.92,muzzle.y1)};
   let target;
   if(!drop.userData.sweat){
    const eye=projected(this.faceGroup.children.find(o=>o.userData.facePart===drop.userData.eyePart));
    const dx=(eye.x0+eye.x1-preferred.x0-preferred.x1)/2,dy=eye.y0-unit*.02-preferred.y1;
    target={x0:preferred.x0+dx,x1:preferred.x1+dx,y0:preferred.y0+dy,y1:preferred.y1+dy};
   }else target=findStickerSpace(preferred,obstacles,area,unit,side,divider);
   if(!target)throw Error('装饰较密，未找到能完整放下水珠的位置，请调整装饰后重试。');
   const world=drop.getWorldPosition(new THREE.Vector3()),p=world.clone().project(this.camera);
   p.x+=(target.x0+target.x1-preferred.x0-preferred.x1)/2;p.y+=(target.y0+target.y1-preferred.y0-preferred.y1)/2;
   drop.position.copy(drop.parent.worldToLocal(p.unproject(this.camera)));drop.updateWorldMatrix(true,false);
   obstacles.push({...projected(drop),alignment:drop.userData.sweat});
  }
 }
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
   if(emotion==='sad'){const tear=this.addStickerDrop(p.x,p.y-w*.13,w*.065,w,false,p.z);tear.userData.eyePart=key;}
   if(emotion==='speechless'&&index===1){
    this.addStickerDrop(muzzle.position.x+muzzle.scale.x*.85,muzzle.position.y+muzzle.scale.y+w*.18,w*.075,w,true,p.z);
    this.addStickerDrop(muzzle.position.x-muzzle.scale.x*1.15,muzzle.position.y+muzzle.scale.y+w*.5,w*.12,w,true,p.z);
   }
  }
  this.updateFurOccluders();
 }

 addStickerDrop(x,y,r,w,sweat,fallbackZ){
  const muzzle=this.muzzleMesh,profile=[];
  for(let i=0;i<=40;i++){const t=i/40;profile.push(new THREE.Vector2(i===0||i===40?0:r*1.35*Math.pow(Math.sin(Math.PI*t),.7)*(.35+.65*t),r*(1-2.8*t)));}
  const geometry=new THREE.LatheGeometry(profile.reverse(),48);geometry.scale(1,1,.55);
  const drop=new THREE.Mesh(geometry,new THREE.MeshPhysicalMaterial({color:sweat?'#00b9ee':'#165dfa',roughness:.16,metalness:0,clearcoat:1,clearcoatRoughness:.1}));
  const fur=Math.max(0,...Object.values(this.state.mats).map(m=>{const f=fabricProfile(m);return f.density&&Number(m.pile)!==0?f.length*(.65+Number(m.pile??f.pile)*.065)*1.35:0;}));
  // Keep the rounded plastic surface in front of the entire fur footprint.
  let front=-Infinity;for(const dx of [-r,0,r])for(const dy of [-r*1.8,0,r]){
   const px=x+dx,py=y+dy,q=1-((px-muzzle.position.x)/muzzle.scale.x)**2-((py-muzzle.position.y)/muzzle.scale.y)**2;
   front=Math.max(front,this.fabricSurface?.(px,py)??this.faceZ??fallbackZ,q>0?muzzle.position.z+muzzle.scale.z*Math.sqrt(q):-Infinity);
  }
  drop.position.set(x,y,front+fur+w*.025+r*.6);drop.userData={sticker:true,tear:true,sweat,plastic:true};this.faceGroup.add(drop);return drop;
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
