/* NUVIO FRONTEND SCRIPT
   Backend: Google Apps Script Web App
*/

const NUVIO_CONFIG = {
  API_URL: "https://script.google.com/macros/s/AKfycbxWTKNh5nfhxAhKkqcWWMhqBJm6qnISN7l7Hi1jbrMc3HGAndSSfDCsJeGWsvf6T6e58gA/exec",
  TOKEN_KEY: "nuvio_session_token",
  USER_KEY: "nuvio_user"
};

const pages = {
  Home: "homePage",
  Explore: "explorePage",
  Sell: "sellPage",
  Orders: "ordersPage",
  Profile: "profilePage"
};

let currentMode = "buyer";
let nuvioProducts = [];
let nuvioCategories = [];
let nuvioCart = null;
let nuvioSellerDashboard = null;

const sampleProducts = [
  { name: "Everyday Phone Stand", category: "Accessories", price: 199, emoji: "📱", store: "Tech World" },
  { name: "Minimal Tote Bag", category: "Fashion", price: 349, emoji: "👜", store: "Fashion Hub" },
  { name: "Kitchen Storage Set", category: "Home & Kitchen", price: 499, emoji: "🍱", store: "Home Store" },
  { name: "Wireless Earbuds", category: "Electronics", price: 899, emoji: "🎧", store: "Mega Market" }
];

function $(id) {
  return document.getElementById(id);
}

function toast(message) {
  const el = $("toast");
  if (!el) {
    console.log(message);
    return;
  }
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

function getNuvioToken() {
  return localStorage.getItem(NUVIO_CONFIG.TOKEN_KEY) || "";
}

function getNuvioUser() {
  try {
    return JSON.parse(localStorage.getItem(NUVIO_CONFIG.USER_KEY) || "null");
  } catch (_) {
    return null;
  }
}

function saveNuvioSession(data) {
  if (data && data.token) {
    localStorage.setItem(NUVIO_CONFIG.TOKEN_KEY, data.token);
  }
  if (data && data.user) {
    localStorage.setItem(NUVIO_CONFIG.USER_KEY, JSON.stringify(data.user));
  }
  updateProfileLabels();
}

function clearNuvioSession() {
  localStorage.removeItem(NUVIO_CONFIG.TOKEN_KEY);
  localStorage.removeItem(NUVIO_CONFIG.USER_KEY);
  updateProfileLabels();
}

function updateProfileLabels() {
  const user = getNuvioUser();
  const name = user
    ? (user.full_name || user.name || user.username || "Nuvio User")
    : "Guest";
  const username = user && user.username
    ? "@" + user.username
    : "Browse as guest";

  ["profileName", "drawerProfileName", "helloName"].forEach(id => {
    if ($(id)) $(id).textContent = name;
  });

  ["profileUsername", "drawerUsername"].forEach(id => {
    if ($(id)) $(id).textContent = username;
  });
}

/* API GET */

async function nuvioApiGet(action, params = {}) {
  const url = new URL(NUVIO_CONFIG.API_URL);
  url.searchParams.set("action", action);

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  const token = getNuvioToken();
  if (token) url.searchParams.set("token", token);

  const response = await fetch(url.toString(), {
    method: "GET",
    redirect: "follow"
  });

  if (!response.ok) {
    throw new Error("API request failed: HTTP " + response.status);
  }

  const result = await response.json();

  if (result && result.success === false) {
    throw new Error(result.message || "API request failed");
  }

  return result;
}

/* API POST */

async function nuvioApiPost(action, payload = {}) {
  const body = { ...payload, action };

  const token = getNuvioToken();
  if (token && !body.token) body.token = token;

  const response = await fetch(NUVIO_CONFIG.API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(body),
    redirect: "follow"
  });

  if (!response.ok) {
    throw new Error("API request failed: HTTP " + response.status);
  }

  const result = await response.json();

  if (result && result.success === false) {
    throw new Error(result.message || "API request failed");
  }

  return result;
}

/* PRODUCT NORMALIZATION */

function normalizeProduct(p) {
  return {
    ...p,
    name: p.product_name || p.name || "Product",
    category: p.category_name || p.category || "General",
    price: Number(p.sale_price || p.base_price || p.price || 0),
    emoji: p.emoji || "🛍️",
    store: p.store_name || p.store || "Nuvio Store"
  };
}

/* RENDER PRODUCTS */

function renderProducts(target, items = sampleProducts) {
  const container = $(target);
  if (!container) return;

  container.innerHTML = items.map((raw, index) => {
    const p = normalizeProduct(raw);
    const productId = p.product_id || p.id || "";

    return `
      <article class="product-card"
        data-product-id="${escapeHtml(productId)}">
        <div class="product-image">
          ${escapeHtml(p.emoji)}
        </div>
        <div class="product-details">
          <small>
            ${escapeHtml(p.category)} ·
            ${escapeHtml(p.store)}
          </small>
          <b>${escapeHtml(p.name)}</b>
          <span class="product-price">
            ₹${Number(p.price).toLocaleString("en-IN")}
          </span>
          <button
            class="save-product"
            type="button"
            data-product-index="${index}">
            ♡ Save
          </button>
        </div>
      </article>
    `;
  }).join("");

  container.querySelectorAll(".save-product").forEach(button => {
    button.onclick = async () => {
      const p = normalizeProduct(items[Number(button.dataset.productIndex)]);
      const productId = p.product_id || p.id;

      if (!getNuvioToken()) {
        toast("Please login to save products.");
        return;
      }

      if (!productId) {
        toast("This demo product cannot be saved yet.");
        return;
      }

      button.textContent =
        button.textContent.includes("Saved") ? "♡ Save" : "♥ Saved";

      toast("Saved on this screen only. Watchlist API is not included in Backend V2 yet.");
    };
  });
}

/* HTML ESCAPE */

function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char]));
}

/* LOAD PUBLIC DATA */

async function loadPublicData() {
  try {
    const [productResult, categoryResult] = await Promise.all([
      nuvioApiGet("products", { page: 1, limit: 20 }),
      nuvioApiGet("categories")
    ]);

    const products = productResult.products || productResult.data || [];
    const categories = categoryResult.categories || categoryResult.data || [];

    nuvioProducts = products.map(normalizeProduct);
    nuvioCategories = categories;

    if (nuvioProducts.length) {
      renderProducts("homeProducts", nuvioProducts.slice(0, 8));
      renderProducts("exploreProducts", nuvioProducts);
    } else {
      renderProducts("homeProducts", sampleProducts);
      renderProducts("exploreProducts", sampleProducts);
    }

    renderCategoriesIfPossible(categories);
  } catch (error) {
    console.warn("Nuvio public API could not load:", error);
    renderProducts("homeProducts", sampleProducts);
    renderProducts("exploreProducts", sampleProducts);
    toast("Showing demo products. API connection needs checking.");
  }
}

/* RENDER CATEGORIES */

function renderCategoriesIfPossible(categories) {
  const container =
    $("categoryList") ||
    $("categoriesList") ||
    $("allCategoryList");

  if (!container || !Array.isArray(categories) || !categories.length) {
    return;
  }

  container.innerHTML = categories.map(category => {
    const name = category.category_name || category.name || "";

    return `
      <button
        type="button"
        data-category="${escapeHtml(name)}">
        ${escapeHtml(name)}
      </button>
    `;
  }).join("");

  container.querySelectorAll("[data-category]").forEach(button => {
    button.onclick = () => {
      if ($("searchInput")) {
        $("searchInput").value = button.dataset.category;
      }
      searchProducts();
    };
  });
}

/* PAGE NAVIGATION */

function showPage(name) {
  const id = pages[name] || pages.Home;

  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });

  if ($(id)) $(id).classList.add("active");

  document.querySelectorAll(".bottom-item").forEach(button => {
    button.classList.toggle("active", button.dataset.page === name);
  });

  closeDrawer();

  window.scrollTo({ top: 0, behavior: "smooth" });

  if (name === "Orders") loadBuyerOrders();

  if (name === "Sell" && currentMode === "seller") {
    loadSellerDashboard();
  }
}

/* BUYER / SELLER MODE */

function setMode(mode) {
  currentMode = mode;

  document.querySelectorAll("[data-mode]").forEach(button => {
    button.classList.toggle("active", button.dataset.mode === mode);
  });

  if ($("buyerView")) {
    $("buyerView").classList.toggle("hidden", mode !== "buyer");
  }

  if ($("sellerView")) {
    $("sellerView").classList.toggle("hidden", mode !== "seller");
  }

  if ($("modeEyebrow")) {
    $("modeEyebrow").textContent =
      mode === "buyer" ? "BUYER MODE" : "SELLER MODE";
  }

  if ($("helloSub")) {
    $("helloSub").textContent =
      mode === "buyer"
        ? "Your shopping activity at a glance."
        : "Your store performance at a glance.";
  }

  if (mode === "seller") loadSellerDashboard();

  showPage("Home");

  toast(mode === "buyer" ? "Buyer mode selected" : "Seller mode selected");
}

/* DRAWER */

function openDrawer() {
  if ($("profileDrawer")) $("profileDrawer").classList.add("open");
  if ($("drawerScrim")) $("drawerScrim").classList.add("open");
}

function closeDrawer() {
  if ($("profileDrawer")) $("profileDrawer").classList.remove("open");
  if ($("drawerScrim")) $("drawerScrim").classList.remove("open");
}

/* SEARCH */

function searchProducts() {
  const q = $("searchInput")
    ? $("searchInput").value.trim().toLowerCase()
    : "";

  const source = nuvioProducts.length ? nuvioProducts : sampleProducts;

  const filtered = source.filter(p => {
    const item = normalizeProduct(p);
    return (item.name + " " + item.category + " " + item.store)
      .toLowerCase()
      .includes(q);
  });

  renderProducts("exploreProducts", filtered);

  if (!filtered.length && $("exploreProducts")) {
    $("exploreProducts").innerHTML =
      '<p class="muted">No products match this search.</p>';
  }

  toast(q ? `Search results for "${q}"` : "Showing popular products");
}

/* SIGNUP */

async function nuvioSignup(formData) {
  try {
    const result = await nuvioApiPost("signup", formData);
    if (result.token) saveNuvioSession(result);
    toast(result.message || "Account created.");
    return result;
  } catch (error) {
    toast(error.message);
    throw error;
  }
}

/* LOGIN */

async function nuvioLogin(email, password) {
  try {
    const result = await nuvioApiPost("login", { email, password });
    saveNuvioSession(result);
    toast("Login successful");
    return result;
  } catch (error) {
    toast(error.message);
    throw error;
  }
}

/* LOGOUT */

async function nuvioLogout() {
  try {
    if (getNuvioToken()) await nuvioApiPost("logout", {});
  } catch (error) {
    console.warn("Logout API error:", error);
  }

  clearNuvioSession();
  closeDrawer();
  toast("Logged out");
}

/* CART */

async function loadCart() {
  if (!getNuvioToken()) {
    nuvioCart = null;
    toast("Please login to view your cart.");
    return null;
  }

  try {
    nuvioCart = await nuvioApiGet("cart");
    return nuvioCart;
  } catch (error) {
    toast(error.message);
    throw error;
  }
}

/* ADD TO CART */

async function addToCart(productId, quantity = 1, variantId = "") {
  if (!getNuvioToken()) {
    toast("Please login before adding items to cart.");
    return null;
  }

  try {
    const result = await nuvioApiPost("cart-add", {
      product_id: productId,
      quantity: Number(quantity),
      variant_id: variantId
    });
    toast("Added to cart");
    return result;
  } catch (error) {
    toast(error.message);
    throw error;
  }
}

/* UPDATE CART */

async function updateCartItem(cartItemId, quantity) {
  const result = await nuvioApiPost("cart-update", {
    cart_item_id: cartItemId,
    quantity: Number(quantity)
  });
  await loadCart();
  return result;
}

/* REMOVE CART ITEM */

async function removeCartItem(cartItemId) {
  const result = await nuvioApiPost("cart-remove", {
    cart_item_id: cartItemId
  });
  await loadCart();
  return result;
}

/* CREATE ORDER */

async function createNuvioOrder(addressId, buyerNote = "") {
  if (!getNuvioToken()) {
    toast("Please login to place an order.");
    return null;
  }

  try {
    const result = await nuvioApiPost("order-create", {
      shipping_address_id: addressId,
      buyer_note: buyerNote
    });
    toast("Order placed. Payment is not connected yet.");
    return result;
  } catch (error) {
    toast(error.message);
    throw error;
  }
}

/* BUYER ORDERS */

async function loadBuyerOrders() {
  if (!getNuvioToken()) return;

  try {
    const result = await nuvioApiGet("buyer-orders");
    const orders = result.orders || result.data || [];
    const container = $("ordersList");

    if (!container) return;

    container.innerHTML = orders.length
      ? orders.map(order => `
        <article class="order-card">
          <b>
            Order ${escapeHtml(order.order_number || order.order_id || "")}
          </b>
          <span>
            ₹${Number(order.grand_total || 0).toLocaleString("en-IN")}
          </span>
          <small>
            ${escapeHtml(order.order_status || "Pending")}
            ·
            ${escapeHtml(order.payment_status || "Unpaid")}
          </small>
        </article>
      `).join("")
      : '<p class="muted">No orders yet.</p>';
  } catch (error) {
    console.warn("Buyer orders:", error);
    toast("Buyer order history endpoint may not be available in this API version.");
  }
}

/* SELLER DASHBOARD */

async function loadSellerDashboard() {
  if (!getNuvioToken()) {
    toast("Please login to open the seller dashboard.");
    return null;
  }

  try {
    nuvioSellerDashboard = await nuvioApiGet("seller-dashboard");

    const data =
      nuvioSellerDashboard.dashboard ||
      nuvioSellerDashboard.data ||
      nuvioSellerDashboard;

    setTextIfPresent("sellerProductsSold", data.total_products_sold);
    setTextIfPresent("sellerTotalSales", data.total_sales_amount);
    setTextIfPresent("sellerTotalOrders", data.total_seller_orders);
    setTextIfPresent("sellerPendingOrders", data.pending_seller_orders);

    return data;
  } catch (error) {
    toast(error.message);
    return null;
  }
}

/* UPDATE DASHBOARD TEXT */

function setTextIfPresent(id, value) {
  if ($(id) && value !== undefined && value !== null) {
    $(id).textContent = value;
  }
}

/* CREATE SELLER STORE */

async function createNuvioStore(storeName, description = "") {
  const result = await nuvioApiPost("seller-create-store", {
    store_name: storeName,
    description
  });
  toast("Store created");
  return result;
}

/* GLOBAL FUNCTIONS */

window.nuvioSignup = nuvioSignup;
window.nuvioLogin = nuvioLogin;
window.nuvioLogout = nuvioLogout;
window.loadCart = loadCart;
window.addToCart = addToCart;
window.updateCartItem = updateCartItem;
window.removeCartItem = removeCartItem;
window.createNuvioOrder = createNuvioOrder;
window.loadBuyerOrders = loadBuyerOrders;
window.loadSellerDashboard = loadSellerDashboard;
window.createNuvioStore = createNuvioStore;
window.showPage = showPage;
window.setMode = setMode;

/* PAGE BUTTONS (.bottom-item buttons also have data-page) */

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.page));
});

document.querySelectorAll("[data-mode]").forEach(button => {
  button.addEventListener("click", () => setMode(button.dataset.mode));
});

/* DRAWER BUTTONS */

if ($("menuBtn")) $("menuBtn").onclick = openDrawer;
if ($("avatarBtn")) $("avatarBtn").onclick = openDrawer;
if ($("closeDrawer")) $("closeDrawer").onclick = closeDrawer;
if ($("drawerScrim")) $("drawerScrim").onclick = closeDrawer;

/* NOTIFICATIONS */

if ($("notificationBtn")) {
  $("notificationBtn").onclick = () => toast("You are all caught up.");
}

/* EXPLORE BUTTONS */

if ($("exploreMore")) {
  $("exploreMore").onclick = () =>
    toast("Explore filters will be added in the next update.");
}

if ($("allCategories")) {
  $("allCategories").onclick = () =>
    toast("Showing all available categories.");
}

/* SEARCH BUTTON */

if ($("searchBtn")) $("searchBtn").onclick = searchProducts;

if ($("searchInput")) {
  $("searchInput").addEventListener("keydown", event => {
    if (event.key === "Enter") searchProducts();
  });
}

/* CATEGORY BUTTONS */

document.querySelectorAll("[data-category]").forEach(button => {
  button.onclick = () => {
    if ($("searchInput")) {
      $("searchInput").value = button.dataset.category;
    }
    searchProducts();
  };
});

/* ORDER FILTER TABS */

document.querySelectorAll(".order-tabs button").forEach(button => {
  button.onclick = () => {
    document.querySelectorAll(".order-tabs button").forEach(item => {
      item.classList.remove("selected");
    });
    button.classList.add("selected");
    toast(`${button.textContent} filter selected`);
  };
});

/* LOGOUT BUTTONS */

if ($("logoutAction")) $("logoutAction").onclick = nuvioLogout;
if ($("drawerLogout")) $("drawerLogout").onclick = nuvioLogout;

/* INITIALIZE */

updateProfileLabels();
loadPublicData();
