export const clampView=(value,last)=>Math.min(last,Math.max(0,value));
export function coverLayout(width,height,sourceWidth,sourceHeight,bounds){
 let scale=Math.max(width/sourceWidth,height/sourceHeight);
 if(bounds){
  const side=Math.min(24,width*.035),top=Math.min(84,height*.14),bottom=18;
  scale=Math.min((width-2*side)/(sourceWidth*bounds.width),(height-top-bottom)/(sourceHeight*bounds.height));
  return {scale,x:width/2-(bounds.x+bounds.width/2)*sourceWidth*scale,y:top+(height-top-bottom)/2-(bounds.y+bounds.height/2)*sourceHeight*scale};
 }
 return {scale,x:(width-sourceWidth*scale)/2,y:(height-sourceHeight*scale)/2};
}
export function photoPosition(a,b,t,layout,width,height){
 return {x:layout.x+(a.x+(b.x-a.x)*t)*width*layout.scale,y:layout.y+(a.y+(b.y-a.y)*t)*height*layout.scale,width:Math.max(44,(a.width+(b.width-a.width)*t)*width*layout.scale),height:Math.max(44,(a.height+(b.height-a.height)*t)*height*layout.scale)};
}
