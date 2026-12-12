const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "demos/kiosk-ai/index.html"), "utf8");
const js = fs.readFileSync(path.join(root, "demos/kiosk-ai/app.js"), "utf8");
const css = fs.readFileSync(path.join(root, "demos/kiosk-ai/styles.css"), "utf8");

for (const id of ["product-grid", "cart-items", "checkout-form", "admin-view", "inventory-body", "orders-list", "product-form"]) {
  assert.match(html, new RegExp('id="' + id + '"'), "Falta el elemento #" + id);
}
for (const feature of ["localStorage", "seedProducts", "renderProducts", "renderCart", "renderInventory", "renderOrders", "stock insuficiente"]) {
  assert.ok(js.toLowerCase().includes(feature.toLowerCase()), "Falta la función o control: " + feature);
}
assert.match(html, /ENTORNO DEMO/);
assert.match(html, /No se conecta a WhatsApp ni a un inventario real/);
assert.match(css, /@media\(max-width:680px\)/);
console.log("Kiosk AI demo smoke tests: PASS");
