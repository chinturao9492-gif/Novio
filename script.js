const pages={Home:'homePage',Explore:'explorePage',Sell:'sellPage',Orders:'ordersPage',Profile:'profilePage'};
let currentMode='buyer';
const sampleProducts=[
 {name:'Everyday Phone Stand',category:'Accessories',price:199,emoji:'📱',store:'Tech World'},
 {name:'Minimal Tote Bag',category:'Fashion',price:349,emoji:'👜',store:'Fashion Hub'},
 {name:'Kitchen Storage Set',category:'Home & Kitchen',price:499,emoji:'🍱',store:'Home Store'},
 {name:'Wireless Earbuds',category:'Electronics',price:899,emoji:'🎧',store:'Mega Market'}
];
function toast(message){const el=document.getElementById('toast');el.textContent=message;el.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>el.classList.remove('show'),2200)}
function renderProducts(target,items=sampleProducts){document.getElementById(target).innerHTML=items.map(p=>`<article class="product-card"><div class="product-image">${p.emoji}</div><div class="product-details"><small>${p.category} · ${p.store}</small><b>${p.name}</b><span class="product-price">₹${p.price.toLocaleString('en-IN')}</span><button class="save-product">♡ Save</button></div></article>`).join('');document.querySelectorAll('.save-product').forEach(b=>b.onclick=()=>{b.textContent=b.textContent.includes('Saved')?'♡ Save':'♥ Saved';toast(b.textContent.includes('Saved')?'Added to watchlist':'Removed from watchlist')})}
function showPage(name){const id=pages[name]||pages.Home;document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));document.getElementById(id).classList.add('active');document.querySelectorAll('.bottom-item').forEach(b=>b.classList.toggle('active',b.dataset.page===name));closeDrawer();window.scrollTo({top:0,behavior:'smooth'});}
function setMode(mode){currentMode=mode;document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));document.getElementById('buyerView').classList.toggle('hidden',mode!=='buyer');document.getElementById('sellerView').classList.toggle('hidden',mode!=='seller');document.getElementById('modeEyebrow').textContent=mode==='buyer'?'BUYER MODE':'SELLER MODE';document.getElementById('helloSub').textContent=mode==='buyer'?'Your shopping activity at a glance.':'Your store performance at a glance.';if(mode==='seller')showPage('Home');toast(mode==='buyer'?'Buyer mode selected':'Seller mode selected')}
function openDrawer(){document.getElementById('profileDrawer').classList.add('open');document.getElementById('drawerScrim').classList.add('open')}
function closeDrawer(){document.getElementById('profileDrawer').classList.remove('open');document.getElementById('drawerScrim').classList.remove('open')}
document.querySelectorAll('.bottom-item').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
document.getElementById('menuBtn').onclick=openDrawer;document.getElementById('avatarBtn').onclick=openDrawer;document.getElementById('closeDrawer').onclick=closeDrawer;document.getElementById('drawerScrim').onclick=closeDrawer;
document.getElementById('notificationBtn').onclick=()=>toast('You are all caught up.');
document.getElementById('exploreMore').onclick=()=>toast('Explore filters will be added in the next update.');
document.getElementById('allCategories').onclick=()=>toast('Showing all available categories.');
document.getElementById('searchBtn').onclick=searchProducts;
document.getElementById('searchInput').addEventListener('keydown',e=>{if(e.key==='Enter')searchProducts()});
document.querySelectorAll('[data-category]').forEach(b=>b.onclick=()=>{document.getElementById('searchInput').value=b.dataset.category;searchProducts();});
function searchProducts(){const q=document.getElementById('searchInput').value.trim().toLowerCase();const filtered=sampleProducts.filter(p=>(p.name+' '+p.category+' '+p.store).toLowerCase().includes(q));renderProducts('exploreProducts',filtered);if(!filtered.length)document.getElementById('exploreProducts').innerHTML='<p class="muted">No demo products match this search.</p>';toast(q?`Search results for "${q}"`:'Showing popular products')}
document.querySelectorAll('.order-tabs button').forEach(btn=>btn.onclick=()=>{document.querySelectorAll('.order-tabs button').forEach(x=>x.classList.remove('selected'));btn.classList.add('selected');toast(`${btn.textContent} filter selected`)});
document.getElementById('logoutAction').onclick=()=>toast('Demo profile: secure logout will be connected with authentication.');
document.getElementById('drawerLogout').onclick=()=>{closeDrawer();toast('Demo logout. Authentication is not connected yet.')};
renderProducts('homeProducts');renderProducts('exploreProducts');
