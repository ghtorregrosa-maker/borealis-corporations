(() => {
  "use strict";

  const STORAGE_KEY = "borealis-kiosk-ai-demo-v1";
  const seedProducts = [
    { id:"p1", name:"Coca-Cola 500 ml", category:"Bebidas", price:1800, stock:12 },
    { id:"p2", name:"Agua mineral 500 ml", category:"Bebidas", price:1100, stock:18 },
    { id:"p3", name:"Alfajor triple", category:"Golosinas", price:1300, stock:9 },
    { id:"p4", name:"Chocolate con leche", category:"Golosinas", price:2200, stock:6 },
    { id:"p5", name:"Papas clásicas", category:"Snacks", price:1900, stock:8 },
    { id:"p6", name:"Maní salado", category:"Snacks", price:950, stock:15 },
    { id:"p7", name:"Leche chocolatada", category:"Lácteos", price:1600, stock:5 },
    { id:"p8", name:"Galletitas dulces", category:"Almacén", price:1450, stock:11 },
    { id:"p9", name:"Caramelos surtidos", category:"Golosinas", price:500, stock:30 }
  ];

  const $ = (selector) => document.querySelector(selector);
  const money = (value) => new Intl.NumberFormat("es-AR", { style:"currency", currency:"ARS", maximumFractionDigits:0 }).format(value);
  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
  const uid = () => (globalThis.crypto && crypto.randomUUID) ? crypto.randomUUID() : "id-" + Date.now() + "-" + Math.random().toString(16).slice(2);
  const icons = { Bebidas:"🥤", Almacén:"🍪", Golosinas:"🍫", Snacks:"🥨", Lácteos:"🥛", Otros:"🛍️" };
  const statuses = ["Pendiente","Aceptado","Preparando","Listo","Entregado","Cancelado"];

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && Array.isArray(saved.products) && Array.isArray(saved.orders)) return saved;
    } catch (error) { console.warn("No se pudo leer la demo guardada:", error); }
    return { products: seedProducts.map((item) => ({...item})), orders: [] };
  }
  let state = loadState();
  let cart = {};
  let activeCategory = "Todos";
  let searchTerm = "";
  let toastTimer;

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (error) { showToast("No se pudo guardar en este navegador."); console.error(error); }
  }
  function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
  }
  function visibleProducts() {
    return state.products.filter((product) => product.name.toLowerCase().includes(searchTerm) &&
      (activeCategory === "Todos" || product.category === activeCategory));
  }
  function renderFilters() {
    const categories = ["Todos", ...new Set(state.products.map((item) => item.category))];
    $("#filters").innerHTML = categories.map((category) =>
      '<button type="button" class="filter-chip ' + (category === activeCategory ? "active" : "") + '" data-category="' + escapeHTML(category) + '">' + escapeHTML(category) + '</button>'
    ).join("");
  }
  function renderProducts() {
    const products = visibleProducts();
    $("#product-grid").innerHTML = products.map((product) => {
      const unavailable = product.stock < 1;
      return '<article class="product-card"><div class="product-icon">' + (icons[product.category] || icons.Otros) + '</div>' +
        '<h3>' + escapeHTML(product.name) + '</h3><span class="product-category">' + escapeHTML(product.category.toUpperCase()) + '</span>' +
        '<div class="product-bottom"><div><div class="product-price">' + money(product.price) + '</div><span class="product-stock">' + (unavailable ? "Agotado" : product.stock + " disponibles") + '</span></div>' +
        '<button class="add-button" type="button" data-add="' + escapeHTML(product.id) + '" aria-label="Agregar ' + escapeHTML(product.name) + '" ' + (unavailable ? "disabled" : "") + '>+</button></div></article>';
    }).join("");
    $("#empty-products").hidden = products.length > 0;
  }
  function cartEntries() {
    return Object.entries(cart).map(([id, quantity]) => {
      const product = state.products.find((item) => item.id === id);
      return product ? { product, quantity } : null;
    }).filter(Boolean);
  }
  function cartTotal() { return cartEntries().reduce((sum, item) => sum + item.product.price * item.quantity, 0); }
  function renderCart() {
    const entries = cartEntries();
    const count = entries.reduce((sum, item) => sum + item.quantity, 0);
    $("#cart-count").textContent = String(count);
    $("#cart-total").textContent = money(cartTotal());
    $("#checkout-total").textContent = money(cartTotal());
    $("#checkout-open").disabled = count === 0;
    $("#cart-items").innerHTML = entries.length ? entries.map(({product, quantity}) =>
      '<div class="cart-row"><div><h4>' + escapeHTML(product.name) + '</h4><small>' + money(product.price) + ' c/u</small></div>' +
      '<div class="quantity"><button type="button" data-qty="' + escapeHTML(product.id) + '" data-delta="-1" aria-label="Quitar uno">−</button><span>' + quantity + '</span>' +
      '<button type="button" data-qty="' + escapeHTML(product.id) + '" data-delta="1" aria-label="Agregar uno" ' + (quantity >= product.stock ? "disabled" : "") + '>+</button></div></div>'
    ).join("") : '<div class="cart-empty"><span>＋</span><strong>Tu pedido está vacío</strong><small>Agregá productos para comenzar.</small></div>';
  }
  function renderStats() {
    const totalUnits = state.products.reduce((sum, item) => sum + item.stock, 0);
    const pending = state.orders.filter((order) => !["Entregado","Cancelado"].includes(order.status)).length;
    const sales = state.orders.filter((order) => order.status !== "Cancelado").reduce((sum, order) => sum + order.total, 0);
    $("#stats-grid").innerHTML =
      '<article class="stat-card"><span>PRODUCTOS ACTIVOS</span><strong>' + state.products.length + '</strong></article>' +
      '<article class="stat-card"><span>UNIDADES EN STOCK</span><strong>' + totalUnits + '</strong></article>' +
      '<article class="stat-card"><span>PEDIDOS EN CURSO</span><strong>' + pending + '</strong></article>' +
      '<article class="stat-card"><span>VENTAS REGISTRADAS</span><strong>' + money(sales) + '</strong></article>';
  }
  function renderInventory() {
    $("#inventory-body").innerHTML = state.products.map((product) =>
      '<tr><td><strong>' + escapeHTML(product.name) + '</strong></td><td>' + escapeHTML(product.category) + '</td><td>' + money(product.price) + '</td>' +
      '<td class="' + (product.stock <= 3 ? "stock-low" : "") + '">' + product.stock + '</td><td><button type="button" class="table-action" data-edit="' + escapeHTML(product.id) + '">Editar</button></td></tr>'
    ).join("");
  }
  function renderOrders() {
    $("#orders-caption").textContent = state.orders.length + (state.orders.length === 1 ? " pedido" : " pedidos");
    $("#orders-list").innerHTML = state.orders.length ? [...state.orders].reverse().map((order) => {
      const items = order.items.map((item) => item.quantity + "× " + escapeHTML(item.name)).join(" · ");
      return '<article class="order-card"><div class="order-top"><strong>Pedido #' + escapeHTML(order.id.slice(0,8).toUpperCase()) + ' — ' + escapeHTML(order.customer) + '</strong><small>' + new Date(order.createdAt).toLocaleString("es-AR") + '</small></div>' +
        '<p>' + items + '<br><strong>' + money(order.total) + '</strong> · ' + escapeHTML(order.fulfillment) + (order.address ? ' · ' + escapeHTML(order.address) : '') + '<br>Contacto: ' + escapeHTML(order.phone) + '</p>' +
        '<div class="order-controls"><select data-status="' + escapeHTML(order.id) + '" aria-label="Estado del pedido">' + statuses.map((status) => '<option ' + (order.status === status ? "selected" : "") + '>' + status + '</option>').join("") + '</select>' +
        '<span class="order-meta">' + escapeHTML(order.status.toUpperCase()) + '</span></div></article>';
    }).join("") : '<div class="order-empty">Todavía no hay pedidos. Los pedidos nuevos aparecerán acá.</div>';
  }
  function renderAll() {
    renderFilters(); renderProducts(); renderCart(); renderStats(); renderInventory(); renderOrders();
  }

  $("#filters").addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    activeCategory = button.dataset.category;
    renderFilters(); renderProducts();
  });
  $("#search").addEventListener("input", (event) => {
    searchTerm = event.target.value.trim().toLowerCase();
    renderProducts();
  });
  $("#product-grid").addEventListener("click", (event) => {
    const button = event.target.closest("[data-add]");
    if (!button) return;
    const product = state.products.find((item) => item.id === button.dataset.add);
    if (!product || product.stock <= (cart[product.id] || 0)) return showToast("No hay más unidades disponibles.");
    cart[product.id] = (cart[product.id] || 0) + 1;
    renderCart();
  });
  $("#cart-items").addEventListener("click", (event) => {
    const button = event.target.closest("[data-qty]");
    if (!button) return;
    const id = button.dataset.qty;
    const delta = Number(button.dataset.delta);
    const product = state.products.find((item) => item.id === id);
    const next = (cart[id] || 0) + delta;
    if (!product || next > product.stock) return showToast("Stock insuficiente.");
    if (next <= 0) delete cart[id]; else cart[id] = next;
    renderCart();
  });

  $("#admin-toggle").addEventListener("click", () => {
    const showAdmin = $("#admin-view").hidden;
    $("#admin-view").hidden = !showAdmin;
    $("#store-view").hidden = showAdmin;
    $("#demo-notice").hidden = showAdmin;
    $("#admin-toggle").textContent = showAdmin ? "Volver al catálogo" : "Panel del comercio";
    if (showAdmin) renderAll();
    window.scrollTo({top:0,behavior:"smooth"});
  });

  $("#checkout-open").addEventListener("click", () => {
    renderCart();
    if (cartEntries().length) $("#checkout-modal").showModal();
  });
  $("#checkout-form").elements.fulfillment.addEventListener("change", (event) => {
    const showAddress = event.target.value === "Envío a domicilio";
    $(".address-field").hidden = !showAddress;
    $(".address-field input").required = showAddress;
  });
  $("#checkout-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const entries = cartEntries();
    if (!entries.length) return showToast("El pedido está vacío.");
    for (const {product, quantity} of entries) {
      if (product.stock < quantity) return showToast("Cambió el stock de " + product.name + ". Revisá tu pedido.");
    }
    const order = {
      id: uid(), customer: String(form.get("customer")).trim(), phone: String(form.get("phone")).trim(),
      fulfillment: String(form.get("fulfillment")), address: String(form.get("address") || "").trim(),
      items: entries.map(({product, quantity}) => ({id:product.id,name:product.name,price:product.price,quantity})),
      total: cartTotal(), status:"Pendiente", createdAt:new Date().toISOString()
    };
    entries.forEach(({product, quantity}) => { product.stock -= quantity; });
    state.orders.push(order);
    cart = {};
    save(); renderAll();
    $("#checkout-modal").close(); event.currentTarget.reset(); $(".address-field").hidden = true;
    showToast("Pedido registrado. El comercio ya puede gestionarlo.");
    $("#admin-view").hidden = false; $("#store-view").hidden = true; $("#demo-notice").hidden = true;
    $("#admin-toggle").textContent = "Volver al catálogo";
  });

  $("#add-product-open").addEventListener("click", () => {
    $("#product-form").reset(); $("#product-form").elements.id.value = "";
    $("#product-modal-title").textContent = "Agregar producto";
    $("#product-modal").showModal();
  });
  $("#inventory-body").addEventListener("click", (event) => {
    const button = event.target.closest("[data-edit]");
    if (!button) return;
    const product = state.products.find((item) => item.id === button.dataset.edit);
    if (!product) return;
    const form = $("#product-form");
    form.elements.id.value = product.id; form.elements.name.value = product.name;
    form.elements.category.value = product.category; form.elements.price.value = product.price;
    form.elements.stock.value = product.stock;
    $("#product-modal-title").textContent = "Editar producto";
    $("#product-modal").showModal();
  });
  $("#product-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const id = String(form.get("id"));
    const product = { id:id || uid(), name:String(form.get("name")).trim(), category:String(form.get("category")), price:Number(form.get("price")), stock:Number(form.get("stock")) };
    if (!product.name || !Number.isFinite(product.price) || product.price <= 0 || !Number.isInteger(product.stock) || product.stock < 0) return showToast("Revisá el precio y las existencias.");
    const existing = state.products.findIndex((item) => item.id === id);
    if (existing >= 0) state.products[existing] = product; else state.products.push(product);
    save(); renderAll(); $("#product-modal").close(); showToast("Inventario actualizado.");
  });
  $("#orders-list").addEventListener("change", (event) => {
    const select = event.target.closest("[data-status]");
    if (!select) return;
    const order = state.orders.find((item) => item.id === select.dataset.status);
    if (!order) return;
    const nextStatus = select.value;
    if (nextStatus === "Cancelado" && order.status !== "Cancelado") {
      order.items.forEach((item) => {
        const product = state.products.find((entry) => entry.id === item.id);
        if (product) product.stock += item.quantity;
      });
    } else if (order.status === "Cancelado" && nextStatus !== "Cancelado") {
      for (const item of order.items) {
        const product = state.products.find((entry) => entry.id === item.id);
        if (!product || product.stock < item.quantity) {
          select.value = "Cancelado";
          return showToast("No hay stock para reactivar este pedido.");
        }
      }
      order.items.forEach((item) => {
        const product = state.products.find((entry) => entry.id === item.id);
        if (product) product.stock -= item.quantity;
      });
    }
    order.status = nextStatus; save(); renderAll(); showToast("Estado del pedido actualizado.");
  });
  $("#reset-demo").addEventListener("click", () => {
    if (!window.confirm("¿Restablecer productos y borrar los pedidos de esta demostración?")) return;
    state = { products:seedProducts.map((item) => ({...item})), orders:[] }; cart = {}; save(); renderAll();
    showToast("Demostración restablecida.");
  });
  document.addEventListener("click", (event) => {
    const close = event.target.closest("[data-close]");
    if (close) $("#" + close.dataset.close).close();
  });

  renderAll();
})();