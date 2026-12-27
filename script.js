const API="https://nuvio-api.chinturao9492.workers.dev.YOUR-NAME.workers.dev", TK="nuvio_session_token", UK="nuvio_user";
const $=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const rs=n=>"₹"+Number(n||0).toLocaleString("en-IN");
const token=()=>localStorage.getItem(TK)||"";
const user=()=>{try{return JSON.parse(localStorage.getItem(UK))}catch(_){return null}};
const CATS=["Food & Beverages","Mobiles","Accessories","Electronics","Home & Kitchen","Fashion","Footwear","Bags","Beauty","Sports","Toys & Kids","Books","Health","Tools & Hardware","Car Accessories","More"];
let after=null, addrs=[], back=null, products=[], days=7, page="Home";

function toast(m){const e=$("toast");e.textContent=m;e.classList.add("show");clearTimeout(window.tt);window.tt=setTimeout(()=>e.classList.remove("show"),2600)}
async function api(action,data={},post){
  let res;
  if(post) res=await fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({...data,action,token:token()})});
  else res=await fetch(API+"?"+new URLSearchParams({...data,action,token:token()}));
  const j=await res.json();
  if(!j.success){
    const code=j.error&&j.error.code;
    if(code==="INVALID_SESSION"||code==="UNAUTHORIZED"){localStorage.removeItem(TK);localStorage.removeItem(UK);labels()}
    throw new Error((j.error&&j.error.message)||j.message||"Request failed");
  }
  return j;
}
const run=fn=>Promise.resolve().then(fn).catch(e=>toast(e.message));

function sheet(html){$("sheetBody").innerHTML=html;$("sheet").classList.add("open")}
const close=()=>$("sheet").classList.remove("open");
const field=(name,label,type="text",req=true)=>`<input class="field" name="${name}" type="${type}" placeholder="${label}" ${req?"required":""}>`;
function form(el,fn){el.onsubmit=e=>{e.preventDefault();const b=el.querySelector(".go");b.disabled=true;
  run(()=>fn(Object.fromEntries(new FormData(el)))).finally(()=>b.disabled=false)}}

/* One login for everyone */
function login(signup){
  sheet(`<h2>${signup?"Create account":"Welcome back"}</h2><form id="auth">${signup?field("fullName","Your name"):""}${field("email","Email","email")}${field("password",signup?"Password (10+ characters)":"Password","password")}<button class="go">${signup?"Sign up":"Login"}</button></form><button class="link-btn" data-act="${signup?"login":"signup"}">${signup?"Already have an account? Login":"New here? Create account"}</button>`);
  form($("auth"),async d=>{const j=await api(signup?"signup":"login",d,true);
    localStorage.setItem(TK,j.token);localStorage.setItem(UK,JSON.stringify(j.user));close();labels();toast("Logged in");const next=after;after=null;next?run(next):show(page)});
}
const need=next=>token()?true:(after=next||null,login(),false);
function labels(){const u=token()&&user();
  $("loginBtn").style.display=u?"none":"";
  $("helloTitle").textContent=u?"Hello, "+u.name+" 👋":"Welcome 👋";
  $("drawerName").textContent="Hello, "+(u?u.name:"Guest");
  $("avatarBtn").textContent=u?u.name.slice(0,2).toUpperCase():"N";
  $("drawerLogout").style.display=u?"":"none"}

/* Products and stores: open to guests */
function cards(id,list){$(id).innerHTML=list.length?list.map(p=>`<article class="product-card" data-product="${esc(p.id)}"><div class="product-image">${/^https:/.test(p.imageUrl)?`<img src="${esc(p.imageUrl)}" alt="" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover">`:"🛍️"}</div><div class="product-details"><small>${esc(p.category||"General")} · ${esc(p.store)}</small><b>${esc(p.name)}</b>${p.ratingCount?`<small style="color:var(--orange)">★ ${p.rating} (${p.ratingCount})</small>`:""}<span class="product-price">${rs(p.salePrice||p.price)} ${p.salePrice?`<s class="muted">${rs(p.price)}</s>`:""}</span><button class="go" data-buy="${esc(p.id)}" ${p.inStock?"":"disabled"}>${p.inStock?"Buy now":"Out of stock"}</button></div></article>`).join(""):'<p class="muted">No products yet.</p>'}
function renderPublic(list,stores){
  products=list;cards("homeProducts",list.slice(0,8));cards("exploreProducts",list);
  $("storeGrid").innerHTML=stores.map(x=>`<article class="store-card"><div class="store-info"><div><b>${esc(x.name)}</b></div><button data-visit="${esc(x.slug)}">Visit →</button></div></article>`).join("")||'<p class="muted">No stores yet.</p>';
}
async function loadPublic(){
  try{const c=JSON.parse(localStorage.getItem("nuvio_cache"));if(c&&!products.length)renderPublic(c.p,c.s)}catch(_){}
  if(!products.length)$("homeProducts").innerHTML='<p class="muted">Loading products…</p>';
  const [p,s]=await Promise.all([api("products",{limit:50}),api("stores",{limit:20})]);
  renderPublic(p.data,s.data);
  try{localStorage.setItem("nuvio_cache",JSON.stringify({p:p.data,s:s.data}))}catch(_){}
}
function search(){const q=$("searchInput").value.trim().toLowerCase();
  const max=Number($("maxPrice").value)||Infinity, sort=$("sortBy").value, price=p=>p.salePrice||p.price;
  const list=products.filter(p=>(p.name+" "+p.category+" "+p.store).toLowerCase().includes(q)&&price(p)<=max);
  if(sort)list.sort((a,b)=>sort==="low"?price(a)-price(b):sort==="high"?price(b)-price(a):b.rating-a.rating);
  cards("exploreProducts",list)}
function detail(id){const p=products.find(x=>x.id===id);if(!p)return;
  const saved=JSON.parse(localStorage.getItem("nuvio_watch")||"[]").includes(id);
  const pics=(p.images&&p.images.length?p.images:[p.imageUrl]).filter(u=>/^https:/.test(u));
  sheet(`<div style="display:flex;gap:8px;overflow:auto;scroll-snap-type:x mandatory">${pics.map(u=>`<img src="${esc(u)}" alt="" loading="lazy" style="width:100%;flex:none;scroll-snap-align:start;border-radius:16px">`).join("")}</div><h2>${esc(p.name)}</h2><p class="muted">${esc(p.store)} · ${esc(p.category)}</p><p>${esc(p.description)}</p><h2>${rs(p.salePrice||p.price)}</h2><button class="go" data-buy="${esc(id)}" ${p.inStock?"":"disabled"}>Buy now</button><button class="go" data-add="${esc(id)}" ${p.inStock?"":"disabled"}>${p.inStock?"Add to cart":"Out of stock"}</button><button class="alt" data-save="${esc(id)}">${saved?"♥ Saved":"♡ Save"}</button> <button class="alt" data-report="1">⚑ Report</button>
  <form class="box" id="rep" hidden><b>Report this product / shop</b><select class="field" name="type">${["Fake product","Wrong details","Bad quality","Seller problem","Other"].map(x=>`<option>${x}</option>`).join("")}</select><textarea class="field" name="message" rows="3" minlength="10" maxlength="1500" placeholder="What is wrong?" required></textarea><button class="go">Send report</button></form>
  <h3>Reviews</h3><form class="box" id="rate"><div>${[1,2,3,4,5].map(n=>`<button type="button" data-star="${n}" aria-label="${n} stars" style="border:0;background:none;font-size:30px;padding:2px 6px;color:var(--orange)">☆</button>`).join("")}</div><input type="hidden" name="rating" value="0"><textarea class="field" name="text" rows="2" maxlength="500" placeholder="Write your review (optional)"></textarea><button class="go">Submit review</button></form><div id="reviews"><p class="muted">Loading…</p></div><h3>Related products</h3><div class="product-grid" id="related"></div>`);
  cards("related",products.filter(x=>x.id!==id&&x.category===p.category).slice(0,4));
  form($("rep"),async v=>{if(!need(()=>detail(id)))return;await api("report",{...v,productId:id},true);$("rep").hidden=true;$("rep").reset();toast("Report sent ✓")});
  form($("rate"),async v=>{if(!need(()=>detail(id)))return;await api("review-add",{...v,productId:id},true);toast("Review saved ✓");await loadPublic();detail(id)});
  run(async()=>{const r=(await api("reviews",{productId:id})).data;$("reviews").innerHTML=r.map(x=>`<div class="box"><span style="color:var(--orange)">${"★".repeat(x.rating)}${"☆".repeat(5-x.rating)}</span> <b>${esc(x.name)}</b><br>${esc(x.text)}</div>`).join("")||'<p class="muted">No reviews yet.</p>'})}

/* Delivery locations */
const addrText=a=>esc([a.line1,a.line2,a.city,a.state].filter(Boolean).join(", ")+" - "+a.postalCode);
const addrBox=(a,pick,i)=>`<div class="box">${pick?`<label><input type="radio" name="addressId" value="${esc(a.id)}" ${i?"":"checked"}> `:""}<b>${esc(a.label)} · ${esc(a.fullName)}</b>${pick?"</label>":""}<br>${addrText(a)}<br>📞 ${esc(a.phone)}<br><button type="button" class="alt" data-aedit="${esc(a.id)}">Edit</button> <button type="button" class="alt" data-adel="${esc(a.id)}">Delete</button></div>`;
function addressForm(a){const f=(n,label,v,extra="required")=>`<label>${label}<input class="field" name="${n}" value="${esc(v)}" ${extra}></label>`;
  sheet(`<h2>${a.id?"Edit":"Add"} delivery location</h2><form id="addr">${f("fullName","Full name *",a.fullName)}${f("phone","Mobile number *",a.phone,'type="tel" inputmode="numeric" pattern="[6-9][0-9]{9}" maxlength="10" required')}${f("line1","House no, street *",a.line1)}${f("line2","Area / landmark *",a.line2)}${f("city","Village / city *",a.city)}${f("state","State *",a.state)}${f("postalCode","PIN code *",a.postalCode,'inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required')}<label>Save as<select class="field" name="label">${["Home","Work","Other"].map(x=>`<option ${x===a.label?"selected":""}>${x}</option>`).join("")}</select></label><button class="go">Save location</button></form>`);
  form($("addr"),async v=>{await api(a.id?"address-update":"address-add",a.id?{...v,addressId:a.id}:v,true);toast("Location saved");await back()})}
const loadAddrs=async()=>addrs=(await api("addresses")).data;

/* Buy now (one product) or cart checkout; payment is not online */
async function checkout(productId){
  back=()=>checkout(productId);
  if(!need(back))return;
  const p=productId&&products.find(x=>x.id===productId);
  const c=productId?null:(await api("cart")).data;
  if(c&&!c.items.length)return sheet("<h2>Your cart is empty</h2>");
  await loadAddrs();
  if(!addrs.length)return addressForm({});
  const items=c?c.items.map(i=>`<div class="box"><b>${esc(i.product?i.product.name:"Unavailable")}</b><br>${i.quantity} × ${rs(i.unitPrice)} <button type="button" class="alt" data-remove="${esc(i.cartItemId)}">Remove</button></div>`).join("")+`<h3>Total ${rs(c.subtotal)}</h3>`
    :`<div class="box"><b>${esc(p.name)}</b><br>${rs(p.salePrice||p.price)}<label>Quantity<input class="field" name="quantity" type="number" min="1" max="99" value="1" required></label></div>`;
  const chosen=(c?c.items.map(i=>i.product&&(products.find(x=>x.id===i.product.id)||i.product)):[p]).filter(x=>x&&((x.sizes||[]).length||(x.colors||[]).length));
  const picks=chosen.map((x,i)=>`<div class="box"><b>${esc(x.name)}</b>${[["s","Size",x.sizes],["c","Colour",x.colors]].filter(k=>(k[2]||[]).length).map(k=>`<label>${k[1]}<select class="field" name="${k[0]+i}" required><option value="">Choose</option>${k[2].map(o=>`<option>${esc(o)}</option>`).join("")}</select></label>`).join("")}</div>`).join("");
  sheet(`<form id="order"><h2>Checkout</h2>${items}${picks}<h3>Deliver to</h3>${addrs.map((a,i)=>addrBox(a,true,i)).join("")}<button type="button" class="alt" data-anew="1">+ Add new location</button><button class="go">Place order</button></form>`);
  form($("order"),async v=>{const note=chosen.map((x,i)=>x.name+": "+[v["s"+i],v["c"+i]].filter(Boolean).join(", ")).join("; ");
    const r=await api("order-create",{addressId:v.addressId,quantity:v.quantity,productId:productId||"",note},true);toast("Order placed");show("Orders");await payOrder(r.data.orderId);await loadPublic()});
}
const cart=()=>checkout("");
async function myAddresses(){await loadAddrs();const el=$("addrs");if(el)el.innerHTML=addrs.map(a=>addrBox(a)).join("")||'<p class="muted">No locations saved.</p>'}
const meta=o=>`<small>${esc(o.status)} · payment: ${esc(o.paymentStatus)}</small>${o.note?`<br><small>${esc(o.note)}</small>`:""}`;
const orderCard=o=>`<div class="box"><b>${esc(o.orderNumber)}</b> · ${rs(o.total)}<br>${meta(o)}<br><button class="alt" data-track="${esc(o.id)}">Track</button> ${o.paymentStatus!=="paid"&&o.status!=="cancelled"?`<button class="alt" data-pay="${esc(o.id)}">Pay seller</button>`:""}</div>`;
async function orders(){const box=$("ordersList");
  if(!token()){box.innerHTML='<div class="box">Login to see your orders.<button class="go" data-act="login">Login</button></div>';return}
  box.innerHTML='<p class="muted">Loading…</p>';
  const list=(await api("buyer-orders")).data;box.innerHTML=list.map(orderCard).join("")||'<p class="muted">No orders yet.</p>'}

/* Seller: store, products, statistics */
async function seller(){const box=$("sellBox");
  if(!token()){box.innerHTML='<div class="box"><h2>Sell on Nuvio</h2><p>Login once to start selling.</p><button class="go" data-act="login">Login</button></div>';return}
  box.innerHTML='<p class="muted">Loading…</p>';
  const d=(await api("seller-stats",{days})).data;
  if(!d.store){box.innerHTML=`<h1>Start your shop</h1><form class="box" id="shop">${field("storeName","Shop name")}${field("location","Location (optional)","text",false)}<button class="go">Create shop</button></form>`;
    form($("shop"),async v=>{await api("seller-create-store",v,true);await seller();await loadPublic()});return}
  const [o,m]=await Promise.all([api("seller-orders",{limit:50}),api("seller-products")]), sold=o.data, max=Math.max(...d.daily,1);
  mine=m.data;
  box.innerHTML=`<h1>${esc(d.store.name)}</h1><p class="muted">Seller admin panel</p><div id="share" class="box">Loading…</div><div class="chips" style="overflow:auto">${["Add product","My products","Customer orders","Statistics"].map((t,i)=>`<button data-jump="${i}">${t}</button>`).join("")}</div><form class="box" id="add"><h3>Add product</h3>${productForm({})}<button class="go">Add product</button></form>
  <h2>My products</h2>${mine.map(p=>`<div class="box"><b>${esc(p.name)}</b><br>${rs(p.salePrice||p.price)} · Qty ${p.stock}<br><button class="alt" data-edit="${esc(p.id)}">Edit</button> <button class="alt" data-del="${esc(p.id)}">Delete</button></div>`).join("")||'<p class="muted">No products yet.</p>'}
  <h2>Customer orders</h2>${sold.map(sellerOrder).join("")||'<p class="muted">No orders yet.</p>'}
  <h2>Statistics</h2><div class="chips">${[7,14,30].map(n=>`<button data-days="${n}" class="${n===days?"on":""}">${n} days</button>`).join("")}</div>
  <div class="nums">${[["Sales",rs(d.sales)],["Orders",d.orders],["Items sold",d.units],["Products",d.products]].map(x=>`<div class="box">${x[0]}<b>${x[1]}</b></div>`).join("")}</div>
  <div class="box"><div class="bars">${d.daily.map(v=>`<i style="height:${v/max*100}%" title="${rs(v)}"></i>`).join("")}</div><small class="muted">Daily order value, last ${days} days</small></div>`;
  run(shareBox);
  form($("add"),v=>saveProduct("product-add",v,"Product added"));
}

let mine=[];
function productForm(p){const val=(n,label,type,v,req)=>`<label>${label}<input class="field" name="${n}" type="${type}" value="${esc(v)}" ${type==="number"?'min="0" step="any"':""} ${req?"required":""}></label>`;
  return val("name","Product / food name","text",p.name,1)+`<label>Category<select class="field" name="category">${CATS.map(c=>`<option ${c===p.category?"selected":""}>${esc(c)}</option>`).join("")}</select></label>`+val("price","Price ₹","number",p.price,1)+val("salePrice","Offer price ₹ (optional)","number",p.salePrice)+val("stock","Quantity available","number",p.stock,1)+val("description","Details","text",p.description)+`<label>Photos from phone (max 10)<input class="field" name="file" type="file" accept="image/*" multiple></label>`+val("sizes","Sizes, comma separated (max 10)","text",(p.sizes||[]).join(", "))+val("colors","Colours, comma separated (max 10)","text",(p.colors||[]).join(", "))+``+val("imageUrl","or photo link https://…","url","")}
async function shrink(file){const img=await createImageBitmap(file), k=Math.min(1,800/Math.max(img.width,img.height)), c=document.createElement("canvas");
  c.width=img.width*k;c.height=img.height*k;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
  return c.toDataURL("image/jpeg",.8).split(",")[1]}
async function saveProduct(action,v,msg){const files=[...$(action==="product-add"?"add":"edit").elements.file.files];
  if(files.length>10)throw new Error("Maximum 10 photos");
  v.photos=await Promise.all(files.map(shrink));delete v.file;
  await api(action,v,true);close();toast(msg);await seller();await loadPublic()}
function editProduct(id){const p=mine.find(x=>x.id===id);if(!p)return;
  sheet(`<h2>Edit product</h2><form id="edit">${productForm(p)}<button class="go">Save changes</button></form>`);
  form($("edit"),v=>saveProduct("product-update",{...v,productId:id},"Saved"))}
const NEXT={pending:["confirmed","cancelled"],confirmed:["shipped","cancelled"],shipped:["delivered"]};
const sellerOrder=o=>`<div class="box"><b>${esc(o.orderNumber)}</b> · ${rs(o.total)}<br>${meta(o)}<br><small>${esc(o.address)}</small><br>${(NEXT[o.status]||[]).map(n=>`<button class="alt" data-status="${n}" data-id="${esc(o.id)}">Mark ${n}</button> `).join("")}${NEXT[o.status]?`<button class="alt" data-place="${esc(o.id)}">Update location</button> `:""}${o.paymentStatus!=="paid"&&o.status!=="cancelled"?`<button class="alt" data-paid="${esc(o.id)}">Payment received</button>`:""}</div>`;

function help(){if(!need())return;
  sheet(`<h2>Help center</h2><p class="muted">Report your problem. We will contact you by email.</p><form id="report"><select class="field" name="type">${["Order","Product","Selling","Login / account","App bug","Other"].map(x=>`<option>${x}</option>`).join("")}</select><textarea class="field" name="message" rows="5" minlength="10" maxlength="2000" placeholder="Describe your problem" required></textarea><button class="go">Send report</button></form>`);
  form($("report"),async v=>{const r=await api("report",v,true);sheet(`<h2>Report sent ✓</h2><p>Your report ID: <b>${esc(r.data.reportId)}</b></p>`)})}

function profile(){const u=token()&&user(), w=JSON.parse(localStorage.getItem("nuvio_watch")||"[]");
  $("profileBox").innerHTML=(u?`<div class="box"><h2>${esc(u.name)}</h2><p>${esc(u.email)}</p><button class="alt" data-act="cart">🛒 Cart</button> <button class="alt" data-act="logout">Log out</button>${u.role==="admin"?' <button class="alt" data-page="Admin">Owner panel</button>':""}</div>`:'<div class="box">You are browsing as a guest.<button class="go" data-act="login">Login</button></div>')+'<div class="box"><button class="go" data-act="help">? Help center</button></div>'+(u?'<h2>My delivery locations</h2><div id="addrs"></div><button class="alt" data-anew="p">+ Add location</button>':"")+'<h2>Watchlist</h2><div class="product-grid" id="watch"></div>';
  if(u)run(myAddresses);
  cards("watch",products.filter(p=>w.includes(p.id)))}

const ids={Home:"homePage",Explore:"explorePage",Sell:"sellPage",Orders:"ordersPage",Profile:"profilePage",Shop:"shopPage",Admin:"adminPage"};
function show(n){page=ids[n]?n:"Home";
  if((page==="Home"||page==="Explore")&&!$("storeGrid").children.length)run(loadPublic);
  if(page!=="Shop"&&location.search){history.replaceState(null,"",location.pathname);document.title="Nuvio"}
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===ids[page]));
  document.querySelectorAll(".bottom-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
  drawer(false);window.scrollTo(0,0);
  document.querySelectorAll(".mode").forEach(b=>b.classList.toggle("active",(b.dataset.mode==="seller")===(page==="Sell")));
  if(page==="Admin")run(admin);if(page==="Sell")run(seller);if(page==="Orders")run(orders);if(page==="Profile")profile()}
function drawer(on){["profileDrawer","drawerScrim"].forEach(i=>$(i).classList.toggle("open",on))}
async function logout(){try{await api("logout",{},true)}catch(_){}localStorage.removeItem(TK);localStorage.removeItem(UK);labels();show("Home");toast("Logged out")}

document.addEventListener("click",e=>{
  const t=e.target.closest("button,a,[data-product]");if(!t)return;const d=t.dataset;
  if(t.tagName==="A")e.preventDefault();
  if(d.page)show(d.page);
  else if(d.mode)show(d.mode==="seller"?"Sell":"Home");
  else if(d.act==="login")login();else if(d.act==="signup")login(true);else if(d.act==="close"){after=null;close()}
  else if(d.act==="help"){drawer(false);help()}
  else if(d.act==="cart"){drawer(false);run(cart)}else if(d.act==="logout"||t.id==="drawerLogout")run(logout);
  else if(d.product)detail(d.product);
  else if(d.add){const add=async()=>{await api("cart-add",{productId:d.add,quantity:1},true);await cart()};if(need(add))run(add)}
  else if(d.save){if(need()){const w=JSON.parse(localStorage.getItem("nuvio_watch")||"[]"),has=w.includes(d.save);
    localStorage.setItem("nuvio_watch",JSON.stringify(has?w.filter(x=>x!==d.save):[...w,d.save]));t.textContent=has?"♡ Save":"♥ Saved"}}
  else if(d.remove)run(async()=>{await api("cart-remove",{cartItemId:d.remove},true);await cart()});
  else if(d.edit)editProduct(d.edit);
  else if(d.del){if(confirm("Delete this product?"))run(async()=>{await api("product-delete",{productId:d.del},true);toast("Deleted");await seller();await loadPublic()})}
  else if(d.status){if(d.status!=="cancelled"||confirm("Cancel this order?")){t.disabled=true;run(async()=>{await api("order-status",{orderId:d.id,status:d.status},true);await seller()})}}
  else if(d.buy!==undefined)run(()=>checkout(d.buy));
  else if(d.anew){if(d.anew==="p")back=async()=>{close();await myAddresses()};addressForm({})}
  else if(d.aedit){if(!$("sheet").classList.contains("open"))back=async()=>{close();await myAddresses()};addressForm(addrs.find(a=>a.id===d.aedit))}
  else if(d.adel){if(confirm("Delete this location?")){const inSheet=$("sheet").classList.contains("open");run(async()=>{await api("address-delete",{addressId:d.adel},true);await(inSheet?back():myAddresses())})}}
  else if(d.report)$("rep").hidden=!$("rep").hidden;
  else if(d.star){const f=t.closest("form");f.rating.value=d.star;f.querySelectorAll("[data-star]").forEach(b=>b.textContent=Number(b.dataset.star)<=Number(d.star)?"★":"☆")}
  else if(d.days){days=Number(d.days);run(seller)}
  else if(d.category){$("searchInput").value=d.category==="More"?"":d.category;search()}
  else if(d.store){$("searchInput").value=(t.parentElement.querySelector("b")||{}).textContent||"";search();$("exploreProducts").scrollIntoView({behavior:"smooth"})}
  else if(t.id==="loginBtn")login();
  else if(t.id==="menuBtn"||t.id==="avatarBtn")drawer(true);else if(t.id==="closeDrawer")drawer(false);
  else if(t.id==="searchBtn")search();
  else if(t.id==="allCategories"){$("searchInput").value="";search()}
  else if(t.id==="notificationBtn"){if(need())run(()=>notes(""))}
});
$("drawerScrim").onclick=()=>drawer(false);
$("searchInput").addEventListener("keydown",e=>{if(e.key==="Enter")search()});
/* Public store page: index.html?store=slug */
document.querySelector("main").insertAdjacentHTML("beforeend",'<section class="page" id="shopPage"></section>');
let myStore=null;
const link=s=>location.origin+location.pathname+"?store="+encodeURIComponent(s.slug);
async function openStore(slug){show("Shop");const el=$("shopPage");el.innerHTML='<p class="muted">Loading store…</p>';
  history.replaceState(null,"","?store="+encodeURIComponent(slug));
  let d;try{d=(await api("store-page",{slug})).data}catch(e){el.innerHTML=`<div class="box"><h2>Store unavailable</h2><p>${esc(e.message)}</p><button class="go" data-page="Home">Go to marketplace</button></div>`;return}
  const s=d.store, img=(u,css)=>/^https:/.test(u)?`<img src="${esc(u)}" alt="" style="${css}">`:"";
  products=[...d.products,...products.filter(p=>!d.products.some(x=>x.id===p.id))];
  document.title=s.name;
  el.innerHTML=`${s.published?"":'<div class="box">Draft preview: only you can see this.</div>'}${img(s.bannerUrl,"width:100%;max-height:180px;object-fit:cover;border-radius:18px")}<div class="box">${img(s.logoUrl,"width:64px;height:64px;object-fit:cover;border-radius:50%")}<h1>${esc(s.name)}</h1><p>${esc(s.description)}</p><p class="muted">${esc(s.location)}</p>${s.contact?`<button class="alt" data-sh="chat" data-phone="${esc(s.contact)}">WhatsApp seller</button>`:""}</div><input class="field" id="shopSearch" type="search" placeholder="Search in this store"><div class="product-grid" id="shopProducts"></div>`;
  cards("shopProducts",d.products);
  $("shopSearch").oninput=e=>cards("shopProducts",d.products.filter(p=>(p.name+" "+p.category).toLowerCase().includes(e.target.value.toLowerCase())))}

/* Seller: share, publish and edit the store */
async function shareBox(){const s=myStore=(await api("my-store")).data, el=$("share");if(!s||!el)return;
  const b=(a,t)=>`<button class="alt" data-sh="${a}">${t}</button> `;
  el.innerHTML=`<b>${s.published?"🟢 Published":"⚪ Draft / Unpublished"}</b><p style="word-break:break-all">${esc(link(s))}</p>${b("copy","Copy link")}${b("share","Share")}${b("wa","WhatsApp")}${b("preview","Preview")}${b("edit","Edit store")}<button class="go" data-sh="publish">${s.published?"Unpublish store":"Publish store"}</button>`}
function editStore(){const s=myStore, f=(n,l,v,x="")=>`<label>${l}<input class="field" name="${n}" value="${esc(v)}" ${x}></label>`;
  sheet(`<h2>Edit store</h2><form id="storeForm">${f("storeName","Shop name",s.name,"required")}${f("description","Description",s.description)}${f("location","Location (optional)",s.location)}${f("contact","WhatsApp number (shown to customers)",s.contact,'type="tel"')}${f("upi","Your UPI ID (buyers pay you directly)",s.upi,'placeholder="name@bank"')}${f("paylink","Your payment link (optional)",s.paylink,'type="url"')}${f("logoFile","Logo","",'type="file" accept="image/*"')}${f("bannerFile","Banner","",'type="file" accept="image/*"')}<button class="go">Save</button></form>`);
  form($("storeForm"),async v=>{for(const k of ["logo","banner"]){const file=v[k+"File"];if(file&&file.size)v[k]=await shrink(file);delete v[k+"File"]}
    await api("store-update",v,true);close();toast("Store saved");await seller();await loadPublic()})}
document.addEventListener("click",e=>{const t=e.target.closest("[data-sh],[data-visit]");if(!t)return;
  if(t.dataset.visit!==undefined)return run(()=>openStore(t.dataset.visit));
  const a=t.dataset.sh, s=myStore, wa=(to,text)=>window.open("https://wa.me/"+to+"?text="+encodeURIComponent(text),"_blank");
  if(a==="chat")return wa("91"+t.dataset.phone,"Hi, I saw your store: "+location.href);
  if(a!=="preview"&&a!=="edit"&&a!=="publish"&&!s.published)toast("Publish the store first so customers can open it");
  else if(a==="copy")run(async()=>{await navigator.clipboard.writeText(link(s));toast("Link copied")});
  else if(a==="share")run(async()=>{if(navigator.share)await navigator.share({title:s.name,url:link(s)});else{await navigator.clipboard.writeText(link(s));toast("Link copied")}});
  else if(a==="wa")wa("",s.name+" - "+link(s));
  else if(a==="preview")run(()=>openStore(s.slug));
  else if(a==="edit")editStore();
  else if(a==="publish"&&confirm(s.published?"Unpublish your store?":"Publish your store?"))run(async()=>{await api("store-update",{published:s.published?"no":"yes"},true);await shareBox();await loadPublic()});
});

labels();
run(async()=>{const slug=new URLSearchParams(location.search).get("store");if(slug){await openStore(slug)}else await loadPublic()});

/* Filters */
$("exploreProducts").insertAdjacentHTML("beforebegin",'<div style="display:flex;gap:8px"><select class="field" id="sortBy" aria-label="Sort"><option value="">Sort</option><option value="low">Lowest price</option><option value="high">Highest price</option><option value="top">Top rated</option></select><input class="field" id="maxPrice" type="number" min="0" placeholder="Max price ₹"></div>');
$("sortBy").onchange=$("maxPrice").oninput=search;

/* Admin panel: the server checks the role on every request */
document.querySelector("main").insertAdjacentHTML("beforeend",'<section class="page" id="adminPage"></section>');
async function admin(){const el=$("adminPage");el.innerHTML='<p class="muted">Loading…</p>';
  const d=(await api("admin")).data, b=(act,id,t)=>`<button class="alt" data-adm="${act}" data-id="${esc(id)}">${t}</button>`;
  el.innerHTML=`<h1>Admin</h1><div class="nums">${[["Users",d.users],["Products",d.products],["Orders",d.orders],["Order value",rs(d.sales)]].map(x=>`<div class="box">${x[0]}<b>${x[1]}</b></div>`).join("")}</div><h2>Stores</h2>${d.stores.map(s=>`<div class="box"><b>${esc(s.name)}</b><br>${s.suspended?b("restore",s.id,"Restore"):b("suspend",s.id,"Suspend")}</div>`).join("")}<h2>Open reports</h2>${d.reports.map(r=>`<div class="box"><b>${esc(r.type)}</b> · ${esc(r.email)}<br>${esc(r.message)}<br>${b("resolve",r.id,"Mark resolved")}</div>`).join("")||'<p class="muted">No open reports.</p>'}`}
document.addEventListener("click",e=>{const t=e.target.closest("[data-adm]");if(!t)return;
  if(t.dataset.adm==="suspend"&&!confirm("Suspend this store?"))return;
  run(async()=>{await api("admin-action",{do:t.dataset.adm,id:t.dataset.id},true);await admin();await loadPublic()})});


/* Payment goes straight to the seller */
async function payOrder(orderId){const d=(await api("pay-info",{orderId})).data;
  if(!d.upi&&!d.paylink)return sheet(`<h2>Order ${esc(d.number)}</h2><p>This seller has not added online payment. Pay on delivery.</p>`);
  const upi="upi://pay?"+new URLSearchParams({pa:d.upi,pn:d.shop,am:d.total,cu:"INR",tn:d.number}).toString().replace(/\+/g,"%20");
  sheet(`<h2>Pay ${rs(d.total)} to ${esc(d.shop)}</h2>${d.upi?`<p>UPI ID: <b>${esc(d.upi)}</b></p><button class="go" id="upiBtn">Open UPI app</button>`:""}${d.paylink?`<button class="go" id="linkBtn">Seller payment page</button>`:""}<form id="paid"><label>After paying, enter the UPI transaction ID<input class="field" name="ref" minlength="6" maxlength="40" required></label><button class="go">I have paid</button></form>`);
  if(d.upi)$("upiBtn").onclick=()=>location.href=upi;
  if(d.paylink)$("linkBtn").onclick=()=>window.open(d.paylink,"_blank","noopener");
  form($("paid"),async v=>{await api("payment-sent",{orderId,ref:v.ref},true);close();toast("Sent to seller for confirmation");show("Orders")})}
async function notes(orderId){const d=(await api("notifications",orderId?{orderId}:{})).data;
  sheet(`<h2>${orderId?"Order timeline":"Notifications"}</h2>${d.map(n=>`<div class="box"><b>${esc(n.title)}</b><br>${esc(n.message)}<br><small class="muted">${esc(new Date(n.at).toLocaleString("en-IN"))}</small></div>`).join("")||'<p class="muted">Nothing yet.</p>'}`)}
document.addEventListener("click",e=>{const t=e.target.closest("[data-track],[data-pay],[data-paid],[data-place],[data-jump]");if(!t)return;const d=t.dataset;
  if(d.jump!==undefined)$("sellBox").querySelectorAll("h2,#add")[[0,1,2,3][d.jump]].scrollIntoView({behavior:"smooth"});
  else if(d.track)run(()=>notes(d.track));else if(d.pay)run(()=>payOrder(d.pay));
  else if(d.paid){if(confirm("Did the money reach your account?"))run(async()=>{await api("payment-confirm",{orderId:d.paid},true);await seller()})}
  else{const place=prompt("Where is the order now?");if(place)run(async()=>{await api("order-track",{orderId:d.place,place},true);toast("Buyer notified")})}
});
