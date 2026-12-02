const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const js = fs.readFileSync(path.join(root, "js/main.js"), "utf8");
const cfg = fs.readFileSync(path.join(root, "js/config.js"), "utf8");
const data = JSON.parse(fs.readFileSync(path.join(root, "content/site-content.v1.json"), "utf8"));
const css = fs.readFileSync(path.join(root, "css/styles.css"), "utf8");
const checks = [];
function check(name, condition) { assert.ok(condition, name); checks.push(name); }
check("HTML is Spanish and has a responsive viewport", /<html lang="es">/.test(html) && /name="viewport"/.test(html));
check("Brand matches the Render site", /Borealis Corporation/.test(html) && /Transformamos negocios/.test(data.brand.headline));
check("All major Render sections exist", ["servicios","tecnologia","apps","websites","proyectos","ruta-estelar","musica","contacto"].every(id => html.includes('id="' + id + '"')));
check("Content contract version is 1", data.schemaVersion === 1);
check("Content snapshot points to the live Render deployment", data.source.deployment === "https://borealis-corporation.onrender.com");
check("Public services collection is populated", Array.isArray(data.services) && data.services.length > 0);
check("Public apps collection is populated", Array.isArray(data.apps) && data.apps.length > 0);
check("Published websites collection is populated", Array.isArray(data.websites) && data.websites.length > 0);
check("Private projects are not present", !JSON.stringify(data).toLowerCase().includes("proyecto-confidencial"));
check("LoadOut advertiser CTA points to the live Render route", data.contact.loadoutUrl.endsWith("/anunciar-en-loadout"));
check("Contact channels are populated with real public links", data.contact.email.includes("@") && data.contact.whatsapp.startsWith("https://wa.me/") && data.contact.instagram.startsWith("https://"));
check("Music ecosystem includes plugins and tutorials", data.music.tracks.length === 2 && data.music.tracks.some(x => x.title === "Plugins") && data.music.tracks.some(x => x.title === "Tutoriales de música"));
check("Ruta Estelar has three animated orbital ships", (html.match(/class="stellar-orbit orbit-/g) || []).length === 3 && /@keyframes spin/.test(css));
check("Local snapshot fallback is implemented", /snapshotPath/.test(cfg) && /Copia pública de respaldo/.test(js));
check("Render live API is configured with local fallback", /api\/public-site/.test(cfg) && /contentEndpoint/.test(js));
check("Remote content schema is validated", /schemaVersion !== 1/.test(js));
check("DOM content is inserted as text, not HTML", /textContent/.test(js) && !/innerHTML/.test(js));
check("External links use safe protocols and noopener", /url\.protocol === "https:"/.test(js) && /noopener noreferrer/.test(js));
check("Theme toggle and mobile navigation exist", /theme-toggle/.test(html) && /menu-toggle/.test(html));
const neuralSourceForMotion = fs.readFileSync(path.join(root, "js/neural-network.js"), "utf8");
const visualRefreshCss = fs.readFileSync(path.join(root, "css/visual-refresh.css"), "utf8");
check("Reduced-motion preferences are respected", /prefers-reduced-motion: reduce/.test(visualRefreshCss) && /prefers-reduced-motion/.test(neuralSourceForMotion));
check("No API keys or tokens are shipped in config", !/(api[_-]?key|secret|token)\s*:/i.test(cfg));
check("No old agency-audit positioning remains in the page title", !/Auditoría y saneamiento de software/i.test(html));

check("Projects section is honest when no public projects are verified", html.includes('id="proyectos"') && html.includes("Todavía no hay proyectos con enlaces públicos verificables"));
check("Ruta Estelar links to its verified public repository", html.includes('id="ruta-repo-link" href="https://github.com/ghtorregrosa-maker/ruta-estelar"'));
check("Ruta Estelar details include all three weapons and Pip skills", ["Dispersor","Láser perforante","Misiles buscadores","HABILIDADES DE PIP"].every(value => html.includes(value)));
check("Contact form opens the real Render form instead of simulating a send", html.includes('id="contact-quote" href="https://borealis-corporation.onrender.com/#contacto"'));
check("WhatsApp is shown as a chat link without displaying its number", html.includes('id="whatsapp-link" href="https://wa.me/5491122546644" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>'));

check("Post-deploy responsive browser workflow and test are present", fs.existsSync(path.join(root, ".github/workflows/pages-responsive.yml")) && fs.existsSync(path.join(root, "test/responsive.browser.cjs")));

check("Ruta Estelar orbital speeds are independent (22s, 16s, 12s)", /\.stellar-orbit\{[^}]*animation:spin 22s/.test(css) && /\.orbit-middle\{[^}]*animation-duration:16s/.test(css) && /\.orbit-inner\{[^}]*animation-duration:12s/.test(css));

const neuralSource = fs.readFileSync(path.join(root, "js/neural-network.js"), "utf8");
check("Render neural uses the same pinned Three.js engine", fs.existsSync(path.join(root, "js/neural-network.js")) && neuralSource.includes("three@0.186.1"));
check("Render neural geometry and lighting are present", neuralSource.includes("new THREE.IcosahedronGeometry(0.78, 4)") && neuralSource.includes("MeshPhysicalMaterial") && neuralSource.includes("PointLight"));
check("Six Render capability panels sit around the neural core", (html.match(/class="neural-service service-/g) || []).length === 6);
check("Legacy 2D neural canvas is removed", !/getContext\(["']2d["']\)/.test(js));
check("Premium visual design system loads after base styles", html.includes("css/visual-refresh.css"));
check("Three spacecraft use dedicated detailed SVG silhouettes", ["ship-cyan","ship-violet","ship-gold"].every(name => html.includes('class="ship ' + name + '">')) && (html.match(/<svg viewBox="0 0 120 120"/g) || []).length === 3);

console.log("PASS " + checks.length + " checks");
