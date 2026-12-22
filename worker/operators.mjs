const routesSQL = `SELECT d.*, c.name AS coach_name, c.capacity, c.amenities, c.owner, o.name AS operator
 FROM departures d JOIN coaches c ON c.id=d.coach JOIN operators o ON c.owner=o.owner`
const clean = (value, max) => typeof value === 'string' && value.trim().length <= max ? value.trim() : ''
const stopList = value => [...new Set(clean(value, 360).split('\n').map(stop=>stop.trim()).filter(Boolean))].slice(0,6)
const timestamp = value => typeof value === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value) ? Date.parse(value+':00+05:30') : NaN

export function routeFromRow(row) {
 if (!row) return undefined
 return {
  key:row.id, date:row.service_date, coach:row.coach_name, operator:row.operator, photo:'/api/coach-photo/'+row.coach,
  capacity:row.capacity, from:row.origin, to:row.destination, pickup:JSON.parse(row.pickup), drop:JSON.parse(row.dropoff),
  amenities:JSON.parse(row.amenities), departure:row.departure, arrival:row.arrival, price:row.price,
  hours:Math.round((row.arrival-row.departure)/360000)/10, published:!!row.published
 }
}

export async function inventoryTrip(q, key) {
 if (typeof key!=='string'||!/^trip-[0-9a-f-]{36}$/.test(key)) return
 return routeFromRow(await q(routesSQL+' WHERE d.id=?',key).first())
}

export async function inventorySearch(q, from, to, date, now) {
 const {results}=await q(routesSQL+' WHERE origin=? COLLATE NOCASE AND destination=? COLLATE NOCASE AND service_date=? AND published=1 AND departure>? ORDER BY departure LIMIT 30',from,to,date,now).all()
 return results.map(routeFromRow)
}

export async function operatorApi(path, body, uid, q, now, reply, fail) {
 if(path==='/api/operator/register'){
  const name=clean(body.name,70), contact=clean(body.contact,80)
  if(!name||!contact)return fail('Enter the operator name and business contact.')
  await q('INSERT INTO operators(owner,name,contact) VALUES(?,?,?) ON CONFLICT(owner) DO UPDATE SET name=excluded.name, contact=excluded.contact',uid,name,contact).run()
  return reply({ok:true})
 }
 const profile=await q('SELECT name,contact FROM operators WHERE owner=?',uid).first()
 if(path==='/api/operator/dashboard'){
  if(!profile)return reply({profile:null,buses:[],trips:[]})
  const {results:buses}=await q('SELECT id,name,registration,capacity,amenities FROM coaches WHERE owner=? ORDER BY name LIMIT 50',uid).all()
  const {results:trips}=await q(routesSQL+' WHERE c.owner=? ORDER BY d.departure DESC LIMIT 100',uid).all()
  return reply({profile,buses,trips:trips.map(routeFromRow)})
 }
 if(!profile)return fail('Register your operator profile first.',403)
 if(path==='/api/operator/bus'){
  const name=clean(body.name,60), plate=clean(body.registration,18).toUpperCase().replace(/[ -]/g,''), capacity=Number(body.capacity)
  const photo=body.photo
  if(!name||!/^[A-Z0-9]{6,14}$/.test(plate)||![20,24,28,32,36,40,44,48,52,56,60].includes(capacity))return fail('Enter a coach name, registration and supported seat count.')
  if(typeof photo!=='string'||photo.length>220000||!/^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(photo)||photo.length%4)return fail('Upload a valid JPEG bus photo under 165 KB.')
  const amenities=Array.isArray(body.amenities)?body.amenities.filter(a=>['AC','Wi-Fi','Charging','Reading lights','Luggage storage'].includes(a)):[]
  const result=await q('INSERT INTO coaches(id,owner,name,registration,capacity,amenities,photo) VALUES(?,?,?,?,?,?,?) ON CONFLICT(registration) DO NOTHING',crypto.randomUUID(),uid,name,plate,capacity,JSON.stringify([...new Set(amenities)]),photo).run()
  return result.meta.changes?reply({ok:true}):fail('That vehicle registration is already listed.',409)
 }
 if(path==='/api/operator/departure'){
  const bus=await q('SELECT id FROM coaches WHERE owner=? AND id=?',uid,clean(body.coach,40)).first()
  if(!bus)return fail('Choose a bus from your fleet.',404)
  const from=clean(body.from,50),to=clean(body.to,50),price=Number(body.price),pickup=stopList(body.pickup),drop=stopList(body.drop)
  const departure=timestamp(body.departure),arrival=timestamp(body.arrival)
  if(!from||!to||from.toLowerCase()===to.toLowerCase()||!Number.isSafeInteger(price)||price<1||price>100000||!pickup.length||!drop.length||!Number.isFinite(departure)||!Number.isFinite(arrival)||departure<=now||departure>now+91*86400000||arrival<=departure||arrival-departure>48*3600000)return fail('Check the route, stops, fare and dates. Departures can be published up to 90 days ahead.')
  const result=await q(`INSERT INTO departures(id,coach,origin,destination,service_date,departure,arrival,pickup,dropoff,price)
   SELECT ?,?,?,?,?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM departures WHERE coach=? AND departure<? AND arrival>?)`,
   'trip-'+crypto.randomUUID(),bus.id,from,to,body.departure.slice(0,10),departure,arrival,JSON.stringify(pickup),JSON.stringify(drop),price,bus.id,arrival,departure).run()
  return result.meta.changes?reply({ok:true}):fail('This bus has an overlapping departure.',409)
 }
 if(path==='/api/operator/visibility'){
  const result=await q('UPDATE departures SET published=? WHERE id=? AND departure>? AND coach IN (SELECT id FROM coaches WHERE owner=?)',body.published===true?1:0,clean(body.key,50),now,uid).run()
  return result.meta.changes?reply({ok:true}):fail('Future departure not found.',404)
 }
 if(path==='/api/operator/manifest'){
  const route=await q(routesSQL+' WHERE d.id=? AND c.owner=?',clean(body.key,50),uid).first()
  if(!route)return fail('Departure not found.',404)
  const {results}=await q("SELECT ref,seats,details FROM reservations WHERE trip=? AND state='confirmed' ORDER BY created",route.id).all()
  return reply({trip:routeFromRow(route),bookings:results.map(r=>({ref:r.ref,seats:JSON.parse(r.seats),details:JSON.parse(r.details)}))})
 }
 return fail('Unknown operator action.',404)
}
