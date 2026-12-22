import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import worker from '../worker/index.mjs'
const sqlite=new DatabaseSync(':memory:')
sqlite.exec(readFileSync('drizzle/0000_reservations.sql','utf8'))
sqlite.exec(readFileSync('drizzle/0001_operator_inventory.sql','utf8'))
const db={prepare(sql){return {bind(...args){
 const stmt=sqlite.prepare(sql)
 return {all:()=>({results:stmt.all(...args)}),first:()=>stmt.get(...args),run:()=>({meta:stmt.run(...args)}),execute:()=>stmt.columns().length?{results:stmt.all(...args)}:{meta:stmt.run(...args)}}
}}},async batch(stmts){
 sqlite.exec('BEGIN')
 try{const rows=stmts.map(s=>s.execute());sqlite.exec('COMMIT');return rows}
 catch(e){sqlite.exec('ROLLBACK');throw e}
}}
async function call(path,body,owner='buyer'){
 const response=await worker.fetch(new Request('https://booking.test/api/'+path,{method:'POST',headers:{'content-type':'application/json','oai-authenticated-user-id':owner},body:JSON.stringify(body)}),{DB:db})
 return [response.status,await response.json()]
}
const date=new Date(Date.now()+2*86400000).toISOString().slice(0,10)
const query={date,sample:true,from:'Ahmedabad',to:'Mumbai'}
const [found,trips]=await call('search',query)
assert.equal(found,200)
assert.equal(trips.length,5)
const key=trips[0].key
const [a,b]=await Promise.all([call('hold',{key,seats:['A1'],amount:1}),call('hold',{key,seats:['A1']},'other')])
assert.equal(a[0],200); assert.equal(b[0],409)
const {ref}=a[1];assert.equal(a[1].amount,trips[0].price)
assert.equal((await call('cancel',{ref},'other'))[0],404)
const [status,booking]=await call('confirm',{ref,pickup:'Paldi',drop:'Borivali',people:['Test Passenger']})
assert.equal(status,200);assert.equal(booking.state,'confirmed')
assert.equal((await call('mine',{}))[1].length,1)
assert.equal((await call('mine',{},'other'))[1].length,0)
assert.equal((await call('cancel',{ref}))[1].state,'cancelled')
const [held,newHold]=await call('hold',{key,seats:['A1']},'other')
assert.equal(held,200)
sqlite.exec("UPDATE reservations SET expires=0 WHERE state='held'")
assert.equal((await call('confirm',{ref:newHold.ref,pickup:'Paldi',drop:'Borivali',people:['Test Passenger']},'other'))[0],409)
assert.equal((await call('hold',{key,seats:['A1']}))[0],200)
console.log('Passed search, concurrent holds, pricing, user isolation, confirmation, cancellation and expiry')
const owner='operator-account'
assert.equal((await call('operator/dashboard',{},owner))[1].profile,null)
assert.equal((await call('operator/register',{name:'Test Travel',contact:'desk@example.test'},owner))[0],200)
const photo=readFileSync('public/track.jpg').toString('base64')
assert.equal((await call('operator/bus',{name:'Test Intercity Coach',registration:'GJ01ZZ1234',capacity:40,photo,amenities:['AC']},owner))[0],400)
assert.equal((await call('operator/bus',{name:'Test Intercity Coach',registration:'GJ01ZZ1234',capacity:40,photo:'/9j/AA==',amenities:['AC']},owner))[0],200)
const bus=(await call('operator/dashboard',{},owner))[1].buses[0]
const departure={coach:bus.id,from:'Ahmedabad',to:'Mumbai',departure:date+'T08:00',arrival:date+'T16:00',price:750,pickup:'Paldi\nSatellite',drop:'Borivali'}
assert.equal((await call('operator/departure',departure,owner))[0],200)
assert.equal((await call('operator/departure',departure,owner))[0],409)
const [,list]=await call('search',{...query,sample:false})
assert.equal(list.length,1);assert.equal(list[0].capacity,40);assert.equal(list[0].operator,'Test Travel')
const live=list[0]
const [liveHold,reservation]=await call('hold',{key:live.key,seats:['D10']},'customer')
assert.equal(liveHold,200)
assert.equal((await call('confirm',{ref:reservation.ref,pickup:'Satellite',drop:'Borivali',people:['Test Passenger']},'customer'))[0],200)
assert.equal((await call('operator/manifest',{key:live.key},'customer'))[0],403)
assert.equal((await call('operator/manifest',{key:live.key},owner))[1].bookings[0].seats[0],'D10')
assert.equal((await call('operator/visibility',{key:live.key,published:false},owner))[0],200)
assert.deepEqual((await call('search',{...query,sample:false}))[1],[])
assert.equal((await call('hold',{key:live.key,seats:['A10']},'customer'))[0],400)
assert.equal((await call('mine',{},'customer'))[1][0].trip.key,live.key)
console.log('Passed operator registration, vehicle and departure creation, live inventory, manifest, and sale pause')
