import * as T from './three.module.min.js'
export function software(){
const domElement=document.createElement('canvas'),ctx=domElement.getContext('2d'),cache=new Map,light=new T.Vector3(4,7,6).normalize()
function faces(g){
if(cache.has(g))return cache.get(g)
let arr=[],p=g.parameters
if(g.type==='RoundedBoxGeometry'||g.type==='BoxGeometry'){
g.computeBoundingBox();let {x,y,z}=g.boundingBox.max
let v=Array.from({length:8},(_,i)=>new T.Vector3(i&1?x:-x,i&2?y:-y,i&4?z:-z))
for(let f of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[2,6,7,3],[0,1,5,4]])arr.push(f.map(i=>v[i]))
}else if(g.type==='CylinderGeometry'){
let caps=[[],[]]
for(let i=0;i<20;i++){let a=i*Math.PI/10;for(let s of [0,1])caps[s].push(new T.Vector3(Math.cos(a)*p.radiusTop,(s-.5)*p.height,Math.sin(a)*p.radiusTop))}
for(let i=0;i<20;i++){let j=(i+1)%20;arr.push([caps[0][i],caps[1][i],caps[1][j],caps[0][j]])}
arr.push(caps[0],caps[1].reverse())
}else if(g.type==='PlaneGeometry'){let x=p.width/2,y=p.height/2;arr.push([[-x,y],[ -x,-y],[x,-y],[x,y]].map(([x,y])=>new T.Vector3(x,y,0)))}
cache.set(g,arr);return arr}
function render(scene,camera){
scene.updateMatrixWorld();camera.updateMatrixWorld()
let W=domElement.width,H=domElement.height,F=H*.5*camera.projectionMatrix.elements[5],items=[]
ctx.clearRect(0,0,W,H)
scene.traverseVisible(o=>{
if(!o.isMesh)return
let m=new T.Matrix4().multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld),mat=o.material
for(let poly of faces(o.geometry)){
let v=poly.map(a=>a.clone().applyMatrix4(m)),n=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize()
if(n.dot(v[0])>=0)continue
if(v.some(a=>a.z>-.055)){
let q=[];for(let i=0;i<v.length;i++){let a=v[i],b=v[(i+1)%v.length];if(a.z<=-.055)q.push(a);if((a.z<=-.055)!=(b.z<=-.055))q.push(a.clone().lerp(b,(-.055-a.z)/(b.z-a.z)))}v=q;if(v.length<3)continue}
let pts=v.map(a=>[W/2-F*a.x/a.z,H/2+F*a.y/a.z])
if(pts.every(a=>a[0]<0)||pts.every(a=>a[1]<0)||pts.every(a=>a[0]>W)||pts.every(a=>a[1]>H))continue
n.transformDirection(camera.matrixWorld)
let col=mat.color.clone().multiplyScalar(scene.userData.brightness??1).add(mat.emissive||new T.Color(0)).multiplyScalar(mat.isMeshBasicMaterial?1:.57+.35*n.y+.65*Math.max(0,n.dot(light))).getStyle()
items.push({pts,col,mat,z:v.reduce((s,a)=>s+a.z,0)/v.length+(mat.map?.image.width===256?-50:0)})
}})
items.sort((a,b)=>a.z-b.z)
for(let {pts,col,mat} of items){
ctx.globalAlpha=mat.opacity
if(mat.map&&pts.length===4){let [a,b,c,d]=pts;ctx.save();ctx.transform(d[0]-a[0],d[1]-a[1],b[0]-a[0],b[1]-a[1],a[0],a[1]);ctx.drawImage(mat.map.image,0,0,1,1);ctx.restore();continue}
ctx.beginPath();for(let a of pts)ctx.lineTo(...a);ctx.closePath();ctx.fillStyle=col;ctx.fill()
}ctx.globalAlpha=1}
return {domElement,render,setPixelRatio(){},setSize(w,h){domElement.width=w;domElement.height=h}}}
