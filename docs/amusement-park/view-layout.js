export const clampView=(value,last)=>Math.min(last,Math.max(0,value));
export function coverLayout(width,height,sourceWidth,sourceHeight){
 const scale=Math.max(width/sourceWidth,height/sourceHeight);
 return {scale,x:(width-sourceWidth*scale)/2,y:(height-sourceHeight*scale)/2};
}
export function photoPosition(a,b,t,layout,width,height){
 return {x:layout.x+(a.x+(b.x-a.x)*t)*width*layout.scale,y:layout.y+(a.y+(b.y-a.y)*t)*height*layout.scale,width:Math.max(44,(a.width+(b.width-a.width)*t)*width*layout.scale),height:Math.max(44,(a.height+(b.height-a.height)*t)*height*layout.scale)};
}
