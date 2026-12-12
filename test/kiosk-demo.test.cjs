const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "demos/kiosk-ai/index.html"), "utf8");
const js = fs.readFileSync(path.join(root, "demos/kiosk-ai/app.js"), "utf8");
const css = fs.readFileSync(path.join(root, "demos/kiosk-ai/styles.css"), "utf8");

for (const id of ["product-grid","food-list","cart-items","checkout-form","admin-view","inventory-body","food-inventory-body","orders-list","product-form","food-image","image-preview"]) {
  assert.match(html, new RegExp('id="' + id + '"'), "Falta el elemento #" + id);
}
assert.match(css,/\.food-column\{grid-column:2;grid-row:1;/,"La panchería debe ser una columna derecha en escritorio.");
assert.match(css,/@media\(max-width:700px\)/,"Debe apilarse correctamente en móvil.");
assert.match(html,/Panchería/);
assert.match(html,/type="file" accept="image\/png,image\/jpeg,image\/webp"/);
assert.match(js,/function compressImage/);
assert.match(js,/Mayonesa/);
assert.match(js,/Ketchup/);
assert.match(js,/Mostaza/);
assert.match(js,/Salsa golf/);
assert.match(js,/Barbacoa/);
assert.match(js,/Chimichurri/);
assert.match(js,/Salsa picante/);
assert.match(js,/Alioli/);
assert.match(js,/function addFoodToCart/);

const dom = new JSDOM(html,{runScripts:"outside-only",url:"https://demo.example/demos/kiosk-ai/",pretendToBeVisual:true});
const w = dom.window;
w.HTMLDialogElement.prototype.showModal = function(){ this.open = true; };
w.HTMLDialogElement.prototype.close = function(){ this.open = false; };
w.scrollTo = () => {};
w.confirm = () => true;
w.eval(js);
const $ = (selector) => w.document.querySelector(selector);

assert.equal($("#food-list").querySelectorAll(".food-card").length,6,"Carga las comidas iniciales.");
$("#food-list").querySelector('[data-food-customize="f1"]').click();

let ingredient = $('#food-list input[data-group="ingredients"][data-index="2"]');
assert.ok(ingredient && ingredient.checked,"Los ingredientes base deben venir seleccionados.");
ingredient.checked = false;
ingredient.dispatchEvent(new w.Event("change",{bubbles:true}));

let sauce = $('#food-list input[data-group="sauces"][data-index="1"]');
assert.ok(sauce,"Debe ofrecer ketchup como aderezo.");
sauce.checked = true;
sauce.dispatchEvent(new w.Event("change",{bubbles:true}));

let extra = $('#food-list input[data-group="extras"][data-index="0"]');
assert.ok(extra,"Debe ofrecer extras opcionales con precio.");
extra.checked = true;
extra.dispatchEvent(new w.Event("change",{bubbles:true}));

$("#food-list").querySelector('[data-food-add="f1"]').click();
assert.match($("#cart-items").textContent,/Hamburguesa clásica/);
assert.match($("#cart-items").textContent,/Sin: Lechuga/);
assert.match($("#cart-items").textContent,/Aderezos: Ketchup/);
assert.match($("#cart-items").textContent,/Extras: Queso extra/);

$("#checkout-open").click();
$("#checkout-form").elements.namedItem("customer").value = "Cliente de prueba";
$("#checkout-form").elements.namedItem("phone").value = "1112345678";
$("#checkout-form").dispatchEvent(new w.Event("submit",{bubbles:true,cancelable:true}));

let saved = JSON.parse(w.localStorage.getItem("borealis-kiosk-ai-demo-v1"));
assert.equal(saved.orders.length,1,"El pedido se registra.");
assert.equal(saved.orders[0].items[0].customizations.removed[0],"Lechuga");
assert.equal(saved.orders[0].items[0].customizations.sauces[0],"Ketchup");
assert.equal(saved.orders[0].items[0].customizations.extras[0].name,"Queso extra");
assert.equal(saved.products.find(item => item.id==="f1").stock,11,"Descuenta stock de comida al confirmar.");

$("#admin-add-food").click();
const productForm = $("#product-form");
productForm.elements.namedItem("name").value = "Pancho de prueba";
$("#product-kind").value = "food";
$("#product-kind").dispatchEvent(new w.Event("change",{bubbles:true}));
$("#food-category").value = "Panchos";
productForm.elements.namedItem("price").value = "2600";
productForm.elements.namedItem("stock").value = "5";
productForm.elements.namedItem("description").value = "Pan y salchicha";
productForm.elements.namedItem("ingredients").value = "Pan de pancho, Salchicha";
productForm.elements.namedItem("sauces").value = "Mayonesa, Ketchup";
productForm.elements.namedItem("extras").value = "Cheddar:500";
productForm.dispatchEvent(new w.Event("submit",{bubbles:true,cancelable:true}));

saved = JSON.parse(w.localStorage.getItem("borealis-kiosk-ai-demo-v1"));
const addedFood = saved.products.find(item => item.name === "Pancho de prueba");
assert.ok(addedFood,"El dueño puede agregar comidas.");
assert.equal(addedFood.kind,"food");
assert.equal(addedFood.sauces[1],"Ketchup");

const addedId = addedFood.id;
$("#food-inventory-body").querySelector('[data-edit="' + addedId + '"]').click();
productForm.elements.namedItem("price").value = "2800";
productForm.dispatchEvent(new w.Event("submit",{bubbles:true,cancelable:true}));
saved = JSON.parse(w.localStorage.getItem("borealis-kiosk-ai-demo-v1"));
assert.equal(saved.products.find(item => item.id === addedId).price,2800,"El dueño puede modificar precios.");

$("#food-inventory-body").querySelector('[data-delete="' + addedId + '"]').click();
saved = JSON.parse(w.localStorage.getItem("borealis-kiosk-ai-demo-v1"));
assert.equal(saved.products.some(item => item.id === addedId),false,"El dueño puede eliminar comidas.");

dom.window.close();
console.log("Kiosk AI: PASS — columna derecha, personalización de ingredientes/aderezos/extras, pedidos, stock y CRUD de comidas.");
