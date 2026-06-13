const STORE_KEY = "rambant-shop-store";
const SESSION_KEY = "rambant-shop-session";
const IS_ADMIN_PAGE = location.pathname.toLowerCase().endsWith("admin.html");

const defaultStore = {
  users: [
    { id: "admin", name: "Store Admin", email: "admin@rambant.shop", password: "Admin@12345", role: "admin", status: "Active" },
    { id: "customer", name: "Alex Mensah", email: "customer@rambant.shop", password: "Customer@123", role: "customer", status: "Active" }
  ],
  products: [
    { id: "p1", title: "Noise-Canceling Headphones", brand: "Auralux", category: "Electronics", price: 480, oldPrice: 620, rating: 4.8, stock: 18, badge: "Best seller", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80" },
    { id: "p2", title: "Everyday Canvas Sneakers", brand: "Northline", category: "Fashion", price: 210, oldPrice: 260, rating: 4.5, stock: 35, badge: "Sale", image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80" },
    { id: "p3", title: "Smart Fitness Watch", brand: "PulsePro", category: "Electronics", price: 350, oldPrice: 420, rating: 4.7, stock: 22, badge: "New", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80" },
    { id: "p4", title: "Minimal Study Desk Lamp", brand: "Glow", category: "Home", price: 145, oldPrice: 180, rating: 4.4, stock: 12, badge: "Popular", image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80" },
    { id: "p5", title: "Leather Crossbody Bag", brand: "Mara", category: "Fashion", price: 300, oldPrice: 390, rating: 4.6, stock: 15, badge: "Trending", image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80" },
    { id: "p6", title: "Kitchen Starter Set", brand: "Cookly", category: "Home", price: 520, oldPrice: 650, rating: 4.3, stock: 9, badge: "Bundle", image: "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80" }
  ],
  orders: [
    { id: "RB-1001", customer: "Alex Mensah", total: 480, status: "Packed", date: "2026-06-01", items: ["Noise-Canceling Headphones"] }
  ]
};

let store = loadStore();
let session = loadSession();
let activeView = IS_ADMIN_PAGE ? "admin" : "shop";
let query = "";
let category = "All";
let cart = JSON.parse(localStorage.getItem("rambant-cart") || "[]");
let wishlist = JSON.parse(localStorage.getItem("rambant-wishlist") || "[]");
let deferredInstallPrompt = null;

const app = document.querySelector("#app");

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  render();
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}

render();

function loadStore() {
  const saved = localStorage.getItem(STORE_KEY);
  if (saved) return JSON.parse(saved);
  localStorage.setItem(STORE_KEY, JSON.stringify(defaultStore));
  return structuredClone(defaultStore);
}

function saveStore() {
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

function loadSession() {
  const saved = localStorage.getItem(SESSION_KEY);
  return saved ? JSON.parse(saved) : null;
}

function currentUser() {
  return store.users.find((user) => user.id === session?.userId) || null;
}

function money(value) {
  return `GHc ${Number(value).toLocaleString()}`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[char]));
}

function saveCart() {
  localStorage.setItem("rambant-cart", JSON.stringify(cart));
}

function saveWishlist() {
  localStorage.setItem("rambant-wishlist", JSON.stringify(wishlist));
}

function render() {
  const user = currentUser();
  if (!user) {
    app.innerHTML = authTemplate();
    bindAuth();
    return;
  }
  if (IS_ADMIN_PAGE && user.role !== "admin") {
    app.innerHTML = accessDeniedTemplate(user);
    bindAccessDenied();
    return;
  }
  if (!IS_ADMIN_PAGE && user.role === "admin") {
    app.innerHTML = adminRedirectTemplate(user);
    bindAccessDenied();
    return;
  }
  app.innerHTML = appTemplate(user);
  bindApp(user);
}

function authTemplate(message = "") {
  const mode = IS_ADMIN_PAGE ? "Admin" : "Customer";
  return `
    <section class="auth-screen">
      <div class="auth-phone">
        <div class="status-bar"><span>1:31</span><span><i class="fas fa-wifi"></i> <i class="fas fa-battery-three-quarters"></i></span></div>
        <div class="auth-panel">
          <div class="auth-title login-title">
            <h1>${IS_ADMIN_PAGE ? "Admin Login" : "Welcome Back"}</h1>
            <p>${IS_ADMIN_PAGE ? "Enter admin credential to continue" : "Enter your credential to login"}</p>
          </div>
          ${message}
          <form class="auth-form" id="login-form">
            <label class="pill-field" for="email"><i class="fas fa-user"></i><input id="email" autocomplete="username" placeholder="Username" required></label>
            <label class="pill-field" for="password"><i class="fas fa-key"></i><input id="password" type="password" autocomplete="current-password" placeholder="Password" required></label>
            <button class="auth-primary" type="submit">${mode} Login</button>
            <button class="auth-link forgot-link" type="button" id="forgot-button">Forgot password?</button>
          </form>
          <form class="auth-form hidden" id="register-form">
            <div class="auth-title">
              <h1>Sign up</h1>
              <p>Create your account</p>
            </div>
            <label class="pill-field" for="register-name"><i class="fas fa-user"></i><input id="register-name" autocomplete="name" placeholder="Username" required></label>
            <label class="pill-field" for="register-email"><i class="fas fa-envelope"></i><input id="register-email" type="email" autocomplete="email" placeholder="Email" required></label>
            <label class="pill-field" for="register-password"><i class="fas fa-key"></i><input id="register-password" type="password" minlength="8" autocomplete="new-password" placeholder="Password" required></label>
            <label class="pill-field" for="register-confirm"><i class="fas fa-key"></i><input id="register-confirm" type="password" minlength="8" autocomplete="new-password" placeholder="Confirm Password" required></label>
            <button class="auth-primary" type="submit">Sign up</button>
            <span class="or-text">Or</span>
            <button class="google-button" type="button"><i class="fab fa-google"></i> Sign In with Google</button>
          </form>
          <div class="auth-bottom">
            <span id="auth-bottom-copy">${IS_ADMIN_PAGE ? "Return to shopping?" : "Dont have an account?"}</span>
            <button class="auth-link" type="button" id="show-register">${IS_ADMIN_PAGE ? "Shop Login" : "Sign Up"}</button>
            <button class="auth-link hidden" type="button" id="show-login">Login</button>
          </div>
          <div class="demo-strip">
            <strong>${mode} demo</strong>
            <code>${IS_ADMIN_PAGE ? "admin@rambant.shop / Admin@12345" : "customer@rambant.shop / Customer@123"}</code>
          </div>
        </div>
      </div>
    </section>
  `;
}

function accessDeniedTemplate(user) {
  return `
    <section class="auth-screen">
      <div class="auth-phone compact">
        <div class="auth-panel center-copy">
          <h1>Admin access only</h1>
          <p>${escapeHtml(user.name)} is signed in as a customer. Admin tools are separated from customer shopping privileges.</p>
          <a class="auth-primary link-button" href="index.html">Go to shop</a>
          <button class="auth-link" id="logout-button">Logout</button>
        </div>
      </div>
    </section>
  `;
}

function adminRedirectTemplate(user) {
  return `
    <section class="auth-screen">
      <div class="auth-phone compact">
        <div class="auth-panel center-copy">
          <h1>Admin portal</h1>
          <p>${escapeHtml(user.name)} is signed in as an admin. Store management is kept on a separate page from the customer app.</p>
          <a class="auth-primary link-button" href="admin.html">Open admin page</a>
          <button class="auth-link" id="logout-button">Logout</button>
        </div>
      </div>
    </section>
  `;
}

function appTemplate(user) {
  const nav = IS_ADMIN_PAGE
    ? [["admin", "fa-gauge-high", "Dashboard"], ["admin-products", "fa-boxes-stacked", "Products"], ["admin-orders", "fa-truck-fast", "Orders"], ["admin-users", "fa-users-gear", "Users"]]
    : [["shop", "fa-store", "Shop"], ["cart", "fa-cart-shopping", `Cart (${cartCount()})`], ["wishlist", "fa-heart", `Wishlist (${wishlist.length})`], ["orders", "fa-box", "Orders"], ["account", "fa-user", "Account"]];

  return `
    <section class="app-frame">
      <aside class="sidebar">
        <div class="brand"><div class="brand-mark">RS</div><div><strong>${IS_ADMIN_PAGE ? "Rambant Admin" : "Rambant Shop"}</strong><br><small>${escapeHtml(user.role)} workspace</small></div></div>
        <nav class="nav-list">
          ${nav.map(([view, icon, label]) => `<button class="nav-button ${activeView === view ? "active" : ""}" data-view="${view}"><i class="fas ${icon}"></i> ${escapeHtml(label)}</button>`).join("")}
        </nav>
        <div class="sidebar-footer">
          ${deferredInstallPrompt ? `<button class="button" id="install-button"><i class="fas fa-download"></i> Install app</button>` : ""}
          ${IS_ADMIN_PAGE ? `<a class="button ghost nav-link-button" href="index.html"><i class="fas fa-store"></i> Customer shop</a>` : `<a class="button ghost nav-link-button" href="admin.html"><i class="fas fa-lock"></i> Admin portal</a>`}
          <div class="user-card"><strong>${escapeHtml(user.name)}</strong><br><small>${escapeHtml(user.email)}</small></div>
          <button class="button secondary" id="logout-button"><i class="fas fa-arrow-right-from-bracket"></i> Logout</button>
        </div>
      </aside>
      <section class="content">${viewTemplate(user)}</section>
    </section>
  `;
}

function viewTemplate(user) {
  if (IS_ADMIN_PAGE) {
    if (activeView === "admin-products") return adminProductsTemplate();
    if (activeView === "admin-orders") return adminOrdersTemplate();
    if (activeView === "admin-users") return adminUsersTemplate();
    return adminTemplate();
  }
  if (activeView === "cart") return cartTemplate(user);
  if (activeView === "wishlist") return wishlistTemplate();
  if (activeView === "orders") return ordersTemplate();
  if (activeView === "account") return accountTemplate(user);
  return shopTemplate();
}

function shopTemplate() {
  const categories = ["All", ...new Set(store.products.map((product) => product.category))];
  const products = filteredProducts();

  return `
    <header class="shop-hero">
      <div>
        <span class="badge">Free delivery on orders over GHc 500</span>
        <h1>Everything you need, delivered with less fuss.</h1>
        <p>Browse deals, compare ratings, save favorites, and check out from one fast PWA storefront.</p>
      </div>
      <div class="hero-card">
        <strong>Today only</strong>
        <span>Up to 25% off electronics and home essentials.</span>
      </div>
    </header>
    <section class="toolbar shop-toolbar">
      <input class="search" id="search-input" value="${escapeHtml(query)}" placeholder="Search products, brands, categories">
      <select id="category-filter">
        ${categories.map((item) => `<option ${item === category ? "selected" : ""}>${escapeHtml(item)}</option>`).join("")}
      </select>
    </section>
    <section class="category-strip">
      ${categories.map((item) => `<button class="chip ${item === category ? "active" : ""}" data-category="${escapeHtml(item)}">${escapeHtml(item)}</button>`).join("")}
    </section>
    <section class="grid products">
      ${products.map(productCard).join("") || `<article class="panel">No products match your search.</article>`}
    </section>
  `;
}

function productCard(product) {
  const loved = wishlist.includes(product.id);
  return `
    <article class="product">
      <div class="product-media">
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.title)}">
        <button class="heart ${loved ? "active" : ""}" data-wishlist="${product.id}" aria-label="Toggle wishlist"><i class="fas fa-heart"></i></button>
      </div>
      <div class="product-body">
        <div class="product-meta"><span class="badge">${escapeHtml(product.badge)}</span><span><i class="fas fa-star"></i> ${product.rating}</span></div>
        <h3>${escapeHtml(product.title)}</h3>
        <span class="muted">${escapeHtml(product.brand)} · ${escapeHtml(product.category)}</span>
        <div class="price-row"><strong class="price">${money(product.price)}</strong><s>${money(product.oldPrice)}</s></div>
        <span class="muted">${product.stock} in stock</span>
        <button class="button" data-add-cart="${product.id}"><i class="fas fa-cart-plus"></i> Add to cart</button>
      </div>
    </article>
  `;
}

function cartTemplate(user) {
  const lines = cart.map((line) => ({ ...line, product: store.products.find((product) => product.id === line.id) })).filter((line) => line.product);
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.qty, 0);
  const delivery = subtotal > 0 && subtotal < 500 ? 25 : 0;
  const total = subtotal + delivery;

  return `
    <header class="topbar"><div><h1>Your cart</h1><p>Review quantities, delivery, and checkout.</p></div></header>
    <section class="checkout-grid">
      <article class="panel">
        ${lines.length ? lines.map((line) => `
          <div class="cart-line">
            <img src="${escapeHtml(line.product.image)}" alt="${escapeHtml(line.product.title)}">
            <div><strong>${escapeHtml(line.product.title)}</strong><br><span class="muted">${money(line.product.price)} each</span></div>
            <div class="qty"><button data-qty-down="${line.id}">-</button><span>${line.qty}</span><button data-qty-up="${line.id}">+</button></div>
            <button class="button danger" data-remove-cart="${line.id}"><i class="fas fa-trash"></i></button>
          </div>
        `).join("") : `<p class="muted">Your cart is empty. Add products from the shop.</p>`}
      </article>
      <aside class="panel summary">
        <h2>Order summary</h2>
        <p><span>Subtotal</span><strong>${money(subtotal)}</strong></p>
        <p><span>Delivery</span><strong>${delivery ? money(delivery) : "Free"}</strong></p>
        <p><span>Total</span><strong>${money(total)}</strong></p>
        <button class="button" id="checkout-button" ${!lines.length ? "disabled" : ""}><i class="fas fa-credit-card"></i> Checkout</button>
        <small class="muted">Demo checkout creates an order for ${escapeHtml(user.name)}.</small>
      </aside>
    </section>
  `;
}

function wishlistTemplate() {
  const products = store.products.filter((product) => wishlist.includes(product.id));
  return `
    <header class="topbar"><div><h1>Wishlist</h1><p>Saved products for later.</p></div></header>
    <section class="grid products">${products.map(productCard).join("") || `<article class="panel">Your wishlist is empty.</article>`}</section>
  `;
}

function ordersTemplate() {
  return `
    <header class="topbar"><div><h1>Orders</h1><p>Track recent purchases and fulfillment status.</p></div></header>
    <article class="panel"><div class="table-wrap">
      <table>
        <thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
        <tbody>${store.orders.map((order) => `<tr><td>${escapeHtml(order.id)}</td><td>${escapeHtml(order.date)}</td><td>${escapeHtml(order.items.join(", "))}</td><td>${money(order.total)}</td><td><span class="badge">${escapeHtml(order.status)}</span></td></tr>`).join("")}</tbody>
      </table>
    </div></article>
  `;
}

function adminTemplate() {
  return `
    <header class="topbar"><div><h1>Admin dashboard</h1><p>Protected store controls for inventory, orders, and customer access.</p></div></header>
    <section class="grid metrics">
      <article class="metric"><span>Products</span><strong>${store.products.length}</strong></article>
      <article class="metric"><span>Orders</span><strong>${store.orders.length}</strong></article>
      <article class="metric"><span>Revenue</span><strong>${money(store.orders.reduce((sum, order) => sum + order.total, 0))}</strong></article>
      <article class="metric"><span>Customers</span><strong>${store.users.filter((user) => user.role === "customer").length}</strong></article>
    </section>
    <section class="grid products" style="margin-top:16px">
      <article class="panel"><h2>Inventory</h2><p class="muted">Add products, update stock, and remove listings from the Products page.</p><button class="button" data-view="admin-products">Manage products</button></article>
      <article class="panel"><h2>Fulfillment</h2><p class="muted">Review customer orders and move them through processing, packed, shipped, and delivered.</p><button class="button" data-view="admin-orders">Manage orders</button></article>
      <article class="panel"><h2>Privileges</h2><p class="muted">Customer accounts are separated from admin accounts and can be activated or suspended.</p><button class="button" data-view="admin-users">Manage users</button></article>
    </section>
  `;
}

function adminProductsTemplate() {
  return `
    <header class="topbar"><div><h1>Product management</h1><p>Add products and adjust inventory.</p></div></header>
    <section class="grid admin-grid">
      <form class="panel auth-form" id="product-form">
        <h2>Add product</h2>
        <div class="field"><label>Title</label><input id="product-title" required></div>
        <div class="field"><label>Brand</label><input id="product-brand" required></div>
        <div class="field"><label>Category</label><select id="product-category"><option>Electronics</option><option>Fashion</option><option>Home</option><option>Beauty</option><option>Sports</option></select></div>
        <div class="field"><label>Price</label><input id="product-price" type="number" min="1" required></div>
        <div class="field"><label>Image URL</label><input id="product-image" type="url"></div>
        <button class="button" type="submit"><i class="fas fa-plus"></i> Add product</button>
      </form>
      <article class="panel"><div class="table-wrap">
        <table>
          <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr></thead>
          <tbody>${store.products.map((product) => `<tr><td>${escapeHtml(product.title)}<br><span class="muted">${escapeHtml(product.brand)}</span></td><td>${escapeHtml(product.category)}</td><td>${money(product.price)}</td><td>${product.stock}</td><td><button class="button secondary" data-stock="${product.id}">+ Stock</button> <button class="button danger" data-delete="${product.id}">Delete</button></td></tr>`).join("")}</tbody>
        </table>
      </div></article>
    </section>
  `;
}

function adminOrdersTemplate() {
  return `
    <header class="topbar"><div><h1>Order management</h1><p>Admin-only fulfillment controls.</p></div></header>
    <article class="panel"><div class="table-wrap">
      <table>
        <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th></th></tr></thead>
        <tbody>${store.orders.map((order) => `<tr><td>${escapeHtml(order.id)}</td><td>${escapeHtml(order.customer)}</td><td>${escapeHtml(order.date)}</td><td>${escapeHtml(order.items.join(", "))}</td><td>${money(order.total)}</td><td><span class="badge">${escapeHtml(order.status)}</span></td><td><button class="button secondary" data-order-status="${order.id}">Update</button></td></tr>`).join("")}</tbody>
      </table>
    </div></article>
  `;
}

function adminUsersTemplate() {
  return `
    <header class="topbar"><div><h1>User privileges</h1><p>Keep customer and admin permissions separate.</p></div></header>
    <article class="panel"><div class="table-wrap">
      <table>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr></thead>
        <tbody>${store.users.map((user) => `<tr><td>${escapeHtml(user.name)}</td><td>${escapeHtml(user.email)}</td><td>${escapeHtml(user.role)}</td><td>${escapeHtml(user.status)}</td><td>${user.id === "admin" ? "<span class=\"muted\">Owner</span>" : `<button class="button secondary" data-user-status="${user.id}">Toggle status</button>`}</td></tr>`).join("")}</tbody>
      </table>
    </div></article>
  `;
}

function accountTemplate(user) {
  return `
    <header class="topbar"><div><h1>Account</h1><p>Manage your shopping profile.</p></div></header>
    <section class="panel">
      <p><strong>Name:</strong> ${escapeHtml(user.name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(user.email)}</p>
      <p><strong>Role:</strong> ${escapeHtml(user.role)}</p>
      <div class="notice">Frontend demo only. A production shop needs backend authentication, password hashing, payment provider integration, and server-side order validation.</div>
    </section>
  `;
}

function filteredProducts() {
  return store.products.filter((product) => {
    const matchesCategory = category === "All" || product.category === category;
    const haystack = `${product.title} ${product.brand} ${product.category}`.toLowerCase();
    return matchesCategory && haystack.includes(query.toLowerCase());
  });
}

function cartCount() {
  return cart.reduce((sum, line) => sum + line.qty, 0);
}

function bindAuth() {
  const loginForm = document.querySelector("#login-form");
  const registerForm = document.querySelector("#register-form");

  document.querySelector("#show-register").addEventListener("click", () => {
    if (IS_ADMIN_PAGE) {
      location.href = "index.html";
      return;
    }
    loginForm.classList.add("hidden");
    registerForm.classList.remove("hidden");
    document.querySelector(".login-title").classList.add("hidden");
    document.querySelector("#show-register").classList.add("hidden");
    document.querySelector("#show-login").classList.remove("hidden");
    document.querySelector("#auth-bottom-copy").textContent = "Already have an account?";
  });
  document.querySelector("#show-login").addEventListener("click", () => {
    registerForm.classList.add("hidden");
    loginForm.classList.remove("hidden");
    document.querySelector(".login-title").classList.remove("hidden");
    document.querySelector("#show-login").classList.add("hidden");
    document.querySelector("#show-register").classList.remove("hidden");
    document.querySelector("#auth-bottom-copy").textContent = "Dont have an account?";
  });
  document.querySelector("#forgot-button").addEventListener("click", () => renderAuthNotice("Use the demo credentials shown below for now."));

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const login = document.querySelector("#email").value.trim().toLowerCase();
    const password = document.querySelector("#password").value;
    const user = store.users.find((item) => (item.email.toLowerCase() === login || item.name.toLowerCase() === login) && item.password === password);
    if (!user) return renderAuthNotice("Email or password is incorrect.", true);
    if (user.status !== "Active") return renderAuthNotice("This account is inactive.", true);
    if (IS_ADMIN_PAGE && user.role !== "admin") return renderAuthNotice("Customer accounts cannot access the admin page.", true);
    if (!IS_ADMIN_PAGE && user.role === "admin") return renderAuthNotice("Use the separate admin page for admin access.", true);
    session = { userId: user.id, at: Date.now() };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    activeView = IS_ADMIN_PAGE ? "admin" : "shop";
    render();
  });

  registerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (IS_ADMIN_PAGE) return renderAuthNotice("Admin accounts must be created by the store owner.", true);
    const email = document.querySelector("#register-email").value.trim().toLowerCase();
    if (store.users.some((user) => user.email.toLowerCase() === email)) return renderAuthNotice("That email already exists.", true);
    if (document.querySelector("#register-password").value !== document.querySelector("#register-confirm").value) return renderAuthNotice("Passwords do not match.", true);
    const user = { id: crypto.randomUUID(), name: document.querySelector("#register-name").value.trim(), email, password: document.querySelector("#register-password").value, role: "customer", status: "Active" };
    store.users.push(user);
    saveStore();
    session = { userId: user.id, at: Date.now() };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    render();
  });
}

function bindAccessDenied() {
  document.querySelector("#logout-button")?.addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY);
    session = null;
    activeView = IS_ADMIN_PAGE ? "admin" : "shop";
    render();
  });
}

function bindApp(user) {
  document.querySelectorAll("[data-view]").forEach((button) => button.addEventListener("click", () => {
    activeView = button.dataset.view;
    render();
  }));

  document.querySelector("#logout-button").addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY);
    session = null;
    activeView = IS_ADMIN_PAGE ? "admin" : "shop";
    render();
  });

  document.querySelector("#install-button")?.addEventListener("click", async () => {
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    render();
  });

  document.querySelector("#search-input")?.addEventListener("input", (event) => {
    query = event.target.value;
    render();
  });
  document.querySelector("#category-filter")?.addEventListener("change", (event) => {
    category = event.target.value;
    render();
  });
  document.querySelectorAll("[data-category]").forEach((button) => button.addEventListener("click", () => {
    category = button.dataset.category;
    render();
  }));

  document.querySelectorAll("[data-add-cart]").forEach((button) => button.addEventListener("click", () => {
    const product = store.products.find((item) => item.id === button.dataset.addCart);
    const line = cart.find((item) => item.id === product.id);
    if (line) line.qty += 1;
    else cart.push({ id: product.id, qty: 1 });
    saveCart();
    render();
  }));

  document.querySelectorAll("[data-wishlist]").forEach((button) => button.addEventListener("click", () => {
    const id = button.dataset.wishlist;
    wishlist = wishlist.includes(id) ? wishlist.filter((item) => item !== id) : [...wishlist, id];
    saveWishlist();
    render();
  }));

  document.querySelectorAll("[data-qty-up]").forEach((button) => button.addEventListener("click", () => {
    cart.find((line) => line.id === button.dataset.qtyUp).qty += 1;
    saveCart();
    render();
  }));
  document.querySelectorAll("[data-qty-down]").forEach((button) => button.addEventListener("click", () => {
    const line = cart.find((item) => item.id === button.dataset.qtyDown);
    line.qty -= 1;
    cart = cart.filter((item) => item.qty > 0);
    saveCart();
    render();
  }));
  document.querySelectorAll("[data-remove-cart]").forEach((button) => button.addEventListener("click", () => {
    cart = cart.filter((item) => item.id !== button.dataset.removeCart);
    saveCart();
    render();
  }));

  document.querySelector("#checkout-button")?.addEventListener("click", () => {
    const lines = cart.map((line) => ({ ...line, product: store.products.find((product) => product.id === line.id) })).filter((line) => line.product);
    if (!lines.length) return;
    const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.qty, 0);
    const delivery = subtotal > 0 && subtotal < 500 ? 25 : 0;
    store.orders.unshift({ id: `RB-${Math.floor(Math.random() * 9000 + 1000)}`, customer: user.name, total: subtotal + delivery, status: "Processing", date: new Date().toISOString().slice(0, 10), items: lines.map((line) => `${line.product.title} x${line.qty}`) });
    cart = [];
    saveCart();
    saveStore();
    activeView = "orders";
    render();
  });

  if (user.role !== "admin") return;

  document.querySelector("#product-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const price = Number(document.querySelector("#product-price").value);
    store.products.unshift({
      id: crypto.randomUUID(),
      title: document.querySelector("#product-title").value.trim(),
      brand: document.querySelector("#product-brand").value.trim(),
      category: document.querySelector("#product-category").value,
      price,
      oldPrice: Math.round(price * 1.18),
      rating: 4.2,
      stock: 10,
      badge: "New",
      image: document.querySelector("#product-image").value.trim() || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80"
    });
    saveStore();
    render();
  });
  document.querySelectorAll("[data-stock]").forEach((button) => button.addEventListener("click", () => {
    store.products.find((product) => product.id === button.dataset.stock).stock += 5;
    saveStore();
    render();
  }));
  document.querySelectorAll("[data-delete]").forEach((button) => button.addEventListener("click", () => {
    store.products = store.products.filter((product) => product.id !== button.dataset.delete);
    saveStore();
    render();
  }));

  document.querySelectorAll("[data-order-status]").forEach((button) => button.addEventListener("click", () => {
    const order = store.orders.find((item) => item.id === button.dataset.orderStatus);
    const statuses = ["Processing", "Packed", "Shipped", "Delivered"];
    order.status = statuses[(statuses.indexOf(order.status) + 1) % statuses.length];
    saveStore();
    render();
  }));

  document.querySelectorAll("[data-user-status]").forEach((button) => button.addEventListener("click", () => {
    const target = store.users.find((item) => item.id === button.dataset.userStatus);
    target.status = target.status === "Active" ? "Inactive" : "Active";
    saveStore();
    render();
  }));
}

function renderAuthNotice(text, isError = false) {
  app.innerHTML = authTemplate(`<div class="notice ${isError ? "error" : ""}">${escapeHtml(text)}</div>`);
  bindAuth();
}
