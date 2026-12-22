export const el=id=>document.getElementById(id)
export const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n)
export const time=n=>new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(n)
export const date=n=>new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short'}).format(n)
export async function api(path,body={}){
 const response=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 const data=await response.json().catch(()=>null)
 if(!response.ok||data===null)throw new Error(data?.error||'Booking service unavailable. Please try again.')
 return data
}
export function attachBooking(app){
 const dialog=el('modal'),content=el('content')
 let pending=false,timer,activeHold,busyConfirm=false
 const info='<p class="sample">Sample operator inventory · Test reservations only</p>'
 function error(message){content.querySelector('.error').textContent=message}
 async function findTrips(sample=false){
  if(pending)return
  pending=true
  const query={from:el('originCity').value,to:el('dest').value,date:el('day').value,sample:sample===true}
  app.open('Find a bus','<p role="status">Checking seat availability…</p>')
  try{
   const trips=await api('search',query)
   if(!dialog.open)return
   const stored=readShortlist()
   app.open('Choose a departure',(trips[0]?.sample?info:'')+
    '<div class="row trip-date"><button id="prevDay" aria-label="Previous date">←</button><span>'+escape(query.from)+' → '+escape(query.to)+'<br><b>'+date(Date.parse(query.date+'T12:00:00+05:30'))+'</b></span><button id="nextDay" aria-label="Next date">→</button></div>'+
    '<div class="filters"><label>Sort by<select id="tripSort"><option value="departure">Departure time</option><option value="price">Lowest fare</option><option value="availability">Most seats available</option></select></label>'+
    '<label>Departure<select id="tripTime"><option value="">All times</option><option value="day">Before 18:00</option><option value="night">18:00 or later</option></select></label></div>'+
    '<div class="result-summary"><span id="tripCount" role="status"></span><button id="savedOnly" aria-pressed="false">Shortlist</button></div><div id="tripResults"></div>')
   function render(){
    const sort=el('tripSort').value,departure=el('tripTime').value,saved=el('savedOnly').getAttribute('aria-pressed')==='true'
    const sorted=trips.filter(t=>(!saved||stored.has(t.key))&&(!departure||(time(t.departure)<'18:00'?'day':'night')===departure))
     .sort((a,b)=>sort==='availability'?a.blocked.length-b.blocked.length:a[sort]-b[sort])
    el('tripCount').textContent=sorted.length+' departures'
    el('tripResults').innerHTML=(!trips.length?'<p>No operators have published this route for the selected date.</p><button id="sampleTrips">Explore sample trips</button>':'')||sorted.map((t,i)=>tripCard(t,i,trips.indexOf(t),stored.has(t.key))).join('')||'<p>No matching departures. Change the filters to see more options.</p>'
    if(el('sampleTrips'))el('sampleTrips').onclick=()=>findTrips(true)
    content.querySelectorAll('[data-trip]').forEach(b=>b.onclick=()=>{
     const trip=trips[+b.dataset.trip];app.select(trip);if(!trip.sample)seatMap()
    })
    content.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>{
     const key=trips[+b.dataset.save].key
     if(stored.has(key))stored.delete(key);else stored.add(key)
     try{localStorage.setItem('nightline-shortlist',JSON.stringify([...stored].slice(-200)))}catch{}
     if(saved)render();else{b.setAttribute('aria-pressed',stored.has(key));b.textContent=stored.has(key)?'★ Saved':'☆ Save'}
    })
   }
   function moveDate(delta){
    const d=new Date(query.date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+delta)
    const input=el('day');input.value=d.toISOString().slice(0,10)
    if(input.checkValidity())findTrips(query.sample)
    else input.value=query.date
   }
   el('prevDay').disabled=query.date<=el('day').min
   el('prevDay').onclick=()=>moveDate(-1);el('nextDay').onclick=()=>moveDate(1)
   el('tripSort').onchange=el('tripTime').onchange=render
   el('savedOnly').onclick=e=>{e.target.setAttribute('aria-pressed',e.target.getAttribute('aria-pressed')!=='true');render()}
   render()
  }catch(e){if(dialog.open)app.open('Search unavailable','<p class="error">'+escape(e.message)+'</p>')}
  finally{pending=false}
 }
 function readShortlist(){
  try{return new Set(JSON.parse(localStorage.getItem('nightline-shortlist')||'[]'))}catch{return new Set()}
 }
 function tripCard(t,i,index,saved){
  const left=t.capacity-t.blocked.length
  return '<div class="trip trip-card" style="--enter:'+i+'">'+(t.photo?'<img class="coach-photo" loading="lazy" src="'+escape(t.photo)+'" alt="'+escape(t.coach)+' · operator photo"><p class="operator-name">'+escape(t.operator)+' · Operator listing</p>':'')+'<div class="row"><strong>'+escape(t.coach)+'</strong><button data-save="'+index+'" aria-pressed="'+saved+'" aria-label="Shortlist '+escape(t.coach)+'">'+(saved?'★ Saved':'☆ Save')+'</button></div>'+
   '<div class="trip-times"><div><b>'+time(t.departure)+'</b><small>'+escape(t.from)+'</small></div><span>'+t.hours+'h</span><div><b>'+time(t.arrival)+'</b><small>'+escape(t.to)+(date(t.departure)!==date(t.arrival)?' · +1 day':'')+'</small></div></div>'+
   (t.amenities?.length?'<p class="amenities">'+t.amenities.map(escape).join(' · ')+'</p>':'')+'<div class="row trip-action"><div><b>'+money(t.price)+'</b><small> / seat · '+left+' available</small></div><button data-trip="'+index+'" '+(!left?'disabled':'')+'>Choose seats →</button></div></div>'
 }
 function seatMap(focus){
  const seats=app.seatStates(),selected=app.selected()
  const trip=app.current(),live=trip&&!trip.sample
  app.open('Choose seats', (live?'<img class="coach-photo" src="'+escape(trip.photo)+'" alt="Operator photo"><p>'+escape(trip.operator)+' · '+escape(trip.coach)+' · '+escape(trip.from)+' → '+escape(trip.to)+'</p>':'')+'<p class="seat-legend">Available <span class="seat-selected">Selected</span> <span class="seat-taken">Unavailable</span></p><div id="flatSeats" aria-label="Six-seat selection limit"></div>'+
   '<div class="row"><small id="seatCount" aria-live="polite">'+selected.length+' of 6 seats selected</small><button id="previewSelected" '+(live?'hidden ':'')+(!selected.length?'disabled':'')+'>Preview seat</button></div>'+
   '<button id="mapContinue" class="cta" '+(!selected.length?'disabled':'')+'>Continue to passenger details →</button>')
  el('flatSeats').innerHTML=seats.map(({id,taken})=>'<button data-seat="'+id+'" aria-pressed="'+selected.includes(id)+'" '+(taken?'disabled aria-label="'+id+' unavailable"':'')+'>'+id+'</button>').join('')
  content.querySelectorAll('[data-seat]').forEach(b=>b.onclick=()=>{app.toggle(b.dataset.seat);seatMap(b.dataset.seat)})
  if(focus)content.querySelector('[data-seat="'+focus+'"]')?.focus()
  el('previewSelected').onclick=()=>{dialog.close();app.focusSeat(selected.at(-1))}
  el('mapContinue').onclick=reviewTrip
 }
 el('seatPlan').onclick=()=>seatMap()
 async function reviewTrip(){
  if(pending)return
  const trip=app.current(),seats=app.selected()
  if(!trip){await findTrips();return}
  pending=true
  const context=trip.sample?info:'<p class="sample">Operator reservation · No online payment</p>'
  app.open('Hold your seats',context+'<p role="status">Checking '+seats.join(', ')+'…</p>')
  try{
   const hold=await api('hold',{key:trip.key,seats})
   if(!dialog.open){await api('release',{ref:hold.ref});return}
   activeHold=hold
   const options=list=>list.map(s=>'<option>'+escape(s)+'</option>').join('')
   app.open('Passenger details',context+'<p>'+escape(trip.from)+' → '+escape(trip.to)+' · '+date(trip.departure)+' at '+time(trip.departure)+' IST</p><p id="countdown"></p><form id="reservation"><label>Boarding point<select name="pickup">'+options(trip.pickup)+'</select></label><label>Drop-off point<select name="drop">'+options(trip.drop)+'</select></label>'+seats.map((s,i)=>'<label>Passenger for '+s+'<input required maxlength="45" name="p'+i+'" autocomplete="off"></label>').join('')+'<p class="error" role="status"></p><button class="cta" type="submit">'+(trip.sample?'Confirm test booking':'Reserve seats')+' · '+money(hold.amount)+'</button></form>')
   const form=el('reservation'),submit=form.querySelector('button'),end=performance.now()+hold.expires-hold.now
   function tick(){
    const seconds=Math.max(0,Math.ceil((end-performance.now())/1000))
    el('countdown').textContent=seconds?'Seats held for '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'Seat hold expired. Close and choose seats again.'
    submit.disabled=!seconds||busyConfirm
   }
   tick();timer=setInterval(tick,500)
   form.onsubmit=async e=>{
    e.preventDefault()
    if(busyConfirm||performance.now()>=end)return
    busyConfirm=true;el('closeBtn').disabled=true;tick()
    const fields=new FormData(form)
    try{
     const booking=await api('confirm',{ref:hold.ref,pickup:fields.get('pickup'),drop:fields.get('drop'),people:seats.map((_,i)=>fields.get('p'+i))})
     clearInterval(timer);activeHold=null;app.home()
     app.open(trip.sample?'Test booking confirmed':'Reservation confirmed',context+ticket(booking)+'<div class="row"><button id="printBooking">Print ticket</button><button id="openBookings">View my bookings</button></div>')
     el('printBooking').onclick=()=>printTicket(booking)
     el('openBookings').onclick=showBookings
    }catch(e){error(e.message)}
    finally{busyConfirm=false;el('closeBtn').disabled=false;if(form.isConnected)tick()}
   }
  }catch(e){
   if(dialog.open){
    app.open('Check seat availability','<p class="error">'+escape(e.message)+'</p><button id="refreshTrips">Refresh departures</button>')
    el('refreshTrips').onclick=findTrips
   }
  }finally{pending=false}
 }
 el('review').onclick=reviewTrip
 dialog.addEventListener('cancel',e=>{if(busyConfirm)e.preventDefault()})
 dialog.addEventListener('close',()=>{
  clearInterval(timer)
  const hold=activeHold;activeHold=null
  if(hold)api('release',{ref:hold.ref}).catch(()=>{})
 })
 function printTicket(booking){
  const region=document.createElement('section')
  region.id='printTicket';region.innerHTML='<h1>Nightline Coaches</h1><p>'+(booking.trip.sample?'Test reservation · Sample inventory':'Operator reservation · No online payment')+'</p>'+ticket(booking)
  document.body.append(region)
  window.addEventListener('afterprint',()=>region.remove(),{once:true})
  window.print()
 }
 function ticket(b){
  const t=b.trip,d=b.details
  return '<div class="pass"><small>'+escape(b.state)+' · '+escape(b.ref)+'</small><p><b>'+escape(t.from)+' → '+escape(t.to)+'</b><br>'+date(t.departure)+' · '+time(t.departure)+' IST · '+escape(t.coach)+(t.operator?' · '+escape(t.operator):' · Sample trip')+'</p><p>Seats '+b.seats.map(escape).join(', ')+' · '+money(b.amount)+'</p>'+(d?'<p>Board at '+escape(d.pickup)+' · Drop at '+escape(d.drop)+'</p>':'')+'</div>'
 }
 async function showBookings(){
  app.open('My bookings','<p role="status">Loading bookings…</p>')
  try{
   const list=await api('mine')
   if(!dialog.open)return
   app.open('My bookings','<p class="error" role="status"></p>'+(list.length?list.map((b,i)=>ticket(b)+(b.state==='confirmed'?'<button data-print="'+i+'">Print ticket</button>':'')+(b.state==='confirmed'&&b.trip.departure>Date.now()?'<button data-cancel="'+i+'">Cancel '+escape(b.ref)+'</button>':'')).join(''):'<p>No reservations on this account yet.</p>'))
   content.querySelectorAll('[data-print]').forEach(b=>b.onclick=()=>printTicket(list[Number(b.dataset.print)]))
   content.querySelectorAll('[data-cancel]').forEach(button=>button.onclick=()=>{
    const b=list[Number(button.dataset.cancel)]
    app.open('Cancel this reservation?',ticket(b)+'<p>The seats will become available again.</p><p class="error" role="status"></p><div class="row"><button id="keepBooking">Keep booking</button><button id="cancelBooking">Confirm cancellation</button></div>')
    el('keepBooking').onclick=showBookings
    el('cancelBooking').onclick=async e=>{
     e.target.disabled=true
     try{await api('cancel',{ref:b.ref});await showBookings()}
     catch(err){error(err.message);e.target.disabled=false}
    }
   })
  }catch(e){if(dialog.open)app.open('Bookings unavailable','<p class="error">'+escape(e.message)+'</p>')}
 }
 el('tickets').onclick=showBookings
 api('cities').then(cities=>{
  for(const id of ['originCity','dest']){
   const select=el(id),current=select.value
   select.replaceChildren(...cities.map(city=>new Option(city)));select.value=current
  }
 }).catch(()=>{})
 return {findTrips}
}
