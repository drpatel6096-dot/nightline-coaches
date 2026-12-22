import { api, el, escape, time, date, money } from './booking.js'

const root=el('workspace'), status=el('notice'), nav=el('sections')
let data, tab='Fleet'
const seats=[20,24,28,32,36,40,44,48,52,56,60]
const features=['AC','Wi-Fi','Charging','Reading lights','Luggage storage']
function message(text,error=false){
 status.textContent=text;status.classList.toggle('error',error)
}
async function refresh(){
 data=await api('operator/dashboard');render()
}
function render(){
 nav.hidden=!data.profile
 if(!data.profile){renderProfile();return}
 nav.replaceChildren(...['Fleet','Departures','Operator profile'].map(name=>{
  const button=document.createElement('button');button.textContent=name;button.setAttribute('aria-current',tab===name)
  button.onclick=()=>{tab=name;message('');render()};return button
 }))
 if(tab==='Fleet')renderFleet()
 if(tab==='Departures')renderDepartures()
 if(tab==='Operator profile')renderProfile()
}
function submit(handler){
 const form=root.querySelector('form'),button=form.querySelector('button[type=submit]')
 form.onsubmit=async event=>{
  event.preventDefault();button.disabled=true;message('Saving…')
  try{await handler(new FormData(form));await refresh();message('Saved.')}
  catch(error){message(error.message,true)}
  finally{button.disabled=false}
 }
}
function renderProfile(){
 root.innerHTML='<section><h2>'+(data.profile?'Company details':'Register your travel company')+'</h2><form><div class="form-grid"><label>Company name<input name="name" required maxlength="70" value="'+escape(data.profile?.name)+'"></label><label>Business phone or email<input name="contact" required maxlength="80" value="'+escape(data.profile?.contact)+'"></label></div><button class="primary" type="submit">'+(data.profile?'Save profile':'Register company')+'</button></form></section>'
 submit(async form=>{await api('operator/register',Object.fromEntries(form));tab='Fleet'})
}
function renderFleet(){
 root.innerHTML='<section><h2>Your fleet</h2><div class="fleet">'+(data.buses.length?data.buses.map(b=>'<div class="bus"><img src="/api/coach-photo/'+escape(b.id)+'" alt="Photo of '+escape(b.name)+'"><h3>'+escape(b.name)+'</h3><small>'+escape(b.registration)+' · '+b.capacity+' seats</small></div>').join(''):'<p>Add your first bus to publish a departure.</p>')+'</div></section>'+
 '<section><h2>Add a bus</h2><form><div class="form-grid"><label>Bus name<input name="name" required maxlength="60"></label><label>Vehicle registration<input name="registration" required maxlength="18" placeholder="GJ01AB1234"></label><label>Seats, 2+2 layout<select name="capacity">'+seats.map(n=>'<option '+(n===40?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label>Photo of this bus<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required></label><fieldset><legend>Amenities</legend>'+features.map(a=>'<label><input type="checkbox" name="amenities" value="'+a+'">'+a+'</label>').join('')+'</fieldset></div><button class="primary" type="submit">Add to fleet</button></form></section>'
 submit(async form=>await api('operator/bus',{name:form.get('name'),registration:form.get('registration'),capacity:form.get('capacity'),photo:await jpegPhoto(form.get('photo')),amenities:form.getAll('amenities')}))
}
async function jpegPhoto(file){
 if(!file?.size||file.size>15*1024*1024)throw new Error('Choose a JPG, PNG or WebP under 15 MB.')
 const url=URL.createObjectURL(file)
 try{
  const photo=new Image();photo.src=url;await photo.decode()
  const canvas=document.createElement('canvas'), ratio=Math.min(1,1000/Math.max(photo.width,photo.height))
  canvas.width=Math.max(1,Math.round(photo.width*ratio));canvas.height=Math.max(1,Math.round(photo.height*ratio))
  const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(photo,0,0,canvas.width,canvas.height)
  for(const quality of [.82,.66,.5,.35]){
   const encoded=canvas.toDataURL('image/jpeg',quality).split(',')[1]
   if(encoded.length<=220000)return encoded
  }
  throw new Error('Choose a smaller coach photo.')
 }finally{URL.revokeObjectURL(url)}
}
function renderDepartures(){
 root.innerHTML='<section><h2>Your departures</h2>'+(data.trips.length?data.trips.map((t,i)=>'<div class="trip"><h3>'+escape(t.from)+' → '+escape(t.to)+'</h3><p>'+date(t.departure)+' · '+time(t.departure)+' IST · '+escape(t.coach)+' · '+money(t.price)+' · '+(t.published?'Listed':'Paused')+'</p><button data-manifest="'+i+'">Passenger list</button>'+(t.departure>Date.now()?'<button data-toggle="'+i+'">'+(t.published?'Pause new bookings':'Resume bookings')+'</button>':'')+'</div>').join(''):'<p>No departures yet.</p>')+'<div id="manifest"></div></section>'+
 (data.buses.length?'<section><h2>Publish departure</h2><form><div class="form-grid"><label>Bus<select name="coach">'+data.buses.map(b=>'<option value="'+escape(b.id)+'">'+escape(b.name)+' · '+escape(b.registration)+'</option>').join('')+'</select></label><label>Fare per seat (₹)<input name="price" type="number" min="1" max="100000" step="1" required></label><label>Origin city<input name="from" maxlength="50" required></label><label>Destination city<input name="to" maxlength="50" required></label><label>Departure (IST)<input type="datetime-local" name="departure" required></label><label>Arrival (IST)<input type="datetime-local" name="arrival" required></label><label>Boarding stops, one per line<textarea name="pickup" maxlength="360" required></textarea></label><label>Drop-off stops, one per line<textarea name="drop" maxlength="360" required></textarea></label></div><p>Publishing makes this trip bookable by passengers with site access. Payments are handled outside the website.</p><button class="primary" type="submit">Publish departure</button></form></section>':'<section><p>Add a bus to your fleet before publishing a trip.</p></section>')
 if(data.buses.length)submit(async form=>await api('operator/departure',Object.fromEntries(form)))
 root.querySelectorAll('[data-toggle]').forEach(button=>button.onclick=async()=>{
  button.disabled=true
  const t=data.trips[+button.dataset.toggle]
  try{await api('operator/visibility',{key:t.key,published:!t.published});await refresh();message(t.published?'New bookings paused. Existing reservations are still valid.':'New bookings reopened.')}
  catch(error){message(error.message,true);button.disabled=false}
 })
 root.querySelectorAll('[data-manifest]').forEach(button=>button.onclick=async()=>{
  const t=data.trips[+button.dataset.manifest], panel=el('manifest')
  panel.textContent='Loading passenger list…'
  try{
   const {bookings}=await api('operator/manifest',{key:t.key})
   panel.innerHTML='<h3>Passengers · '+escape(t.from)+' → '+escape(t.to)+'</h3>'+(bookings.length?'<ul>'+bookings.map(b=>'<li>'+escape(b.ref)+' · '+b.seats.map((seat,i)=>escape(seat)+' '+escape(b.details.people[i])).join(', ')+' · '+escape(b.details.pickup)+' → '+escape(b.details.drop)+'</li>').join('')+'</ul>':'<p>No confirmed reservations.</p>')
  }catch(error){panel.textContent=error.message}
 })
}
refresh().then(()=>message('')).catch(error=>message(error.message,true))
