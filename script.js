const PRODUCTS=[
{id:1,n:"Wireless headphones",c:"Electronics",p:1850,e:"🎧",bg:"#cfe8e6"},
{id:2,n:"Smart watch",c:"Electronics",p:2900,e:"⌚",bg:"#d9dff5"},
{id:3,n:"Phone charger 30W",c:"Electronics",p:420,e:"🔌",bg:"#ffe7b0"},
{id:4,n:"Cotton t-shirt",c:"Clothing",p:350,e:"👕",bg:"#f7d3d0"},
{id:5,n:"Running shoes",c:"Clothing",p:1450,e:"👟",bg:"#d4ead2"},
{id:6,n:"Canvas backpack",c:"Clothing",p:780,e:"🎒",bg:"#ffe7b0"},
{id:7,n:"Novel: Cairo nights",c:"Books",p:190,e:"📘",bg:"#d9dff5"},
{id:8,n:"Notebook set",c:"Books",p:120,e:"📓",bg:"#f7d3d0"},
{id:9,n:"Ceramic mug",c:"Home",p:150,e:"☕",bg:"#cfe8e6"},
{id:10,n:"Desk lamp",c:"Home",p:560,e:"💡",bg:"#ffe7b0"},
{id:11,n:"Plant pot",c:"Home",p:230,e:"🪴",bg:"#d4ead2"},
{id:12,n:"Water bottle",c:"Home",p:210,e:"🧴",bg:"#d9dff5"}];
const VAT=0.14, SHIP=50, FREE_AT=1500;
const $=s=>document.querySelector(s), app=$('#app');
const money=n=>'EGP '+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let mem={}; // fallback if storage is blocked
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return k in mem?mem[k]:d}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){mem[k]=v}}};
let user=store.get('kayan_session',null), cart=[], filter='All', mode='login', lastOrder=null;

async function hash(t){
 try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('kayan:'+t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
 catch(e){return btoa(unescape(encodeURIComponent('kayan:'+t)))}
}
function chrome(){
 const on=!!user;
 $('#who').classList.toggle('hide',!on);$('#cartBtn').classList.toggle('hide',!on);$('#outBtn').classList.toggle('hide',!on);
 if(on)$('#who').textContent='Hi, '+user.name;
 $('#cnt').textContent=cart.reduce((a,i)=>a+i.q,0);
}
function authView(){
 const reg=mode==='register';
 app.innerHTML=`<form class="auth" id="af" novalidate>
 <h2>${reg?'Create your account':'Welcome back'}</h2>
 <p>${reg?'Register to start shopping.':'Log in to continue shopping.'}</p>
 ${reg?'<label for="nm">Full name</label><input id="nm" autocomplete="name">':''}
 <label for="em">Email</label><input id="em" type="email" autocomplete="email">
 <label for="pw">Password</label><input id="pw" type="password" autocomplete="${reg?'new-password':'current-password'}">
 ${reg?'<label for="pw2">Confirm password</label><input id="pw2" type="password" autocomplete="new-password">':''}
 <p class="err" id="er" role="alert"></p>
 <button class="btn full" type="submit">${reg?'Create account':'Log in'}</button>
 <p class="sw">${reg?'Already have an account?':'New here?'} <button type="button" class="link" id="sw">${reg?'Log in':'Create an account'}</button></p></form>`;
 $('#sw').onclick=()=>{mode=reg?'login':'register';authView()};
 $('#af').onsubmit=async e=>{
  e.preventDefault();
  const em=$('#em').value.trim().toLowerCase(), pw=$('#pw').value, er=m=>{$('#er').textContent=m};
  if(!/^\S+@\S+\.\S+$/.test(em))return er('Enter a valid email address.');
  const users=store.get('kayan_users',[]);
  if(reg){
   const nm=$('#nm').value.trim();
   if(nm.length<2)return er('Enter your full name.');
   if(pw.length<6)return er('Use a password with at least 6 characters.');
   if(pw!==$('#pw2').value)return er('The two passwords do not match.');
   if(users.some(u=>u.email===em))return er('This email is already registered. Log in instead.');
   users.push({name:nm,email:em,pw:await hash(pw)});store.set('kayan_users',users);
   user={name:nm,email:em};
  }else{
   const h=await hash(pw);
   const u=users.find(u=>u.email===em&&u.pw===h);
   if(!u)return er('Email or password is incorrect.');
   user={name:u.name,email:u.email};
  }
  store.set('kayan_session',user);home();
 };
 chrome();
}
function home(){
 chrome();
 const cats=['All',...new Set(PRODUCTS.map(p=>p.c))];
 const list=PRODUCTS.filter(p=>filter==='All'||p.c===filter);
 app.innerHTML=`<section class="hero"><div><h2>Everyday things, delivered.</h2><p>Free shipping on orders over ${money(FREE_AT)}.</p></div><div class="big" aria-hidden="true">📦</div></section>
 <div class="tabs" role="group" aria-label="Categories">${cats.map(c=>`<button aria-pressed="${c===filter}" data-c="${c}">${c}</button>`).join('')}</div>
 <div class="grid">${list.map(p=>`<article class="card"><div class="img" style="background:${p.bg}" aria-hidden="true">${p.e}</div>
 <div class="body"><h3>${esc(p.n)}</h3><small>${p.c}</small><div class="row"><span class="price">${money(p.p)}</span><button class="btn" data-a="${p.id}" aria-label="Add ${esc(p.n)} to cart">Add to cart</button></div></div></article>`).join('')}</div>`;
 app.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{filter=b.dataset.c;home()});
 app.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{
  const id=+b.dataset.a,i=cart.find(x=>x.id===id);i?i.q++:cart.push({id,q:1});chrome();
  b.textContent='Added ✓';setTimeout(()=>{b.textContent='Add to cart'},900);
 });
}
function totals(){
 const sub=cart.reduce((a,i)=>a+PRODUCTS.find(p=>p.id===i.id).p*i.q,0);
 const ship=sub===0||sub>=FREE_AT?0:SHIP, vat=Math.round(sub*VAT*100)/100;
 return{sub,ship,vat,total:sub+ship+vat};
}
function cartView(){
 chrome();
 if(!cart.length){app.innerHTML=`<div class="panel empty"><h2>Your cart is empty</h2><p>Add something you like from the shop.</p><button class="btn" id="bk">Browse products</button></div>`;$('#bk').onclick=home;return}
 const t=totals();
 app.innerHTML=`<div class="panel"><h2>Your cart</h2>
 ${cart.map(i=>{const p=PRODUCTS.find(x=>x.id===i.id);return`<div class="line"><span class="e" aria-hidden="true">${p.e}</span><div class="n"><b>${esc(p.n)}</b><br><small>${money(p.p)} each</small></div>
 <div class="qty"><button data-d="-1" data-i="${p.id}" aria-label="Decrease quantity">−</button><span>${i.q}</span><button data-d="1" data-i="${p.id}" aria-label="Increase quantity">+</button></div>
 <b>${money(p.p*i.q)}</b><button class="link" data-r="${p.id}">Remove</button></div>`}).join('')}
 <p><b>Subtotal: ${money(t.sub)}</b></p>
 <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn alt" id="bk" style="color:var(--ink)">Keep shopping</button><button class="btn" id="co">Review bill</button></div></div>`;
 app.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const i=cart.find(x=>x.id===+b.dataset.i);i.q+=+b.dataset.d;if(i.q<1)cart=cart.filter(x=>x!==i);cartView()});
 app.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{cart=cart.filter(x=>x.id!==+b.dataset.r);cartView()});
 $('#bk').onclick=home;$('#co').onclick=billView;
}
function rows(items,t){
 return`<div class="wrap"><table><tr><th>Item</th><th>Qty</th><th>Amount</th></tr>
 ${items.map(i=>`<tr><td>${esc(i.n)}</td><td>${i.q}</td><td>${money(i.p*i.q)}</td></tr>`).join('')}
 <tr><td colspan="2">Subtotal</td><td>${money(t.sub)}</td></tr>
 <tr><td colspan="2">VAT (14%)</td><td>${money(t.vat)}</td></tr>
 <tr><td colspan="2">Shipping</td><td>${t.ship?money(t.ship):'Free'}</td></tr>
 <tr class="tot"><td colspan="2">Total</td><td>${money(t.total)}</td></tr></table></div>`;
}
function billView(){
 const t=totals(),items=cart.map(i=>({...PRODUCTS.find(p=>p.id===i.id),q:i.q}));
 app.innerHTML=`<div class="panel"><h2>Your bill</h2>${rows(items,t)}
 <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px"><button class="btn alt" id="bk" style="color:var(--ink)">Back to cart</button><button class="btn" id="pay">Place order and get receipt</button></div></div>`;
 $('#bk').onclick=cartView;
 $('#pay').onclick=()=>{
  const orders=store.get('kayan_orders',[]);
  const no='KY-'+String(orders.length+1001);
  lastOrder={no,date:new Date().toLocaleString('en-GB'),items,t,email:user.email,name:user.name};
  orders.push(lastOrder);store.set('kayan_orders',orders);cart=[];chrome();receiptView();
 };
}
function receiptView(){
 const o=lastOrder;
 app.innerHTML=`<div class="panel rcpt"><div class="ok" aria-hidden="true">✅</div><h2 class="tc">Thank you, ${esc(o.name)}!</h2>
 <p class="tc">Receipt <b>${o.no}</b><br><small>${o.date} · ${esc(o.email)}</small></p>${rows(o.items,o.t)}
 <p class="tc"><button class="btn" id="bk">Continue shopping</button></p></div>`;
 $('#bk').onclick=home;
}
$('#cartBtn').onclick=cartView;
$('#outBtn').onclick=()=>{user=null;cart=[];store.set('kayan_session',null);mode='login';authView()};
$('header h1').onclick=()=>user&&home();
user?home():authView();