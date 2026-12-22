import {software} from './cpu.js'
import * as T from './three.module.min.js'
import {RoundedBoxGeometry} from './round.js'
const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.025,150),V=(...a)=>new T.Vector3(...a)
let renderer
try{renderer=new T.WebGLRenderer({alpha:true,antialias:true})}catch(e){renderer=software()}
const cv=renderer.domElement
stage.append(cv);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
function resize(){let w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()}
resize();window.onresize=resize
scene.add(new T.HemisphereLight(0xfff7ed,0x8a99bb,1.9))
for(let [x,y,z,c,p] of [[4,7,6,0xffedd3,2],[-4,3,-5,0xffbb7d,2.3]]){let l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)}
function group(parent){let o=new T.Group;parent.add(o);return o}
const bus=group(scene),lid=group(bus),door=group(bus),mats={},geos={},ink=0x101827,trim=0xb2c1d6,paint=new T.MeshStandardMaterial({color:0x154ec5,metalness:.32,roughness:.26}),glass=new T.MeshPhongMaterial({color:0x142337,transparent:true,opacity:.88,shininess:85}),led=new T.MeshBasicMaterial({color:0xeaffff}),amber=new T.MeshBasicMaterial({color:0xffb94d})
function mesh(parent,g,c,x,y,z){let o=new T.Mesh(g,c.isMaterial?c:mats[c]??=new T.MeshStandardMaterial({color:c}));parent.add(o);o.position.set(x,y,z);return o}
function b(p,c,x,y,z,w,h,d,r=0){let key=[w,h,d,r].join();return mesh(p,geos[key]??=(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d)),c,x,y,z)}
function label(p,str,x,y,z,w,h,angle=0,col='white'){let el=document.createElement('canvas');el.width=512;el.height=128;let ctx=el.getContext('2d');ctx.fillStyle=col;ctx.font='italic 900 96px Arial';ctx.textAlign='center';ctx.fillText(str,256,98,490);let tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;let q=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),x,y,z);q.rotation.y=angle;return q}
b(bus,ink,0,.46,0,2.48,.45,11.8,.14)
b(bus,paint,0,.94,0,2.65,1.28,12,.21)
b(bus,0x293243,0,1.58,0,2.54,.08,11.7)
b(lid,paint,0,3.66,0,2.64,.23,11.93,.11)
b(lid,0x243653,0,3.81,-1,1.9,.16,6,.08)
b(lid,0x263451,0,3.55,0,2.5,.08,11.8)
b(bus,glass,0,2.52,5.88,2.61,2.14,.18,.09).rotation.x=-.092
b(bus,ink,0,2.55,-5.88,2.6,2.14,.17,.08)
b(bus,ink,0,1.28,5.97,2.53,.47,.1,.05)
label(bus,'NIGHTLINE',0,1.32,6.03,1.28,.22)
b(bus,ink,0,.66,6,1.54,.42,.04,.02)
for(let j=0;j<4;j++)b(bus,0x43516a,0,.52+j*.09,6.03,1.4,.018,.02)
b(bus,amber,0,.59,6.06,.52,.14,.03)
for(let s of [-1,1]){
let x=1.29*s
b(bus,glass,x,2.57,-.69,.055,2.02,10.42)
if(s<0)b(bus,glass,x,2.55,5.15,.06,2,1.25)
for(let j=0;j<=7;j++)b(bus,ink,x,2.56,-5.82+1.47*j,.09,2.02,.065)
b(bus,ink,x,2.53,5.78,.11,2.13,.15).rotation.x=-.092
b(bus,ink,x,1.67,-.67,.09,.27,10.53)
b(bus,trim,1.337*s,1.55,-.7,.025,.035,10.46)
b(bus,ink,1.322*s,.45,0,.03,.11,11.6)
label(bus,'NIGHTLINE',1.34*s,1.07,0,3.8,.58,s*Math.PI/2)
for(let j=0;j<5;j++){b(bus,amber,1.34*s,.55,-5.5+j*2.72,.02,.055,.18);b(bus,0x182e55,1.329*s,.93,-5.56+j*2.4,.01,.96,.018)}
for(let z of [-4.32,-2.94,3.65]){
for(let [r,dx,col] of [[.69,1.34,ink],[.6,1.38,0x090d16],[.4,1.401,trim],[.32,1.42,0x273347],[.215,1.43,0xe2e5ef],[.115,1.45,ink]]){
mesh(bus,new T.CylinderGeometry(r,r,.06,40),col,dx*s,.66,z).rotation.z=Math.PI/2}
for(let a=0;a<6.28;a+=Math.PI/4)mesh(bus,new T.SphereGeometry(.036,8,6),trim,1.46*s,.66+.27*Math.cos(a),z+.27*Math.sin(a))
}
b(bus,ink,s*1.04,.94,5.978,.51,.47,.09,.04)
for(let y of [.89,1.01])b(bus,led,s*1.04,y,6.035,.43,.052,.04).rotation.z=s*.14
b(bus,ink,1.48*s,3.28,5.72,.57,.09,.14,.04)
b(bus,paint,1.72*s,2.98,5.75,.18,.64,.27,.08)
b(bus,0xff392d,s*1.1,1,-5.99,.19,.81,.07)
b(lid,led,.48*s,3.49,0,.07,.045,11.6)
b(lid,0x36435e,.99*s,3.34,0,.58,.27,11.5,.06)
b(bus,amber,.31*s,1.63,0,.021,.016,11)
}
b(door,ink,1.335,1.99,5.1,.09,3.13,1.22)
b(door,glass,1.39,2.18,5.1,.03,2.51,1.04)
b(door,trim,1.42,1.58,4.67,.04,.43,.04)
b(bus,ink,-.54,1.93,5.48,1.35,.55,.52,.08)
mesh(bus,new T.TorusGeometry(.26,.028,8,32),ink,-.62,2.26,5.11).rotation.x=.68
const steps=group(bus);for(let j=0;j<3;j++)b(steps,trim,1.48+j*.18,1.36-j*.31,5.1,.29,.12,1.08)
let shadow=document.createElement('canvas');shadow.width=shadow.height=256;let ctx=shadow.getContext('2d');ctx.filter='blur(12px)';ctx.fillStyle='#000d';ctx.fillRect(38,26,180,204)
mesh(bus,new T.PlaneGeometry(4.9,15.3),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false}),0,.005,0).rotation.x=-Math.PI/2
const chairs=[],chosen=new Set,blocked=[1,4,7,13,20,21]
for(let j=0;j<28;j++){
let p=group(bus),id='ABCD'[j%4]+(1+Math.floor(j/4)),taken=blocked.includes(j),mat=new T.MeshStandardMaterial({color:taken?0x393b42:0x2657b0})
p.position.set([-.94,-.49,.49,.94][j%4],1.63,3.4-1.38*Math.floor(j/4))
p.userData={id,taken,mat};chairs.push(p)
b(p,ink,0,.24,0,.29,.48,.35)
b(p,mat,0,.47,0,.43,.18,.63,.07)
b(p,mat,0,.91,-.26,.44,.94,.18,.075).rotation.x=-.13
b(p,taken?0x565861:0xbfd6fa,0,1.26,-.235,.38,.26,.15,.06)
for(let s of [-1,1])b(p,ink,s*.209,.67,.05,.042,.065,.48,.02)
let badge=label(p,taken?'×':id,0,.94,-.118,1.03,.23);badge.rotation.x=-.12
let top=label(p,taken?'×':id,0,1.41,0,1.19,.29);top.rotation.x=-Math.PI/2;p.userData.top=top
}
const wall=new T.MeshStandardMaterial({color:0xc19a73}),wood=0x835336
let fabric=0x2657b0,previewSeat=null,pitch=0
const lights=[]
for(let side of [-1,1]){
for(let r=0;r<8;r++){
let z=4.06-r*1.38
b(bus,wall,side*1.221,2.01,z,.083,.81,1.38)
b(bus,wood,side*1.17,2.415,z,.13,.046,1.38)
b(bus,wall,side*1.218,2.86,z+.61,.1,.93,.083)
b(lid,wall,side*.72,3.355,z,.065,.245,1.36,.025)
b(lid,trim,side*.68,3.34,z,.03,.033,.21)
b(lid,amber,side*.68,3.225,z,.035,.018,1.36)
}}
b(bus,wall,0,2.55,-5.72,2.44,1.89,.09)
b(bus,wood,0,2,-5.47,2.28,.8,.4,.04)
for(let i=-1;i<2;i++){b(bus,wall,i*.735,2,-5.25,.71,.72,.04);b(bus,trim,i*.735,2.22,-5.21,.21,.028,.03)}
b(bus,ink,0,2.91,-5.63,1.23,.64,.06,.03)
label(bus,'NIGHTLINE',0,2.91,-5.58,1.04,.23)
for(let i=0;i<28;i++){
let c=chairs[i],{x,z}=c.position
b(c,wood,0,.87,-.398,.35,.36,.038,.018).rotation.x=-.13
b(c,trim,0,1.06,-.45,.105,.025,.03)
b(c,ink,0,.25,.46,.34,.05,.19,.02).rotation.x=-.33
b(c,0x182a47,0,.61,-.13,.31,.14,.115,.04)
b(lid,ink,x,3.188,z+.17,.185,.065,.19,.025)
let bulb=new T.MeshBasicMaterial({color:0xffdf99})
b(lid,bulb,x,3.149,z+.17,.129,.022,.133,.011)
b(c,bulb,.17,.69,.18,.045,.02,.053)
let pool=new T.MeshBasicMaterial({color:0xffc467,transparent:true,opacity:.13,depthWrite:false})
let glow=b(c,pool,0,.566,.068,.36,.006,.36,.003)
Object.assign(c.userData,{bulb,glow,on:true})
which.add(new Option('Seat '+c.userData.id,i))
}
for(let i=0;i<4;i++){let light=new T.PointLight(0xffd18b,.35,1.32,1.6);bus.add(light);lights.push(light)}
function lightFrame(){
let closest=chairs.filter(c=>c.userData.on).sort((a,b)=>Math.abs(a.position.z-camera.position.z)-Math.abs(b.position.z-camera.position.z))
lights.forEach((l,i)=>{let c=closest[i];l.intensity=c&&mode!=='roof'&&mode!=='outside'?.36:0;if(c)l.position.set(c.position.x,3.09,c.position.z+.17)})
}
function refreshLights(){
for(let c of chairs){
let {mat,bulb,glow,on}=c.userData
bulb.color.setHex(on?0xffdf97:0x46516b);glow.visible=on
mat.emissive.setHex(on?0x35200b:0)
}
let active=chairs[which.selectedIndex].userData.on
lamp.textContent=active?'Light on':'Light off';lamp.setAttribute('aria-pressed',active)
}
which.onchange=refreshLights
lamp.onclick=()=>{let u=chairs[which.selectedIndex].userData;u.on=!u.on;refreshLights()}
allOn.onclick=allOff.onclick=e=>{chairs.forEach(c=>c.userData.on=e.target===allOn);refreshLights()}
refreshLights()
function chips(el,colors,apply){
for(let [name,val] of Object.entries(colors)){
let chip=document.createElement('button');chip.className='chip';chip.title=name;chip.setAttribute('aria-label',name);chip.style.background='#'+val.toString(16).padStart(6,'0')
chip.setAttribute('aria-pressed',!el.children.length)
chip.onclick=()=>{for(let other of el.children)other.setAttribute('aria-pressed',other===chip);apply(val)}
el.append(chip)
}}
chips(paints,{Sand:0xc19a73,Sage:0x608972,Ivory:0xf4e5cf,Slate:0x516386,Clay:0xad5140},val=>wall.color.setHex(val))
chips(fabrics,{Ocean:0x2657b0,Forest:0x16564c,Cognac:0xa75122,Plum:0x6c3154,Graphite:0x343c48},val=>{fabric=val;update()})
custom.onclick=()=>studio.hidden=false
dismiss.onclick=()=>studio.hidden=true
visit.onclick=()=>{previewSeat=chairs[which.selectedIndex];studio.hidden=true;view('sit')}
function move(delta){sideStep=clamp(sideStep+delta*Math.sin(look),-.18,.18);walk=Math.max(-4.77,Math.min(4.82,walk-delta*Math.cos(look)))}
forward.onclick=()=>move(1.38);reverse.onclick=()=>move(-1.38)
window.addEventListener('keydown',e=>{
if(mode!=='aisle'||modal.open||!studio.hidden||e.target.matches('input,select'))return
if(['w','ArrowUp'].includes(e.key))move(.27)
if(['s','ArrowDown'].includes(e.key))move(-.27)
if(['a','ArrowLeft'].includes(e.key))strafe(-.08)
if(['d','ArrowRight'].includes(e.key))strafe(.08)
})
let currentTrip=null
let k=0,mode='outside',yaw=.86,height=.125,zoom=1,walk=4.82,look=0,last=null,phase=0,switched=0,depart=0
const names=['ORION','NOVA','ATLAS','VEGA','LUNA'],prices=[899,799,999,849,1099],colors=[0x184ebd,0xb93225,0x087674,0x7030ae,0xb68738]
for(let c of ['Ahmedabad','Mumbai','Surat','Pune','Udaipur']){originCity.add(new Option(c));dest.add(new Option(c))}
dest.selectedIndex=1
let d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());day.min=d.toISOString().slice(0,10);d.setDate(d.getDate()+1);day.value=d.toISOString().slice(0,10)
swap.onclick=()=>[originCity.value,dest.value]=[dest.value,originCity.value]
function coach(i){k=(i+5)%5;paint.color.setHex(colors[k]);series.textContent='Overnight collection   /   0'+(k+1)+' of 05';model.textContent=names[k];spec.textContent=['Premium','Classic','Executive','Comfort','First Class'][k]+' AC · '+(20+k%4)+':'+(k%2?'30':'00');fare.textContent='₹'+prices[k]+' / seat';yaw=.86;zoom=1;switched=performance.now();model.animate([{opacity:0,transform:'translateY(20px) scaleX(.82)'},{opacity:1,transform:'scaleX(.82)'}],{duration:600})}
prev.onclick=()=>coach(k-1);next.onclick=()=>coach(k+1);coach(0)
function view(v){
comfort.hidden=v!=='sit'
if(v==='sit') syncComfort()

guide.hidden=v!=='guide';freeTour.hidden=!['aisle','sit','roof'].includes(v)
stage.classList.toggle('guided',v==='guide');stage.classList.toggle('inside',!guide.hidden?false:v!=='outside')
tickets.hidden=v==='guide'

mode=v;look=0;pitch=0;tourUI.hidden=v==='guide'||v==='outside'||v==='board';walker.hidden=v!=='aisle';studio.hidden=true;let ext=v==='outside'
arrows.hidden=titleBlock.hidden=search.hidden=!ext;controls.hidden=tip.hidden=ext||v==="guide"
for(let a of [roof,aisle,sit])a.classList.toggle('active',a.id===v)
tip.textContent=v==='board'?'Boarding '+names[k]:v==='aisle'?'Hold arrows to walk · Drag to look':v==='roof'?'Tap seats to select · × Taken':'Drag to look around · '+(previewSeat||last)?.userData.id
for(let c of chairs)c.userData.top.visible=false
update()
}
function update(){summary.textContent=chosen.size?[...chosen].join(', ')+'  ·  ₹'+(currentTrip?.price??prices[k])*chosen.size:'Select an available seat';review.disabled=sit.disabled=!chosen.size
for(let c of chairs)if(!c.userData.taken)c.userData.mat.color.setHex(chosen.has(c.userData.id)?0x00cb86:fabric)}
function pop(t,html,side=false){heading.textContent=t;content.innerHTML=html;modal.className=side?'review':'';if(!modal.open)modal.showModal()}
closeBtn.onclick=()=>modal.close()
enter.onclick=()=>{if(originCity.value===dest.value)return pop('Choose another city','<p>Please select a different destination.</p>');if(!day.reportValidity())return;findTrips()}
out.onclick=()=>{chosen.clear();view('outside')}
aisle.onclick=()=>{walk=4.82;view('aisle')};roof.onclick=()=>view('roof');sit.onclick=()=>{previewSeat=null;view('sit')}
view('outside')
let start=null,ray=new T.Raycaster(),clamp=T.MathUtils.clamp
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,yaw,height,walk,look,pitch,mode==="guide"?goal:0]}
cv.onpointermove=e=>{if(!start)return;let dx=e.clientX-start[0],dy=e.clientY-start[1]
if(mode==='outside'&&-dy>18&&Math.abs(dy)>Math.abs(dx)*1.3)guided()
if(mode==='guide'){seek(start[7]-dy/(cv.clientHeight*3.7));return}
if(mode==='outside'){yaw=start[2]-dx*.009;height=clamp(start[3]+dy*.004,.01,.64)}
else if(mode==='aisle'||mode==='sit'){pitch=clamp(start[6]+dy*.005,-1,1);look=start[5]-dx*.007}}
cv.onwheel=e=>{e.preventDefault();if(mode==='outside'&&e.deltaY>0&&!e.ctrlKey)guided()
if(mode==='guide'){seek(goal+e.deltaY/4600);return}
if(mode==='outside')zoom=clamp(zoom+e.deltaY*.0008,.65,1.35);else if(mode==='aisle')move(e.deltaY*.004)}
cv.onpointercancel=()=>start=null
cv.onpointerup=e=>{let a=start;start=null;if(!a||Math.hypot(e.clientX-a[0],e.clientY-a[1])>7||!['roof','aisle'].includes(mode))return
ray.setFromCamera({x:e.clientX/cv.clientWidth*2-1,y:1-e.clientY/cv.clientHeight*2},camera)
let obj=ray.intersectObjects(chairs,true).find(h=>!h.object.isMesh||h.object.geometry.type!=='PlaneGeometry')?.object
if(!obj)return;while(!chairs.includes(obj))obj=obj.parent
which.selectedIndex=chairs.indexOf(obj);refreshLights();let {id,taken}=obj.userData;if(taken)return
if(chosen.has(id))chosen.delete(id);else if(chosen.size<6)chosen.add(id)
last=chairs.find(c=>c.userData.id===[...chosen].at(-1));update()}
let target=V(),clock=new T.Clock,first=true
function frame(now){
let dt=Math.min(.09,clock.getDelta());advanceCabin(dt);let f=first?1:1-Math.exp(-dt*6),aspect=camera.aspect,dist=Math.max(17.6,12.7/aspect)*zoom,eye,aim,fov=38
steps.visible=mode==='board';door.position.z+=((mode==='board'||mode==='aisle'?-1.23:0)-door.position.z)*f
lid.position.y+=((mode==='roof'?19:0)-lid.position.y)*f;lid.visible=lid.position.y<5
glass.opacity+=((mode==='outside'?.88:.28)-glass.opacity)*f
bus.position.z=depart?Math.min(40,((now-depart)/230)**2):-14*Math.max(0,1-(now-switched)/950)**3
if(depart&&now-depart>1900){depart=0;switched=now}
if(mode==='guide'){
 [eye,aim,fov]=tourFrame(now,dt);f=1
}else if(mode==='outside'){
let a=yaw+.035*Math.sin(now*.0006),dy=height*dist
eye=V(Math.sin(a)*dist,1.8+dy,Math.cos(a)*dist);aim=V(0,1.82+(aspect<.85?-.016:.018)*dist,0)
}else if(mode==='board'){
let t=now-phase;eye=t<1050?V(4,2.2,5.12):V(.18,2.9,5.06);aim=t<1100?V(0,2.2,5.1):V(0,2.5,1);fov=64;tip.textContent='Boarding '+names[k];if(t>1850)view('aisle')
}else if(mode==='roof'){
eye=V(0,aspect<1?15:17,1.34);aim=V(0,2,-.42);fov=aspect<1?64:56
}else{
let seated=mode==='sit';eye=seated?(previewSeat||last).position.clone().add(V(0,1.17,.04)):V(sideStep,3.03,walk)
aim=eye.clone().add(V(Math.sin(look),(seated?-.06:-.23)+pitch,(seated?1:-1)*Math.cos(look)));fov=aspect<1?92:76}
camera.position.lerp(eye,f);target.lerp(aim,f);camera.lookAt(target);camera.fov+=(fov-camera.fov)*f;camera.updateProjectionMatrix()
for(let [l,p] of ambient)l.intensity=p*exposure*(mode==='outside'?1:brightness.value/100)
scene.userData.brightness=exposure*(mode==='outside'?1:brightness.value/100);lightFrame();renderer.render(scene,camera);capture();positionKeys();first=false;loading.hidden=true;requestAnimationFrame(frame)}
requestAnimationFrame(frame)
function toggleSeat(c){
if(c.userData.taken)return
let id=c.userData.id
if(chosen.has(id))chosen.delete(id);else if(chosen.size<6)chosen.add(id)
last=chairs.find(x=>x.userData.id===[...chosen].at(-1));update()
}
for(let c of chairs){
let key=document.createElement('button');stage.append(key);key.className='seatKey';key.hidden=true;key.textContent=c.userData.taken?'×':c.userData.id;key.disabled=c.userData.taken;key.onclick=()=>{which.selectedIndex=chairs.indexOf(c);refreshLights();toggleSeat(c)};c.userData.key=key
}
function positionKeys(){
for(let c of chairs){
let {key,id}=c.userData;key.hidden=mode!=='roof'
if(key.hidden)continue
let v=c.position.clone().add(V(0,1.4,0)).project(camera)
key.style.left=(50+50*v.x)+'%';key.style.top=(50-50*v.y)+'%';key.classList.toggle('selected',chosen.has(id))
}}

// Tour camera coordinates are in the coach's local frame.
let progress=0,goal=0,playback=null,writer=null,sideStep=0,output=null
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const stops=[
[0,'Meet the coach'],[.14,'At the door'],[.29,'Welcome aboard'],[.44,'The main aisle'],[.58,'Reading lights'],[.69,'Personal space'],[.82,'Rear cabin'],[.94,'The view forward']]
const clips=[[0,1,24],[0,.38,9],[.35,1,15],[.53,.72,6]]
const backdrop=new Image();backdrop.src='track.jpg'
const ambient=scene.children.filter(c=>c.isLight).map(c=>[c,c.intensity])
brightness.oninput=()=>{led.color.setScalar(+brightness.value/100);refreshLights()}
tint.oninput=()=>{wall.color.set(tint.value);for(let c of paints.children)c.setAttribute('aria-pressed','false')}
paints.addEventListener('click',()=>tint.value='#'+wall.color.getHexString())
leftward.onclick=()=>strafe(-.14);rightward.onclick=()=>strafe(.14)
function strafe(d){sideStep=clamp(sideStep+d*Math.cos(look),-.18,.18);walk=clamp(walk+d*Math.sin(look),-4.76,4.82)}
function guided(t=0){
 if(writer)return
 playback=null;progress=goal=t;view('guide');first=true;depart=0;switched=-2000
 statusText.textContent='Scroll or swipe up to walk through the coach'
}
hint.onclick=freeTour.onclick=()=>guided()
homeTour.onclick=()=>{halt();view('outside');first=true}
free.onclick=()=>{
 halt();walk=clamp(camera.position.z,-4.76,4.82);sideStep=0
 view('aisle');look=progress>.87?Math.PI:0;first=true
}
function seek(t){
 if(writer)return
 halt();goal=clamp(t,0,1)
 if(reduced)progress=goal
}
scrub.oninput=()=>{seek(scrub.value/1000);progress=goal}
function halt(){
 playback=null;play.textContent='▶ Preview'
 if(writer&&writer.rec.state==='recording')writer.rec.stop()
}
function runClip(){
 const [a,b,d]=clips[shot.selectedIndex]
 progress=goal=a;playback={a,b,d,start:performance.now()};play.textContent='■ Stop'
}
play.onclick=()=>playback?halt():runClip()
record.onclick=()=>{
 if(writer){halt();return}
 try{
 const surface=document.createElement('canvas')
 surface.width=cv.width;surface.height=cv.height
 const ctx=surface.getContext('2d'),stream=surface.captureStream(30)
 const mime=['video/mp4','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))
 const rec=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:8000000}:{}),chunks=[]
 rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
 rec.onstop=()=>{
 stream.getTracks().forEach(t=>t.stop());writer=null;record.textContent='● Record'
 for(let el of [play,shot,scrub,free,homeTour])el.disabled=false
 if(!chunks.length){statusText.textContent='No frames recorded. Try another browser.';return}
 if(output)URL.revokeObjectURL(output)
 output=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType}))
 saveClip.href=output;saveClip.download='Nightline-'+names[k]+(rec.mimeType.includes('mp4')?'.mp4':'.webm')
 saveClip.hidden=false;statusText.textContent='Clip ready. Tap Save clip to download.'
 }
 rec.start();writer={ctx,rec};saveClip.hidden=true;record.textContent='■ Stop'
 for(let el of [play,shot,scrub,free,homeTour])el.disabled=true
 runClip()
 }catch{statusText.textContent='Recording unavailable here. Try Chrome or use screen recording.'}
}
function capture(){
 if(!writer)return
 const {ctx}=writer,{width:w,height:h}=ctx.canvas
 ctx.fillStyle='#172642';ctx.fillRect(0,0,w,h)
 if(backdrop.naturalWidth){let s=Math.max(w/backdrop.width,h/backdrop.height);ctx.drawImage(backdrop,(w-backdrop.width*s)/2,(h-backdrop.height*s)/2,backdrop.width*s,backdrop.height*s)}
 if(night)ctx.drawImage(sky,0,0,w,h);ctx.drawImage(cv,0,0,w,h)
}
function tourFrame(now,dt){
 if(playback){
 let {a,b,d,start}=playback,t=clamp((now-start)/(1000*d),0,1)
 progress=goal=a+(b-a)*t
 statusText.textContent=(writer?'Recording · ':'Preview · ')+Math.ceil(d*(1-t))+' s'
 if(t>=1)halt()
 }else{
 progress+=(goal-progress)*(1-Math.exp(-dt*8))
 if(!writer&&saveClip.hidden&&!statusText.textContent.startsWith('Recording unavailable')&&!statusText.textContent.startsWith('No frames'))statusText.textContent=goal>.998?'Explore freely to change paint, lights or seats':'Scroll or swipe up to walk through the coach'
 }
 scrub.value=progress*1000
 let j=stops.reduce((n,[t],i)=>progress>=t?i:n,0)
 if(j!==activeStop){activeStop=j;Array.from(markers.children).forEach((el,i)=>el.setAttribute('aria-current',i===j))}
 chapter.textContent=names[k]+'   /   0'+(j+1)+' OF 08';caption.textContent=stops[j][1]
 const a=camera.aspect,dist=Math.max(16,9/a),wide=a<1?91:76
 const path=[
 [0,.76*dist,3.7,.65*dist,0,1.75,0,41],
 [.11,7,2.6,7.4,.5,2.1,4.7,58],
 [.19,4,2.16,5.14,.2,2.35,5.1,67],
 [.26,1.62,2.77,5.1,0,2.7,5,wide],
 [.32,.09,3,5.06,0,2.61,3.5,wide],
 [.4,0,3,4.32,0,2.38,1.5,wide],
 [.53,0,2.98,2.36,0,2.36,-.5,wide],
 [.61,0,2.76,1.26,.84,3.14,.81,wide],
 [.69,0,2.69,1.03,.78,2.32,.58,wide],
 [.75,0,2.95,.18,0,2.39,-2.6,wide],
 [.85,0,2.98,-3.08,0,2.52,-5.6,wide],
 [.91,0,2.91,-4.68,-1,2.54,-4.7,wide],
 [1,0,2.93,-4.73,0,2.32,-1.4,wide]]
 let i=1;while(i<path.length-1&&path[i][0]<progress)i++
 const u=path[i-1],v=path[i],t=(progress-u[0])/(v[0]-u[0])
 const [,x,y,z,l,h,r,fov]=u.map((n,i)=>n+(v[i]-n)*t)
 door.position.z=-1.27*T.MathUtils.smoothstep(progress,.11,.2)
 steps.visible=progress>.13;glass.opacity=.88-.63*T.MathUtils.smoothstep(progress,.17,.3)
 lid.visible=true;lid.position.y=0
 return [V(x,y,z),V(l,h,r),fov]
}
window.addEventListener('keydown',e=>{
 if(mode!=='guide'||modal.open||writer||e.target.matches('input,select'))return
 let d={ArrowUp:-1,ArrowDown:1,PageDown:1,PageUp:-1}[e.key]
 if(d){e.preventDefault();seek(goal+d*.05)}
})

// The night backdrop is drawn once per resize and reused for recording.
let night=false,exposure=1,activeStop=-1,curtainsClosed=false
const sky=document.createElement('canvas');sky.id='skyline';sky.hidden=true;stage.prepend(sky)
function city(){
 const w=sky.width=stage.clientWidth*1.5,h=sky.height=stage.clientHeight*1.5,g=sky.getContext('2d')
 let seed=449,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const fill=(x,y,a,d,c)=>{g.fillStyle=c;g.fillRect(x,y,a,d)}
 const gradient=g.createLinearGradient(0,0,0,h)
 ;[[0,'#040d27'],[.34,'#253b70'],[.59,'#cb8582'],[.61,'#304567'],[1,'#080f21']].forEach(([p,c])=>gradient.addColorStop(p,c))
 fill(0,0,w,h,gradient)
 for(let i=0;i<220;i++)fill(rand()*w,rand()*h*.45,rand()*2+1,1.6,'#ffffff95')
 const moon=g.createRadialGradient(w*.8,h*.235,1,w*.8,h*.235,h*.13)
 moon.addColorStop(0,'#ffefd1');moon.addColorStop(.19,'#ffeac5');moon.addColorStop(.2,'#ffdda340');moon.addColorStop(1,'#ffcf8b00')
 fill(0,0,w,h,moon)
 for(let j=0;j<3;j++)for(let x=0;x<w;){
 let a=24+rand()*68,y=h*(.58-rand()*(.23-.05*j)),base=h*.62
 fill(x,y,a,base-y,['#394572','#222f56','#0e1c38'][j])
 for(let q=x+5;q<x+a-4;q+=9)for(let v=y+6;v<base;v+=13)if(rand()>.57)fill(q,v,4,5,rand()>.55?'#ffd590b0':'#abcaff90')
 x+=a+rand()*8
 }
 fill(0,h*.62,w,5,'#0d182d')
 for(let i=0;i<80;i++){let x=rand()*w;fill(x,h*.62,rand()*6,h*rand()*.3,rand()>.5?'#ffcd8714':'#abcaff16')}
 for(let i=0;i<7;i++)fill(0,h*(.63+i*i*.007),w,1.5,'#becfea23')
}
city();addEventListener('resize',city)
const drapes=group(bus),rail=new T.MeshBasicMaterial({color:0x8fcaff})
for(const side of [-1,1]){
 b(bus,rail,.295*side,1.627,-.3,.012,.012,10.2)
 b(lid,rail,.61*side,3.46,-.3,.022,.03,10.42)
 for(let row=0;row<7;row++){
 const z=3.39-row*1.38
 b(drapes,0x28395b,1.153*side,2.823,z,.03,.81,1.38)
 b(bus,0x38486b,1.13*side,2.82,z-.57,.06,.8,.087,.02)
 b(bus,0xbb9259,1.13*side,2.76,z-.57,.068,.056,.095)
 b(bus,rail,.288*side,1.66,z,.034,.027,.18)
 }
}
drapes.visible=false
b(bus,0x172440,0,1.624,-.24,.55,.007,10.36)
for(const c of chairs){
 const table=group(c);table.position.set(0,.74,.52)
 b(table,wood,0,0,0,.388,.034,.27,.016)
 b(table,trim,0,-.028,0,.39,.023,.275,.009)
 b(table,ink,.105,.019,.025,.096,.005,.096,.002)
 table.visible=false;table.rotation.x=Math.PI/2;c.userData.table=table;c.userData.tableOpen=false
 for(const s of [-1,1]){
 b(c,0x172644,s*.176,1.245,-.164,.064,.25,.134,.03)
 b(c,0xbfa172,s*.212,.706,.04,.034,.015,.33,.007)
 }
}
function mood(i){
 night=i!==0;sky.hidden=!night;stage.classList.toggle('night',night)
 nightSwitch.textContent=night?'☀ Day':'☾ Night';nightSwitch.setAttribute('aria-pressed',night)
 exposure=[1,.78,.47][i]
 ambient[0][0].color.setHex([0xfff7ed,0xffbe91,0x93b9ff][i])
 ambient[1][0].color.setHex([0xffedd3,0xffbc80,0xd4e6ff][i])
 ambient[2][0].color.setHex([0xffbb7d,0xff8956,0x7b9dff][i])
 rail.color.setHex([0xbadfff,0xffb952,0x58e7ff][i])
 led.color.setHex([0xeaffff,0xffdfa5,0x9ccaff][i]).multiplyScalar(+brightness.value/100)
 Array.from(moods.children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
}
Array.from(moods.children).forEach((el,i)=>el.onclick=()=>mood(i))
nightSwitch.onclick=()=>mood(night?0:2);mood(0)
brightness.oninput=()=>mood(Array.from(moods.children).findIndex(b=>b.getAttribute('aria-pressed')==='true'))
curtainBtn.onclick=()=>{curtainsClosed=!curtainsClosed;drapes.visible=curtainsClosed;curtainBtn.textContent=curtainsClosed?'Open curtains':'Close curtains'}
resetDesign.onclick=()=>{
 brightness.value=100;mood(0);paints.firstElementChild.click();fabrics.firstElementChild.click()
 if(curtainsClosed)curtainBtn.click()
 for(const c of chairs){c.userData.tableOpen=false;c.userData.on=true}
 refreshLights();syncComfort()
}
function syncComfort(){
 const c=previewSeat||last;if(!c)return
 which.selectedIndex=chairs.indexOf(c);refreshLights()
 trayButton.textContent=c.userData.tableOpen?'Stow table':'Open table'
 seatLamp.textContent=c.userData.on?'Light on':'Light off'
 tip.textContent='Seat '+c.userData.id+' · Drag to look around'
}
trayButton.onclick=()=>{let seat=(previewSeat||last).userData;seat.tableOpen=!seat.tableOpen;pitch=seat.tableOpen?-.68:0;look=0;syncComfort()}
seatLamp.onclick=()=>{const c=(previewSeat||last).userData;c.on=!c.on;syncComfort()}
nextSeat.onclick=()=>{let j=chairs.indexOf(previewSeat||last);previewSeat=chairs[(j+1)%28];view('sit');first=true}
lamp.addEventListener('click',()=>{if(mode==='sit'&&chairs[which.selectedIndex]===(previewSeat||last))syncComfort()})
dismiss.addEventListener('click',()=>{if(mode==='sit')syncComfort()})
stops.forEach(([t,name],i)=>{
 let btn=document.createElement('button');btn.textContent=i+1;btn.title=name;btn.setAttribute('aria-label','Go to '+name)
 btn.onclick=()=>{if(!writer){seek(Math.min(1,t+.038));progress=goal}}
 markers.append(btn)
})
let motion=null
for(let [el,fn,dir] of [[forward,move,1],[reverse,move,-1],[leftward,strafe,-1],[rightward,strafe,1]]){
 el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);fn(dir*.105);motion={fn,dir}}
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>motion=null
 el.onclick=e=>{if(!e.detail)fn(dir*.22)}
 el.oncontextmenu=e=>e.preventDefault()
}
addEventListener('blur',()=>motion=null)
function advanceCabin(dt){
 if(mode!=='aisle'||modal.open||!studio.hidden)motion=null
 if(motion)motion.fn(motion.dir*dt*1.6)
 for(const {userData:u} of chairs){
  const angle=u.tableOpen?0:Math.PI/2
  if(Math.abs(u.table.rotation.x-angle)<.006){u.table.rotation.x=angle;u.table.visible=u.tableOpen;continue}
  u.table.visible=true
  u.table.rotation.x+=(angle-u.table.rotation.x)*(reduced?1:1-Math.exp(-dt*12))
 }
}

import { attachBooking } from "./booking.js"
const {findTrips}=attachBooking({
 open(title,markup){pop(title,markup);modal.className='booking'},
 select(trip){
  currentTrip=trip;chosen.clear();last=null;previewSeat=null;
  if(!trip.sample)return
  coach(trip.i);switched=-2000
  for(const c of chairs){
   const u=c.userData;u.taken=trip.blocked.includes(u.id);u.key.disabled=u.taken
   u.key.textContent=u.taken?'×':u.id;u.key.setAttribute('aria-label',u.taken?u.id+' unavailable':u.id)
   if(u.taken)u.mat.color.setHex(0x393b42)
  }
  modal.close();view('roof');first=true
 },
 current:()=>currentTrip,
 seatStates:()=>currentTrip&&!currentTrip.sample?Array.from({length:currentTrip.capacity},(_,i)=>{
  const id='ABCD'[i%4]+(1+Math.floor(i/4));return {id,taken:currentTrip.blocked.includes(id)}
 }):chairs.map(c=>({id:c.userData.id,taken:c.userData.taken})),
 toggle(id){if(currentTrip&&!currentTrip.sample){if(chosen.has(id))chosen.delete(id);else if(chosen.size<6)chosen.add(id);return}const chair=chairs.find(c=>c.userData.id===id);if(chair)toggleSeat(chair)},
 focusSeat(id){previewSeat=chairs.find(c=>c.userData.id===id);if(previewSeat){view('sit');first=true}},

 selected:()=>[...chosen],
 refresh(){view('roof')},
 home(){chosen.clear();currentTrip=null;view('outside')}
})
