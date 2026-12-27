const navButtons = document.querySelectorAll('.nav-item[data-page]');
const overview = document.getElementById('overviewPage');
const generic = document.getElementById('genericPage');
const title = document.getElementById('pageTitle');
const subtitle = document.getElementById('pageSubtitle');
const crumb = document.getElementById('crumb');
const genericTitle = document.getElementById('genericTitle');
const genericText = document.getElementById('genericText');
const genericAction = document.getElementById('genericAction');
const productsPage = document.getElementById('productsPage');
const toast = document.getElementById('toast');

const pageCopy = {
  'Orders':['Manage and fulfil every customer order.','Your orders will appear here once your store starts receiving purchases.','Create order'],
  'Products':['Add products and keep your catalogue organised.','Create physical products, services, or downloadable products in one place.','＋ Add product'],
  'Customers':['Build stronger relationships with your customers.','Customer profiles, contact details, and purchase history will live here.','Add customer'],
  'Store':['Create a storefront that looks and feels like your brand.','Your public store setup will be connected when the backend is added.','Customize store'],
  'Link in bio':['Put all your important links in one shareable page.','Add social profiles, product links, videos, and contact buttons.','Build link page'],
  'Digital products':['Sell downloads, templates, guides, and courses.','Upload a digital file and connect it to a product listing.','Add digital product'],
  'Marketing':['Bring customers back with simple marketing tools.','Campaigns, discount codes, and customer announcements will appear here.','Create campaign'],
  'Reports':['Understand what is working in your business.','Sales, orders, traffic, and product reports will be available here.','View reports'],
  'Apps':['Connect the tools you already use.','Payment gateways, analytics, email, and other integrations will appear here.','Explore apps'],
  'Settings':['Manage your workspace and store preferences.','Update your profile, domain, payments, team access, and plan settings.','Open settings']
};

function showToast(message){
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(()=>toast.classList.remove('show'),2600);
}
function openPage(page){
  navButtons.forEach(btn=>btn.classList.toggle('active',btn.dataset.page===page));
  crumb.textContent=page;
  productsPage.classList.add('hidden');
  if(page==='Overview'){
    overview.classList.remove('hidden'); generic.classList.add('hidden');
    title.innerHTML='Good morning, Creator <span>✦</span>';
    subtitle.textContent="Here’s what’s happening with your business today.";
  }else if(page==='Products'){
    overview.classList.add('hidden'); generic.classList.add('hidden'); productsPage.classList.remove('hidden');
    title.textContent='Products'; subtitle.textContent='Manage your catalogue and keep your listings up to date.';
    renderProducts();
  }else{
    overview.classList.add('hidden'); generic.classList.remove('hidden');
    title.textContent=page;
    const copy=pageCopy[page]||['Manage your workspace.','Your tools will appear here.','Continue'];
    subtitle.textContent=copy[0]; genericTitle.textContent=page; genericText.textContent=copy[1]; genericAction.textContent=copy[2];
  }
  document.getElementById('sidebar').classList.remove('open');
}
navButtons.forEach(btn=>btn.addEventListener('click',()=>openPage(btn.dataset.page)));
document.querySelectorAll('[data-goto]').forEach(btn=>btn.addEventListener('click',()=>openPage(btn.dataset.goto)));
document.getElementById('mobileMenu').addEventListener('click',()=>document.getElementById('sidebar').classList.toggle('open'));
document.getElementById('addProductBtn').addEventListener('click',()=>{openPage('Products');openProductModal();});
document.getElementById('genericAction').addEventListener('click',()=>showToast('This section is a UI preview. Backend setup is the next development step.'));
document.getElementById('previewBtn').addEventListener('click',()=>showToast('Your public store preview will be available after store setup.'));
document.getElementById('setupBtn').addEventListener('click',()=>showToast('Store setup checklist selected.'));
document.getElementById('dismissBanner').addEventListener('click',()=>document.querySelector('.setup-banner').remove());
document.querySelectorAll('.filter-btn,.dots,.icon-btn').forEach(btn=>btn.addEventListener('click',()=>showToast('This control will be connected in the next version.')));
document.getElementById('todayLabel').textContent = new Intl.DateTimeFormat('en-IN',{weekday:'long',day:'numeric',month:'long'}).format(new Date()).toUpperCase();


// Demo authentication flow. For production, replace this with a secure backend.
const authScreen = document.getElementById('authScreen');
const onboardingScreen = document.getElementById('onboardingScreen');
const signupForm = document.getElementById('signupForm');
const loginForm = document.getElementById('loginForm');
const forgotForm = document.getElementById('forgotForm');
const onboardingForm = document.getElementById('onboardingForm');
const authHeading = document.getElementById('authHeading');
const authDescription = document.getElementById('authDescription');
const authForms = {signup:signupForm,login:loginForm,forgot:forgotForm};

function switchAuth(mode){
  Object.entries(authForms).forEach(([key,form])=>form.classList.toggle('hidden',key!==mode));
  authHeading.textContent = mode==='signup' ? 'Create your Nuvio account' : mode==='login' ? 'Welcome back' : 'Reset your password';
  authDescription.textContent = mode==='signup' ? 'Start building your online business today.' : mode==='login' ? 'Log in to continue to your workspace.' : 'We’ll show you how password recovery works in this prototype.';
}
document.querySelectorAll('[data-auth]').forEach(btn=>btn.addEventListener('click',()=>switchAuth(btn.dataset.auth)));

function getAccount(){ try{return JSON.parse(localStorage.getItem('nuvio_demo_account')||'null')}catch(e){return null} }
function getSession(){ try{return JSON.parse(sessionStorage.getItem('nuvio_demo_session')||'null')}catch(e){return null} }
function showWorkspace(){
  const account=getAccount(), session=getSession();
  if(!account || !session || session.email!==account.email){
    authScreen.classList.remove('hidden'); onboardingScreen.classList.add('hidden'); document.querySelector('.app-shell').classList.add('hidden'); return;
  }
  authScreen.classList.add('hidden');
  if(!account.workspace || !account.store){
    onboardingScreen.classList.remove('hidden'); document.querySelector('.app-shell').classList.add('hidden');
    document.getElementById('workspaceName').value=account.workspace||'';
    document.getElementById('storeName').value=account.store||'';
    return;
  }
  onboardingScreen.classList.add('hidden'); document.querySelector('.app-shell').classList.remove('hidden');
  const profileName=document.querySelector('.profile strong');
  const profileEmail=document.querySelector('.profile small');
  if(profileName) profileName.textContent=account.name||'Creator';
  if(profileEmail) profileEmail.textContent=account.email;
  const greeting=document.querySelector('#pageTitle');
  if(greeting && document.getElementById('crumb').textContent==='Overview') greeting.innerHTML=`Good morning, ${escapeHtml(account.name||'Creator')} <span>✦</span>`;
  const workspaceLabel=document.querySelector('.workspace strong');
  if(workspaceLabel) workspaceLabel.textContent=account.workspace;
  const workspacePlan=document.querySelector('.workspace small');
  if(workspacePlan) workspacePlan.textContent='Free plan';
}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
signupForm.addEventListener('submit',e=>{
  e.preventDefault();
  const name=document.getElementById('signupName').value.trim();
  const email=document.getElementById('signupEmail').value.trim().toLowerCase();
  const password=document.getElementById('signupPassword').value;
  if(password.length<8){showToast('Use a password with at least 8 characters.');return;}
  if(getAccount() && getAccount().email===email){showToast('An account with this email already exists in this browser.');switchAuth('login');return;}
  // Demo-only local account; password is not sent to any server.
  localStorage.setItem('nuvio_demo_account',JSON.stringify({name,email,password,workspace:'',store:'',businessType:''}));
  sessionStorage.setItem('nuvio_demo_session',JSON.stringify({email}));
  showWorkspace();
});
loginForm.addEventListener('submit',e=>{
  e.preventDefault();
  const email=document.getElementById('loginEmail').value.trim().toLowerCase();
  const password=document.getElementById('loginPassword').value;
  const account=getAccount();
  if(!account || account.email!==email || account.password!==password){showToast('Account not found or password does not match on this browser.');return;}
  sessionStorage.setItem('nuvio_demo_session',JSON.stringify({email}));
  showWorkspace();
});
forgotForm.addEventListener('submit',e=>{
  e.preventDefault();
  const email=document.getElementById('forgotEmail').value.trim().toLowerCase();
  const account=getAccount();
  showToast(account && account.email===email ? 'Demo: ask the site owner to reset this local prototype account.' : 'No local prototype account found for this email.');
});
onboardingForm.addEventListener('submit',e=>{
  e.preventDefault();
  const account=getAccount(); if(!account){showWorkspace();return;}
  account.workspace=document.getElementById('workspaceName').value.trim();
  account.store=document.getElementById('storeName').value.trim();
  account.businessType=document.getElementById('businessType').value;
  localStorage.setItem('nuvio_demo_account',JSON.stringify(account));
  showWorkspace(); showToast('Your demo workspace has been created.');
});
document.getElementById('logoutBtn').addEventListener('click',()=>{
  sessionStorage.removeItem('nuvio_demo_session'); showWorkspace(); switchAuth('login');
});
showWorkspace();


// Product catalogue prototype: saved in this browser only (localStorage).
const productStoreKey = 'nuvio_demo_products';
const productModal = document.getElementById('productModal');
const productForm = document.getElementById('productForm');
const productRows = document.getElementById('productRows');
const productSearch = document.getElementById('productSearch');

function getProducts(){
  try { return JSON.parse(localStorage.getItem(productStoreKey) || '[]'); }
  catch(e) { return []; }
}
function saveProducts(items){ localStorage.setItem(productStoreKey, JSON.stringify(items)); }
function formatRupees(value){ return '₹' + Number(value || 0).toLocaleString('en-IN'); }
function renderProducts(){
  const all = getProducts();
  const q = (productSearch?.value || '').trim().toLowerCase();
  const items = all.filter(p => p.name.toLowerCase().includes(q) || p.type.toLowerCase().includes(q));
  document.getElementById('productSummary').innerHTML =
    `<div><strong>${all.length}</strong><span>Total products</span></div>
     <div><strong>${all.filter(p=>p.status==='Active').length}</strong><span>Active listings</span></div>
     <div><strong>${all.filter(p=>p.type==='Digital').length}</strong><span>Digital products</span></div>`;
  productRows.innerHTML = items.map(p => `<tr>
    <td><div class="product-name-cell"><span class="product-thumb">${escapeHtml(p.name.slice(0,1).toUpperCase())}</span><div><strong>${escapeHtml(p.name)}</strong><small>${escapeHtml(p.description || 'No description added')}</small></div></div></td>
    <td>${escapeHtml(p.type)}</td><td><strong>${formatRupees(p.price)}</strong></td>
    <td>${p.type==='Digital' || p.type==='Service' ? '—' : Number(p.stock)}</td>
    <td><span class="product-status ${p.status==='Active'?'is-active':'is-draft'}">${escapeHtml(p.status)}</span></td>
    <td><button class="table-action" data-edit-product="${p.id}">Edit</button><button class="table-action danger" data-delete-product="${p.id}">Delete</button></td>
  </tr>`).join('');
  document.getElementById('productEmpty').classList.toggle('hidden', items.length !== 0);
  productRows.querySelectorAll('[data-edit-product]').forEach(btn => btn.addEventListener('click',()=>editProduct(btn.dataset.editProduct)));
  productRows.querySelectorAll('[data-delete-product]').forEach(btn => btn.addEventListener('click',()=>deleteProduct(btn.dataset.deleteProduct)));
}
function openProductModal(product){
  productForm.reset();
  document.getElementById('editProductId').value = product?.id || '';
  document.getElementById('productModalTitle').textContent = product ? 'Edit product' : 'Add product';
  document.getElementById('productName').value = product?.name || '';
  document.getElementById('productType').value = product?.type || 'Physical';
  document.getElementById('productPrice').value = product?.price || '';
  document.getElementById('productStock').value = product?.stock ?? 10;
  document.getElementById('productStatus').value = product?.status || 'Active';
  document.getElementById('productDescription').value = product?.description || '';
  productModal.classList.remove('hidden');
}
function closeProductModal(){ productModal.classList.add('hidden'); }
function editProduct(id){
  const item = getProducts().find(p=>p.id===id);
  if(item) openProductModal(item);
}
function deleteProduct(id){
  if(!confirm('Delete this product from this browser?')) return;
  saveProducts(getProducts().filter(p=>p.id!==id)); renderProducts(); showToast('Product deleted.');
}
document.getElementById('productsAddBtn').addEventListener('click',()=>openProductModal());
document.getElementById('closeProductModal').addEventListener('click',closeProductModal);
document.getElementById('cancelProduct').addEventListener('click',closeProductModal);
productModal.addEventListener('click',e=>{if(e.target===productModal) closeProductModal();});
productSearch.addEventListener('input',renderProducts);
productForm.addEventListener('submit',e=>{
  e.preventDefault();
  const id = document.getElementById('editProductId').value || ('p_' + Date.now());
  const items = getProducts();
  const product = {
    id,
    name: document.getElementById('productName').value.trim(),
    type: document.getElementById('productType').value,
    price: Number(document.getElementById('productPrice').value),
    stock: Number(document.getElementById('productStock').value || 0),
    status: document.getElementById('productStatus').value,
    description: document.getElementById('productDescription').value.trim()
  };
  if(!product.name || !Number.isFinite(product.price) || product.price <= 0){showToast('Enter a product name and valid price.');return;}
  const existing = items.findIndex(p=>p.id===id);
  if(existing>=0) items[existing]=product; else items.unshift(product);
  saveProducts(items); closeProductModal(); renderProducts();
  showToast(existing>=0 ? 'Product updated.' : 'Product added.');
});
