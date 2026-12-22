import { inventoryTrip, inventorySearch, operatorApi } from './operators.mjs'
const cities=['Ahmedabad','Mumbai','Surat','Pune','Udaipur']
const stations=[['Paldi','Satellite'],['Borivali','Andheri'],['Adajan','Varachha'],['Wakad','Shivajinagar'],['Udiapole','Fatehpura']]
const routes=[[0,9,4,12,5],[9,0,6,4,15],[4,6,0,8,9],[12,4,8,0,17],[5,15,9,17,0]]
const fleet=['Orion','Nova','Atlas','Vega','Luna']
const seatIDs=Array.from({length:60},(_,i)=>'ABCD'[i%4]+(1+Math.floor(i/4)))
const unavailable=['B1','A2','D2','B4','A6','B6']
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
const fail=(error,status=400)=>reply({error},status)
const dateAt=t=>new Date(t+19800000).toISOString().slice(0,10)
function tripInfo(key){
 if(typeof key!=='string'||!/^\d{4}-\d\d-\d\d:[0-4]:[0-4]:[0-4]$/.test(key))return
 let [date,a,b,i]=key.split(':')
 const departure=Date.parse(date+'T'+['20:00','20:30','22:00','23:30','08:00'][i]+':00+05:30')
 if(!Number.isFinite(departure)||dateAt(departure)!==date||a===b)return
 const hours=routes[a][b],price=hours*70+[269,169,369,219,469][i]
 return {key,date,i:+i,coach:fleet[i],from:cities[a],to:cities[b],pickup:stations[a],drop:stations[b],departure,arrival:departure+hours*3600000,price,hours,sample:true,capacity:28}
}
function occupied(rows, sample){return [...new Set([...(sample?unavailable:[]),...rows.flatMap(x=>JSON.parse(x.seats))])]}
async function handle(request,env){
 const url=new URL(request.url),path=url.pathname
 if(!path.startsWith('/api/')){
 const item=files[path==='/'?'/index.html':path]
 if(!item)return new Response('Not found',{status:404})
 return new Response(item[0]==='image/jpeg'?Uint8Array.from(atob(item[1]),c=>c.charCodeAt(0)):item[1],{headers:{'Content-Type':item[0],'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}})
 }
 const uid=request.headers.get('oai-authenticated-user-id')
 if(!uid)return fail('Sign in to manage your trips.',401)
 if(path.startsWith('/api/coach-photo/')&&request.method==='GET'){
  const id=path.slice('/api/coach-photo/'.length)
  const coach=await env.DB.prepare('SELECT photo FROM coaches WHERE id=? AND (owner=? OR EXISTS(SELECT 1 FROM departures WHERE departures.coach=coaches.id AND published=1))').bind(id,uid).first()
  if(!coach)return fail('Photo not found.',404)
  return new Response(Uint8Array.from(atob(coach.photo),c=>c.charCodeAt(0)),{headers:{'Content-Type':'image/jpeg','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
 }
 if(request.method!=='POST'||!request.headers.get('content-type')?.startsWith('application/json')||request.headers.get('sec-fetch-site')==='cross-site')return fail('Invalid request.',403)
 const body=await request.json().catch(()=>null)
 if(!body||typeof body!=='object')return fail('Invalid data.')
 const now=Date.now(),q=(sql,...args)=>env.DB.prepare(sql).bind(...args)
 const active="(state='confirmed' OR (state='held' AND expires>?))"
 const lookup=async key=>tripInfo(key)??await inventoryTrip(q,key)
 if(path.startsWith('/api/operator/'))return operatorApi(path,body,uid,q,now,reply,fail)
 if(path==='/api/cities'){
  const {results}=await q('SELECT origin AS city FROM departures WHERE published=1 AND departure>? UNION SELECT destination AS city FROM departures WHERE published=1 AND departure>? LIMIT 500',now,now).all()
  return reply([...new Set([...cities,...results.map(r=>r.city)])].sort())
 }
 if(path==='/api/search'){
  if(typeof body.from!=='string'||typeof body.to!=='string'||body.from.length>50||body.to.length>50||body.from.toLowerCase()===body.to.toLowerCase()||typeof body.date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(body.date)||body.date<dateAt(now)||body.date>dateAt(now+90*86400000))return fail('Choose distinct cities and a departure within 90 days.')
  const a=cities.indexOf(body.from),b=cities.indexOf(body.to)
  const trips=await inventorySearch(q,body.from,body.to,body.date,now)
  if(!trips.length&&body.sample===true)trips.push(...fleet.map((_,i)=>tripInfo(body.date+':'+a+':'+b+':'+i)).filter(t=>t&&t.departure>now))
  if(!trips.length)return reply([])
  const result=await env.DB.batch(trips.map(t=>q('SELECT seats FROM reservations WHERE trip=? AND '+active,t.key,now)))
  return reply(trips.map((t,i)=>({...t,blocked:occupied(result[i].results,t.sample)})))
 }
 if(path==='/api/hold'){
 const t=await lookup(body.key),seats=body.seats
 if(!t||(!t.sample&&!t.published)||t.departure<=now||t.date>dateAt(now+90*86400000)||!Array.isArray(seats)||!seats.length||seats.length>6||new Set(seats).size!==seats.length||seats.some(s=>!seatIDs.slice(0,t.capacity).includes(s)||(t.sample&&unavailable.includes(s))))return fail('Choose 1–6 available seats on a future service.')
 const expires=Math.min(now+300000,t.departure),ref='NL-'+crypto.randomUUID().replaceAll('-','').slice(0,16).toUpperCase(),amount=t.price*seats.length
 const insert=q(`INSERT INTO reservations(ref,owner,trip,seats,amount,expires,departure,state,created)
 SELECT ?,?,?,?,?,?,?,'held',? WHERE (?=1 OR EXISTS(SELECT 1 FROM departures WHERE id=? AND published=1)) AND NOT EXISTS
 (SELECT 1 FROM reservations r,json_each(r.seats) s WHERE trip=? AND ${active} AND s.value IN (SELECT value FROM json_each(?)))`,ref,uid,t.key,JSON.stringify(seats),amount,expires,t.departure,now,t.sample?1:0,t.key,t.key,now,JSON.stringify(seats))
 const [,result]=await env.DB.batch([q("DELETE FROM reservations WHERE state='held' AND (expires<=? OR owner=?)",now,uid),insert])
 return result.meta.changes?reply({ref,amount,expires,now}):fail('Seats have changed. Refresh the trip and choose again.',409)
 }
 const present=async r=>({ref:r.ref,trip:await lookup(r.trip),seats:JSON.parse(r.seats),amount:r.amount,state:r.state,details:JSON.parse(r.details),expires:r.expires})
 if(path==='/api/mine'){
 const {results}=await q("SELECT * FROM reservations WHERE owner=? AND state!='held' ORDER BY created DESC LIMIT 100",uid).all()
 return reply(await Promise.all(results.map(present)))
 }
 if(typeof body.ref!=='string')return fail('Missing reference.')
 const get=()=>q('SELECT * FROM reservations WHERE ref=? AND owner=?',body.ref,uid).first()
 let row=await get()
 if(!row)return fail('Booking not found.',404)
 if(path==='/api/release'){
 await q("DELETE FROM reservations WHERE owner=? AND ref=? AND state='held'",uid,body.ref).run()
 return reply({ok:true})
 }
 if(path==='/api/cancel'){
 await q("UPDATE reservations SET state='cancelled', details=NULL WHERE owner=? AND ref=? AND state='confirmed' AND departure>?",uid,body.ref,now).run()
 row=await get()
 return row?.state==='cancelled'?reply(await present(row)):fail('Cancellation is unavailable after departure.',409)
 }
 if(path==='/api/confirm'){
 if(row.state==='confirmed')return reply(await present(row))
 const t=await lookup(row.trip),{pickup,drop,people}=body
 if(!t.pickup.includes(pickup)||!t.drop.includes(drop)||!Array.isArray(people)||people.length!==JSON.parse(row.seats).length||people.some(n=>typeof n!=='string'||!n.trim()||n.length>45))return fail('Complete every passenger and stop.')
 const details=JSON.stringify({pickup,drop,people:people.map(p=>p.trim())})
 await q("UPDATE reservations SET state='confirmed',details=? WHERE owner=? AND ref=? AND state='held' AND expires>?",details,uid,body.ref,Date.now()).run()
 row=await get()
 return row?.state==='confirmed'?reply(await present(row)):fail('Seat hold expired. Choose seats again.',409)
 }
 return fail('Unknown operation.',404)
}
export default {async fetch(req,env){try{return await handle(req,env)}catch{return fail('Booking service unavailable. Please try again.',503)}}}
