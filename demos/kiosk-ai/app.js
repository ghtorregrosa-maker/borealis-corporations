(() => {
  "use strict";

  const STORAGE_KEY = "borealis-kiosk-ai-demo-v1";
  const seedProducts = [
    { id:"p1", name:"Coca-Cola 500 ml", category:"Bebidas", kind:"kiosk", price:1800, stock:12 },
    { id:"p2", name:"Agua mineral 500 ml", category:"Bebidas", kind:"kiosk", price:1100, stock:18 },
    { id:"p3", name:"Alfajor triple", category:"Golosinas", kind:"kiosk", price:1300, stock:9 },
    { id:"p4", name:"Chocolate con leche", category:"Golosinas", kind:"kiosk", price:2200, stock:6 },
    { id:"p5", name:"Papas clásicas", category:"Snacks", kind:"kiosk", price:1900, stock:8 },
    { id:"p6", name:"Maní salado", category:"Snacks", kind:"kiosk", price:950, stock:15 },
    { id:"p7", name:"Leche chocolatada", category:"Lácteos", kind:"kiosk", price:1600, stock:5 },
    { id:"p8", name:"Galletitas dulces", category:"Almacén", kind:"kiosk", price:1450, stock:11 },
    { id:"p9", name:"Caramelos surtidos", category:"Golosinas", kind:"kiosk", price:500, stock:30 }
  ];

  const sauceDefaults = ["Mayonesa","Ketchup","Mostaza","Salsa golf","Barbacoa","Chimichurri","Salsa picante","Cheddar","Alioli","Salsa criolla"];
  const extraDefaults = [
    { name:"Queso extra", price:700 },
    { name:"Huevo", price:600 },
    { name:"Panceta", price:900 },
    { name:"Medallón extra", price:1400 },
    { name:"Jamón", price:650 },
    { name:"Papas fritas", price:1200 }
  ];
  const foodSeeds = [
    { id:"f1", name:"Hamburguesa clásica", category:"Hamburguesas", kind:"food", description:"Medallón de carne, lechuga, tomate y queso.", price:5200, stock:12, image:"", ingredients:["Pan de hamburguesa","Medallón de carne","Lechuga","Tomate","Queso"], sauces:sauceDefaults.slice(), extras:extraDefaults.map((x) => ({...x})) },
    { id:"f2", name:"Hamburguesa completa", category:"Hamburguesas", kind:"food", description:"Doble medallón, jamón, queso, lechuga y tomate.", price:6900, stock:8, image:"", ingredients:["Pan de hamburguesa","Doble medallón","Jamón","Queso","Lechuga","Tomate"], sauces:sauceDefaults.slice(), extras:extraDefaults.map((x) => ({...x})) },
    { id:"f3", name:"Pancho clásico", category:"Panchos", kind:"food", description:"Pan, salchicha y los aderezos que prefieras.", price:2300, stock:15, image:"", ingredients:["Pan de pancho","Salchicha","Papas pay"], sauces:sauceDefaults.slice(), extras:extraDefaults.map((x) => ({...x})) },
    { id:"f4", name:"Pancho XL", category:"Panchos", kind:"food", description:"Pan XL y salchicha grande.", price:3200, stock:10, image:"", ingredients:["Pan XL","Salchicha grande"], sauces:sauceDefaults.slice(), extras:extraDefaults.map((x) => ({...x})) },
    { id:"f5", name:"Milanesa con fritas", category:"Minutas", kind:"food", description:"Milanesa con porción de papas fritas.", price:7800, stock:7, image:"", ingredients:["Milanesa","Papas fritas","Limón"], sauces:["Mayonesa","Ketchup","Mostaza","Barbacoa","Alioli","Salsa criolla"], extras:[{name:"Huevo frito",price:700},{name:"Queso",price:700},{name:"Porción extra de papas",price:1600}] },
    { id:"f6", name:"Papas fritas", category:"Papas fritas", kind:"food", description:"Porción de papas fritas crocantes.", price:3500, stock:10, image:"", ingredients:["Sal"], sauces:sauceDefaults.slice(), extras:[{name:"Cheddar",price:900},{name:"Panceta",price:1100},{name:"Verdeo",price:500}] }
  ];

  const $ = (selector) => document.querySelector(selector);
  const money = (value) => new Intl.NumberFormat("es-AR", { style:"currency", currency:"ARS", maximumFractionDigits:0 }).format(value);
  const escapeHTML = (value) => String(value == null ? "" : value).replace(/[&<>"']/g, (char) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
  const uid = () => (globalThis.crypto && crypto.randomUUID) ? crypto.randomUUID() : "id-" + Date.now() + "-" + Math.random().toString(16).slice(2);
  const icons = { Bebidas:"🥤", Almacén:"🍪", Golosinas:"🍫", Snacks:"🥨", Lácteos:"🥛", Otros:"🛍️" };
  const foodIcons = { Hamburguesas:"🍔", Panchos:"🌭", Lomitos:"🥪", Minutas:"🍽️", "Papas fritas":"🍟", Sandwiches:"🥪", Otros:"🍴" };
  const statuses = ["Pendiente","Aceptado","Preparando","Listo","Entregado","Cancelado"];

  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && Array.isArray(saved.products) && Array.isArray(saved.orders)) {
        saved.products = saved.products.map((item) => ({...item, kind:item.kind || "kiosk"}));
        const savedFoodIds = new Set(saved.products.filter((item) => item.kind === "food").map((item) => item.id));
        foodSeeds.forEach((item) => { if (!savedFoodIds.has(item.id)) saved.products.push(clone(item)); });
        return saved;
      }
    } catch (error) { console.warn("No se pudo leer la demo guardada:", error); }
    return { products:clone(seedProducts).concat(clone(foodSeeds)), orders:[] };
  }
  let state = loadState();
  let cart = [];
  let activeCategory = "Todos";
  let searchTerm = "";
  let foodSearchTerm = "";
  let activeFoodId = null;
  let foodDraft = null;
  let toastTimer = null;
  let editingProduct = null;

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (error) { showToast("No se pudo guardar. La imagen puede ser demasiado grande."); console.error(error); }
  }
  function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }
  function kioskProducts() { return state.products.filter((item) => item.kind !== "food"); }
  function foodProducts() { return state.products.filter((item) => item.kind === "food"); }
  function visibleProducts() {
    return kioskProducts().filter((product) => product.name.toLowerCase().includes(searchTerm) &&
      (activeCategory === "Todos" || product.category === activeCategory));
  }
  function reservedFor(productId) {
    return cart.filter((line) => line.productId === productId).reduce((sum, line) => sum + line.quantity, 0);
  }
  function renderFilters() {
    const categories = ["Todos", ...new Set(kioskProducts().map((item) => item.category))];
    if (!categories.includes(activeCategory)) activeCategory = "Todos";
    $("#filters").innerHTML = categories.map((category) =>
      '<button type="button" class="filter-chip ' + (category === activeCategory ? "active" : "") + '" data-category="' + escapeHTML(category) + '">' + escapeHTML(category) + '</button>'
    ).join("");
  }
  function renderProducts() {
    const products = visibleProducts();
    $("#product-grid").innerHTML = products.map((product) => {
      const remaining = Math.max(0, product.stock - reservedFor(product.id));
      return '<article class="product-card"><div class="product-icon">' + (icons[product.category] || icons.Otros) + '</div>' +
        '<h3>' + escapeHTML(product.name) + '</h3><span class="product-category">' + escapeHTML(product.category.toUpperCase()) + '</span>' +
        '<div class="product-bottom"><div><div class="product-price">' + money(product.price) + '</div><span class="product-stock">' + (remaining < 1 ? "Agotado" : remaining + " disponibles") + '</span></div>' +
        '<button class="add-button" type="button" data-add="' + escapeHTML(product.id) + '" aria-label="Agregar ' + escapeHTML(product.name) + '" ' + (remaining < 1 ? "disabled" : "") + '>+</button></div></article>';
    }).join("");
    $("#empty-products").hidden = products.length > 0;
  }

  function newFoodDraft(product) {
    return {
      ingredients:(product.ingredients || []).map((name) => ({name:name,selected:true})),
      sauces:(product.sauces || sauceDefaults).map((name) => ({name:name,selected:false})),
      extras:(product.extras || []).map((item) => ({name:item.name,price:Number(item.price) || 0,selected:false}))
    };
  }
  function customizerGroup(title, key, items) {
    if (!items.length) return "";
    return '<div class="customizer-group"><h4>' + title + '</h4><div class="customizer-options">' + items.map((item,index) =>
      '<label class="custom-option"><input type="checkbox" class="food-choice" data-group="' + key + '" data-index="' + index + '" ' + (item.selected ? "checked" : "") + '><span>' +
      escapeHTML(item.name) + '</span>' + (key === "extras" ? '<em>+' + money(item.price) + '</em>' : '') + '</label>'
    ).join("") + '</div></div>';
  }
  function draftExtraTotal(draft) { return draft ? draft.extras.filter((item) => item.selected).reduce((sum,item) => sum + item.price,0) : 0; }
  function renderFoodColumn() {
    const foods = foodProducts().filter((item) => item.name.toLowerCase().includes(foodSearchTerm) || (item.description || "").toLowerCase().includes(foodSearchTerm));
    $("#food-list").innerHTML = foods.map((product) => {
      const remaining = Math.max(0, product.stock - reservedFor(product.id));
      const isActive = activeFoodId === product.id && foodDraft;
      const image = product.image
        ? '<img class="food-photo" src="' + escapeHTML(product.image) + '" alt="' + escapeHTML(product.name) + '">'
        : '<div class="food-photo-placeholder" aria-hidden="true">' + (foodIcons[product.category] || foodIcons.Otros) + '</div>';
      let customizer = "";
      if (isActive) {
        customizer = '<div class="food-customizer"><p class="customizer-title">Personalizá ' + escapeHTML(product.name) + '</p>' +
          customizerGroup("SACAR / DEJAR INGREDIENTES","ingredients",foodDraft.ingredients) +
          customizerGroup("AGREGAR ADEREZOS","sauces",foodDraft.sauces) +
          customizerGroup("EXTRAS CON COSTO","extras",foodDraft.extras) +
          '<div class="customizer-footer"><div><small class="custom-note">Precio con extras</small><br><strong>' + money(product.price + draftExtraTotal(foodDraft)) + '</strong></div>' +
          '<button type="button" data-food-add="' + escapeHTML(product.id) + '">Agregar al pedido</button></div></div>';
      }
      return '<article class="food-card"><div class="food-card-main">' + image + '<div class="food-info"><h3>' + escapeHTML(product.name) + '</h3>' +
        '<p>' + escapeHTML(product.description || product.category) + '</p><div class="food-price-row"><div><div class="food-price">' + money(product.price) + '</div>' +
        '<span class="food-stock">' + (remaining < 1 ? "Agotado" : remaining + " disponibles") + '</span></div>' +
        '<button type="button" class="food-action" data-food-customize="' + escapeHTML(product.id) + '" ' + (remaining < 1 ? "disabled" : "") + '>' + (isActive ? "Cerrar" : "Personalizar") + '</button></div></div></div>' +
        customizer + '</article>';
    }).join("");
    $("#empty-foods").hidden = foods.length > 0;
  }

  function cartTotal() { return cart.reduce((sum,line) => sum + line.unitPrice * line.quantity,0); }
  function renderCart() {
    const count = cart.reduce((sum,line) => sum + line.quantity,0);
    $("#cart-count").textContent = String(count);
    $("#cart-total").textContent = money(cartTotal());
    $("#checkout-total").textContent = money(cartTotal());
    $("#checkout-open").disabled = count === 0;
    $("#cart-items").innerHTML = cart.length ? cart.map((line) => {
      const custom = line.customizations ? [
        line.customizations.removed.length ? "Sin: " + line.customizations.removed.join(", ") : "",
        line.customizations.sauces.length ? "Aderezos: " + line.customizations.sauces.join(", ") : "",
        line.customizations.extras.length ? "Extras: " + line.customizations.extras.map((x) => x.name).join(", ") : ""
      ].filter(Boolean).join(" · ") : "";
      return '<div class="cart-row"><div><h4>' + escapeHTML(line.name) + '</h4><small>' + money(line.unitPrice) + ' c/u</small></div>' +
        '<div class="quantity"><button type="button" data-cart-delta="-1" data-line="' + escapeHTML(line.lineId) + '" aria-label="Quitar uno">−</button><span>' + line.quantity + '</span>' +
        '<button type="button" data-cart-delta="1" data-line="' + escapeHTML(line.lineId) + '" aria-label="Agregar uno">+</button></div>' +
        (custom ? '<div class="cart-custom-lines">' + escapeHTML(custom) + '</div>' : '') + '</div>';
    }).join("") : '<div class="cart-empty"><span>＋</span><strong>Tu pedido está vacío</strong><small>Agregá productos para comenzar.</small></div>';
  }
  function renderStats() {
    const products = state.products;
    const totalUnits = products.reduce((sum,item) => sum + item.stock,0);
    const pending = state.orders.filter((order) => !["Entregado","Cancelado"].includes(order.status)).length;
    const sales = state.orders.filter((order) => order.status !== "Cancelado").reduce((sum,order) => sum + order.total,0);
    $("#stats-grid").innerHTML =
      '<article class="stat-card"><span>PRODUCTOS ACTIVOS</span><strong>' + products.length + '</strong></article>' +
      '<article class="stat-card"><span>UNIDADES EN STOCK</span><strong>' + totalUnits + '</strong></article>' +
      '<article class="stat-card"><span>PEDIDOS EN CURSO</span><strong>' + pending + '</strong></article>' +
      '<article class="stat-card"><span>VENTAS REGISTRADAS</span><strong>' + money(sales) + '</strong></article>';
  }
  function productActions(product) {
    return '<button type="button" class="table-action" data-edit="' + escapeHTML(product.id) + '">Editar</button> ' +
      '<button type="button" class="table-action table-delete" data-delete="' + escapeHTML(product.id) + '">Eliminar</button>';
  }
  function renderInventory() {
    $("#inventory-body").innerHTML = kioskProducts().map((product) =>
      '<tr><td><strong>' + escapeHTML(product.name) + '</strong></td><td>' + escapeHTML(product.category) + '</td><td>' + money(product.price) + '</td>' +
      '<td class="' + (product.stock <= 3 ? "stock-low" : "") + '">' + product.stock + '</td><td>' + productActions(product) + '</td></tr>'
    ).join("");
    $("#food-inventory-body").innerHTML = foodProducts().map((product) =>
      '<tr><td><span class="food-admin-name">' + (product.image ? '<img class="food-admin-thumb" src="' + escapeHTML(product.image) + '" alt="">' : '<span class="food-admin-thumb food-admin-placeholder">' + (foodIcons[product.category] || "🍴") + '</span>') +
      '<strong>' + escapeHTML(product.name) + '</strong></span></td><td>' + money(product.price) + '</td><td class="' + (product.stock <= 3 ? "stock-low" : "") + '">' + product.stock +
      '</td><td>' + productActions(product) + '</td></tr>'
    ).join("");
  }
  function renderOrders() {
    $("#orders-caption").textContent = state.orders.length + (state.orders.length === 1 ? " pedido" : " pedidos");
    $("#orders-list").innerHTML = state.orders.length ? [...state.orders].reverse().map((order) => {
      const items = order.items.map((item) => {
        const detail = item.customizations ? [
          item.customizations.removed.length ? "sin " + item.customizations.removed.join(", ") : "",
          item.customizations.sauces.length ? "aderezos: " + item.customizations.sauces.join(", ") : "",
          item.customizations.extras.length ? "extras: " + item.customizations.extras.map((x) => x.name).join(", ") : ""
        ].filter(Boolean).join("; ") : "";
        return item.quantity + "× " + escapeHTML(item.name) + (detail ? '<br><small class="order-custom">' + escapeHTML(detail) + '</small>' : "");
      }).join("<br>");
      return '<article class="order-card"><div class="order-top"><strong>Pedido #' + escapeHTML(order.id.slice(0,8).toUpperCase()) + ' — ' + escapeHTML(order.customer) + '</strong><small>' + new Date(order.createdAt).toLocaleString("es-AR") + '</small></div>' +
        '<p>' + items + '<br><strong>' + money(order.total) + '</strong> · ' + escapeHTML(order.fulfillment) + (order.address ? ' · ' + escapeHTML(order.address) : '') + '<br>Contacto: ' + escapeHTML(order.phone) + '</p>' +
        '<div class="order-controls"><select data-status="' + escapeHTML(order.id) + '" aria-label="Estado del pedido">' + statuses.map((status) => '<option ' + (order.status === status ? "selected" : "") + '>' + status + '</option>').join("") + '</select>' +
        '<span class="order-meta">' + escapeHTML(order.status.toUpperCase()) + '</span></div></article>';
    }).join("") : '<div class="order-empty">Todavía no hay pedidos. Los pedidos nuevos aparecerán acá.</div>';
  }
  function renderAll() {
    renderFilters(); renderProducts(); renderFoodColumn(); renderCart(); renderStats(); renderInventory(); renderOrders();
  }

  function addRegularProduct(productId) {
    const product = state.products.find((item) => item.id === productId);
    if (!product || product.stock <= reservedFor(productId)) return showToast("No hay más unidades disponibles.");
    const existing = cart.find((line) => line.productId === productId && !line.customizations);
    if (existing) existing.quantity += 1;
    else cart.push({lineId:uid(),productId:product.id,name:product.name,unitPrice:product.price,quantity:1,kind:"kiosk"});
    renderProducts(); renderCart();
  }
  function addFoodToCart(productId) {
    const product = state.products.find((item) => item.id === productId && item.kind === "food");
    if (!product || product.stock <= reservedFor(productId) || !foodDraft) return showToast("No hay stock suficiente.");
    const removed = foodDraft.ingredients.filter((item) => !item.selected).map((item) => item.name);
    const sauces = foodDraft.sauces.filter((item) => item.selected).map((item) => item.name);
    const extras = foodDraft.extras.filter((item) => item.selected).map((item) => ({name:item.name,price:item.price}));
    const unitPrice = product.price + extras.reduce((sum,item) => sum + item.price,0);
    cart.push({lineId:uid(),productId:product.id,name:product.name,unitPrice:unitPrice,quantity:1,kind:"food",customizations:{removed:removed,sauces:sauces,extras:extras}});
    activeFoodId = null; foodDraft = null;
    renderFoodColumn(); renderProducts(); renderCart();
    showToast("Comida personalizada agregada al pedido.");
  }

  $("#filters").addEventListener("click",(event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    activeCategory = button.dataset.category; renderFilters(); renderProducts();
  });
  $("#search").addEventListener("input",(event) => { searchTerm = event.target.value.trim().toLowerCase(); renderProducts(); });
  $("#food-search").addEventListener("input",(event) => { foodSearchTerm = event.target.value.trim().toLowerCase(); renderFoodColumn(); });
  $("#product-grid").addEventListener("click",(event) => {
    const button = event.target.closest("[data-add]");
    if (button) addRegularProduct(button.dataset.add);
  });
  $("#food-list").addEventListener("click",(event) => {
    const customize = event.target.closest("[data-food-customize]");
    const add = event.target.closest("[data-food-add]");
    if (add) return addFoodToCart(add.dataset.foodAdd);
    if (customize) {
      const product = state.products.find((item) => item.id === customize.dataset.foodCustomize);
      if (!product) return;
      if (activeFoodId === product.id) { activeFoodId = null; foodDraft = null; }
      else { activeFoodId = product.id; foodDraft = newFoodDraft(product); }
      renderFoodColumn();
    }
  });
  $("#food-list").addEventListener("change",(event) => {
    const input = event.target.closest(".food-choice");
    if (!input || !foodDraft) return;
    const group = input.dataset.group;
    const index = Number(input.dataset.index);
    if (!["ingredients","sauces","extras"].includes(group) || !foodDraft[group][index]) return;
    foodDraft[group][index].selected = input.checked;
    renderFoodColumn();
  });
  $("#cart-items").addEventListener("click",(event) => {
    const button = event.target.closest("[data-cart-delta]");
    if (!button) return;
    const line = cart.find((item) => item.lineId === button.dataset.line);
    if (!line) return;
    const delta = Number(button.dataset.cartDelta);
    const product = state.products.find((item) => item.id === line.productId);
    if (delta > 0 && (!product || product.stock <= reservedFor(line.productId))) return showToast("Stock insuficiente.");
    line.quantity += delta;
    if (line.quantity <= 0) cart = cart.filter((item) => item.lineId !== line.lineId);
    renderProducts(); renderFoodColumn(); renderCart();
  });

  $("#admin-toggle").addEventListener("click",() => {
    const showAdmin = $("#admin-view").hidden;
    $("#admin-view").hidden = !showAdmin; $("#store-view").hidden = showAdmin; $("#demo-notice").hidden = showAdmin;
    $("#admin-toggle").textContent = showAdmin ? "Volver al catálogo" : "Panel del comercio";
    if (showAdmin) renderAll();
    window.scrollTo({top:0,behavior:"smooth"});
  });
  $("#checkout-open").addEventListener("click",() => {
    renderCart();
    if (cart.length) $("#checkout-modal").showModal();
  });
  $("#checkout-form").elements.fulfillment.addEventListener("change",(event) => {
    const showAddress = event.target.value === "Envío a domicilio";
    $(".address-field").hidden = !showAddress; $(".address-field input").required = showAddress;
  });
  $("#checkout-form").addEventListener("submit",(event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (!cart.length) return showToast("El pedido está vacío.");
    const quantities = new Map();
    cart.forEach((line) => quantities.set(line.productId,(quantities.get(line.productId) || 0) + line.quantity));
    for (const [productId,quantity] of quantities.entries()) {
      const product = state.products.find((item) => item.id === productId);
      if (!product || product.stock < quantity) return showToast("Cambió el stock. Revisá tu pedido.");
    }
    const order = {
      id:uid(),customer:String(form.get("customer")).trim(),phone:String(form.get("phone")).trim(),
      fulfillment:String(form.get("fulfillment")),address:String(form.get("address") || "").trim(),
      items:cart.map((line) => ({productId:line.productId,name:line.name,unitPrice:line.unitPrice,quantity:line.quantity,kind:line.kind,customizations:line.customizations ? clone(line.customizations) : null})),
      total:cartTotal(),status:"Pendiente",createdAt:new Date().toISOString()
    };
    quantities.forEach((quantity,productId) => {
      const product = state.products.find((item) => item.id === productId);
      product.stock -= quantity;
    });
    state.orders.push(order); cart = []; save(); renderAll();
    $("#checkout-modal").close(); event.currentTarget.reset(); $(".address-field").hidden = true;
    showToast("Pedido registrado. El comercio ya puede gestionarlo.");
    $("#admin-view").hidden = false; $("#store-view").hidden = true; $("#demo-notice").hidden = true; $("#admin-toggle").textContent = "Volver al catálogo";
  });

  function defaultIngredients(category) {
    if (category === "Hamburguesas") return ["Pan de hamburguesa","Medallón de carne","Lechuga","Tomate","Queso"];
    if (category === "Panchos") return ["Pan de pancho","Salchicha","Papas pay"];
    if (category === "Lomitos") return ["Pan","Carne","Lechuga","Tomate","Queso"];
    if (category === "Minutas") return ["Producto principal","Guarnición"];
    if (category === "Papas fritas") return ["Papas","Sal"];
    if (category === "Sandwiches") return ["Pan","Jamón","Queso","Lechuga","Tomate"];
    return ["Ingrediente principal"];
  }
  function defaultSauces(category) {
    if (category === "Minutas" || category === "Papas fritas") return ["Mayonesa","Ketchup","Mostaza","Barbacoa","Alioli","Salsa criolla","Salsa picante"];
    return sauceDefaults.slice();
  }
  function parseNames(value) {
    return String(value || "").split(",").map((item) => item.trim()).filter(Boolean).filter((item,index,array) => array.findIndex((x) => x.toLowerCase() === item.toLowerCase()) === index);
  }
  function parseExtras(value) {
    return String(value || "").split(/\r?\n/).map((line) => {
      const parts = line.split(":");
      const name = (parts.shift() || "").trim();
      const price = Number(parts.join(":").trim());
      return name && Number.isFinite(price) && price >= 0 ? {name:name,price:Math.round(price)} : null;
    }).filter(Boolean);
  }
  function fillProductForm(product) {
    const form = $("#product-form");
    const kind = product ? product.kind : "kiosk";
    form.reset();
    form.elements.id.value = product ? product.id : "";
    form.elements.name.value = product ? product.name : "";
    $("#product-kind").value = kind;
    $("#product-category").value = product && kind !== "food" ? product.category : "Bebidas";
    $("#food-category").value = product && kind === "food" ? product.category : "Hamburguesas";
    form.elements.price.value = product ? product.price : "";
    form.elements.stock.value = product ? product.stock : "";
    form.elements.description.value = product && product.description ? product.description : "";
    form.elements.ingredients.value = product && product.ingredients ? product.ingredients.join(", ") : defaultIngredients($("#food-category").value).join(", ");
    form.elements.sauces.value = product && product.sauces ? product.sauces.join(", ") : defaultSauces($("#food-category").value).join(", ");
    form.elements.extras.value = product && product.extras ? product.extras.map((item) => item.name + ":" + item.price).join("\n") : extraDefaults.map((item) => item.name + ":" + item.price).join("\n");
    $("#food-image").value = "";
    $("#image-preview").src = product && product.image ? product.image : "";
    $("#image-preview").hidden = !(product && product.image);
    toggleProductKind();
  }
  function toggleProductKind() {
    const isFood = $("#product-kind").value === "food";
    $("#kiosk-category-wrap").hidden = isFood;
    $("#food-category-wrap").hidden = !isFood;
    $("#food-fields").hidden = !isFood;
  }
  function openProductModal(kind,product) {
    editingProduct = product || null;
    fillProductForm(product || null);
    $("#product-kind").value = kind || (product ? product.kind : "kiosk");
    toggleProductKind();
    $("#product-modal-title").textContent = product ? "Editar producto" : (kind === "food" ? "Agregar comida a panchería" : "Agregar producto al kiosco");
    $("#product-modal").showModal();
  }
  $("#add-product-open").addEventListener("click",() => openProductModal("kiosk",null));
  $("#add-food-open").addEventListener("click",() => openProductModal("food",null));
  $("#admin-add-food").addEventListener("click",() => openProductModal("food",null));
  $("#product-kind").addEventListener("change",toggleProductKind);
  $("#food-category").addEventListener("change",() => {
    if (editingProduct) return;
    $("#product-form").elements.ingredients.value = defaultIngredients($("#food-category").value).join(", ");
    $("#product-form").elements.sauces.value = defaultSauces($("#food-category").value).join(", ");
  });
  $("#inventory-body").addEventListener("click",handleProductAction);
  $("#food-inventory-body").addEventListener("click",handleProductAction);
  function handleProductAction(event) {
    const edit = event.target.closest("[data-edit]");
    const remove = event.target.closest("[data-delete]");
    if (edit) {
      const product = state.products.find((item) => item.id === edit.dataset.edit);
      if (product) openProductModal(product.kind,product);
    }
    if (remove) {
      const product = state.products.find((item) => item.id === remove.dataset.delete);
      if (!product || !window.confirm("¿Eliminar " + product.name + " del catálogo?")) return;
      state.products = state.products.filter((item) => item.id !== product.id);
      cart = cart.filter((line) => line.productId !== product.id);
      if (activeFoodId === product.id) { activeFoodId = null; foodDraft = null; }
      save(); renderAll(); showToast("Producto eliminado del catálogo.");
    }
  }

  function compressImage(file) {
    return new Promise((resolve,reject) => {
      if (!file) return resolve(null);
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return reject(new Error("Formato no compatible. Usá JPG, PNG o WEBP."));
      if (file.size > 6 * 1024 * 1024) return reject(new Error("La imagen supera 6 MB."));
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => reject(new Error("El archivo de imagen no es válido."));
        image.onload = () => {
          const maxSide = 720;
          const ratio = Math.min(1,maxSide / Math.max(image.width,image.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1,Math.round(image.width * ratio));
          canvas.height = Math.max(1,Math.round(image.height * ratio));
          const context = canvas.getContext("2d");
          if (!context) return reject(new Error("No se pudo procesar la imagen."));
          context.drawImage(image,0,0,canvas.width,canvas.height);
          resolve(canvas.toDataURL("image/jpeg",0.76));
        };
        image.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }
  $("#food-image").addEventListener("change",async(event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) { $("#image-preview").hidden = true; return; }
    try {
      const data = await compressImage(file);
      $("#image-preview").src = data; $("#image-preview").hidden = false;
    } catch (error) { event.target.value = ""; showToast(error.message); }
  });
  $("#product-form").addEventListener("submit",async(event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const id = String(data.get("id") || "");
    const kind = String(data.get("kind"));
    const name = String(data.get("name") || "").trim();
    const price = Number(data.get("price"));
    const stock = Number(data.get("stock"));
    if (!name || !Number.isFinite(price) || price <= 0 || !Number.isInteger(stock) || stock < 0) return showToast("Revisá el nombre, el precio y las existencias.");
    let imageData = editingProduct && editingProduct.image ? editingProduct.image : "";
    const file = form.elements.image.files && form.elements.image.files[0];
    try { if (file) imageData = await compressImage(file); }
    catch (error) { return showToast(error.message); }
    const product = {
      id:id || uid(),name:name,kind:kind,category:kind === "food" ? String(data.get("foodCategory")) : String(data.get("category")),
      price:Math.round(price),stock:stock
    };
    if (kind === "food") {
      product.description = String(data.get("description") || "").trim();
      product.image = imageData;
      product.ingredients = parseNames(data.get("ingredients"));
      product.sauces = parseNames(data.get("sauces"));
      product.extras = parseExtras(data.get("extras"));
      if (!product.ingredients.length) return showToast("Agregá al menos un ingrediente base.");
    }
    const existingIndex = state.products.findIndex((item) => item.id === id);
    if (existingIndex >= 0) state.products[existingIndex] = product;
    else state.products.push(product);
    save(); renderAll(); $("#product-modal").close(); showToast(existingIndex >= 0 ? "Producto actualizado." : "Producto agregado al catálogo.");
    editingProduct = null;
  });

  $("#orders-list").addEventListener("change",(event) => {
    const select = event.target.closest("[data-status]");
    if (!select) return;
    const order = state.orders.find((item) => item.id === select.dataset.status);
    if (!order) return;
    const nextStatus = select.value;
    if (nextStatus === "Cancelado" && order.status !== "Cancelado") {
      order.items.forEach((item) => {
        const product = state.products.find((entry) => entry.id === item.productId);
        if (product) product.stock += item.quantity;
      });
    } else if (order.status === "Cancelado" && nextStatus !== "Cancelado") {
      const requested = new Map();
      order.items.forEach((item) => requested.set(item.productId,(requested.get(item.productId) || 0) + item.quantity));
      for (const [productId,quantity] of requested.entries()) {
        const product = state.products.find((entry) => entry.id === productId);
        if (!product || product.stock < quantity) { select.value = "Cancelado"; return showToast("No hay stock para reactivar este pedido."); }
      }
      requested.forEach((quantity,productId) => {
        const product = state.products.find((entry) => entry.id === productId);
        product.stock -= quantity;
      });
    }
    order.status = nextStatus; save(); renderAll(); showToast("Estado del pedido actualizado.");
  });
  $("#reset-demo").addEventListener("click",() => {
    if (!window.confirm("¿Restablecer el catálogo de muestra y borrar los pedidos de esta demostración?")) return;
    state = {products:clone(seedProducts).concat(clone(foodSeeds)),orders:[]};
    cart = []; activeFoodId = null; foodDraft = null; save(); renderAll();
    showToast("Demostración restablecida.");
  });
  document.addEventListener("click",(event) => {
    const close = event.target.closest("[data-close]");
    if (close) $("#" + close.dataset.close).close();
  });

  renderAll();
})();