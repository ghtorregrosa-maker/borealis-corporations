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
check("Neural is mounted exactly once in the hero and never below it", (html.match(/data-neural-network/g) || []).length === 1 && /class="hero hero-premium"[\s\S]*?data-neural-network[\s\S]*?<\/section>/.test(html) && !/<footer[\s\S]*data-neural-network/.test(html));
check("Local snapshot fallback is implemented", /snapshotPath/.test(cfg) && /Copia pública de respaldo/.test(js));
check("Render live API is configured with local fallback", /api\/public-site/.test(cfg) && /contentEndpoint/.test(js));
check("Remote content schema is validated", /schemaVersion !== 1/.test(js));
check("DOM content is inserted as text, not HTML", /textContent/.test(js) && !/innerHTML/.test(js));
check("External links use safe protocols and noopener", /url\.protocol === "https:"/.test(js) && /noopener noreferrer/.test(js));
check("Theme toggle and mobile navigation exist", /theme-toggle/.test(html) && /menu-toggle/.test(html));
const neuralSourceForMotion = fs.readFileSync(path.join(root, "js/neural-network.js"), "utf8");
const visualRefreshCss = fs.readFileSync(path.join(root, "css/visual-refresh.css"), "utf8");
const flybySource = fs.readFileSync(path.join(root, "js/stellar-flyby.js"), "utf8");
check("Reduced-motion preferences are respected", /prefers-reduced-motion: reduce/.test(visualRefreshCss) && /prefers-reduced-motion/.test(neuralSourceForMotion));
check("No API keys or tokens are shipped in config", !/(api[_-]?key|secret|token)\s*:/i.test(cfg));
check("No old agency-audit positioning remains in the page title", !/Auditoría y saneamiento de software/i.test(html));

check("Projects section is honest when no public projects are verified", html.includes('id="proyectos"') && html.includes("Todavía no hay proyectos con enlaces públicos verificables"));
check("Ruta Estelar links to its verified public repository", html.includes('id="ruta-repo-link" href="https://github.com/ghtorregrosa-maker/ruta-estelar"'));
check("Ruta Estelar details include all three weapons and Pip skills", ["Dispersor","Láser perforante","Misiles buscadores","HABILIDADES DE PIP"].every(value => html.includes(value)));
check("Contact form opens the real Render form instead of simulating a send", html.includes('id="contact-quote" href="https://borealis-corporation.onrender.com/#contacto"'));
check("WhatsApp is shown as a chat link without displaying its number", html.includes('id="whatsapp-link" href="https://wa.me/5491122546644" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>'));

check("Post-deploy responsive and scenic browser workflows are present", fs.existsSync(path.join(root, ".github/workflows/pages-responsive.yml")) && fs.existsSync(path.join(root, "test/responsive.browser.cjs")) && fs.existsSync(path.join(root, "test/scenery.browser.cjs")));

check("Ruta Estelar uses random viewport-wide flybys instead of orbital motion", html.includes("js/stellar-flyby.js") && flybySource.includes("Math.random") && flybySource.includes(".animate("));

const neuralSource = fs.readFileSync(path.join(root, "js/neural-network.js"), "utf8");
check("Render neural uses the same pinned Three.js engine", fs.existsSync(path.join(root, "js/neural-network.js")) && neuralSource.includes("three@0.186.1"));
check("Render neural geometry and lighting are present", neuralSource.includes("new THREE.IcosahedronGeometry(0.78, 4)") && neuralSource.includes("MeshPhysicalMaterial") && neuralSource.includes("PointLight"));
check("Six Render capability panels sit around the neural core", (html.match(/class="neural-service service-/g) || []).length === 6);
check("Legacy 2D neural canvas is removed", !/getContext\(["']2d["']\)/.test(js));
check("Premium visual design system loads after base styles", html.includes("css/visual-refresh.css"));
check("Three spacecraft use dedicated detailed SVG silhouettes", ["ship-cyan","ship-violet","ship-gold"].every(name => html.includes('class="ship ' + name + '">')) && (html.match(/<svg viewBox="0 0 120 120"/g) || []).length === 3);
check("Flyby layer is decorative and cannot intercept clicks", /pointer-events:\s*none/.test(visualRefreshCss) && flybySource.includes('aria-hidden'));
check("Foreground content is layered above the moving ships", /z-index:\s*4/.test(visualRefreshCss) && /z-index:\s*5/.test(visualRefreshCss));
check("Legacy orbital chamber is hidden but its three vector ship assets remain available", /\.stellar-stage\s*\{[^}]*display:\s*none/s.test(visualRefreshCss) && (html.match(/<svg viewBox="0 0 120 120"/g) || []).length === 3);
check("Flybys respect reduced-motion preferences", /prefers-reduced-motion/.test(flybySource) && /prefers-reduced-motion: reduce/.test(visualRefreshCss));

const scenerySource = fs.readFileSync(path.join(root, "js/stellar-scenery.js"), "utf8");
const worldAssets = Array.from({ length: 5 }, (_, i) => path.join(root, "assets/stellar/worlds", "world-" + String(i + 1).padStart(2, "0") + ".png"));
const planetAssets = Array.from({ length: 6 }, (_, i) => path.join(root, "assets/stellar/planets", "planet-" + String(i + 1).padStart(2, "0") + ".png"));
check("World scenery starts immediately after the hero and before services", html.indexOf('id="inicio"') < html.indexOf('id="stellar-scenery"') && html.indexOf('id="stellar-scenery"') < html.indexOf('id="servicios"'));
check("Scenery is decorative and has two crossfade frames", html.includes('id="stellar-scenery" aria-hidden="true"') && (html.match(/data-scenery-frame=/g) || []).length === 2);
check("All five Ruta Estelar world backgrounds were imported", worldAssets.every(file => fs.existsSync(file)));
check("All six individual planets from Ruta Estelar were imported", planetAssets.every(file => fs.existsSync(file)));
check("Scenery progression follows the real page sections", ["servicios","tecnologia","apps","websites","proyectos","ruta-estelar","musica","contacto"].every(id => scenerySource.includes('["' + id + '"')) && scenerySource.includes("showScene(sceneIndex)"));
check("Scenery respects the hero boundary and follows scroll without timers", scenerySource.includes("hero.getBoundingClientRect().bottom") && scenerySource.includes('addEventListener("scroll"') && !/setInterval|setTimeout/.test(scenerySource));
check("Scenery activation includes the mobile and desktop anchor scroll offsets", /heroFinished = hero\.getBoundingClientRect\(\)\.bottom <= headerHeight \+ 36/.test(scenerySource));
check("Scenery and its images cannot intercept clicks", /#stellar-scenery\s*\{[^}]*pointer-events:\s*none/s.test(visualRefreshCss) && /aria-hidden="true"/.test(html));
check("Foreground sections remain above the scenic layer", /#stellar-scenery\s*\{[^}]*z-index:\s*1/s.test(visualRefreshCss) && /#main > section:not\(\.hero\)\s*\{[^}]*z-index:\s*2/s.test(visualRefreshCss));
check("Lower sections use lighter translucent surfaces to reveal the backgrounds", /rgba\(8,15,24,.48\)/.test(visualRefreshCss) && /rgba\(7,13,21,.6\)/.test(visualRefreshCss) && /rgba\(4,8,14,.88\)/.test(visualRefreshCss));
check("Each crossfade frame layers left and center landscape art around a separate planet", (html.match(/stellar-scenery__world--left/g) || []).length === 2 && (html.match(/stellar-scenery__world--center/g) || []).length === 2 && (html.match(/stellar-scenery__planet/g) || []).length === 2);
check("Scenery JavaScript updates both landscape planes and the planet on each world change", scenerySource.includes('querySelectorAll(".stellar-scenery__world")') && scenerySource.includes('querySelector(".stellar-scenery__planet")'));
check("Planets and landscape layers have increased visual prominence", /stellar-scenery__world--center\s*\{[^}]*opacity:\s*\.68/s.test(visualRefreshCss) && /stellar-scenery__planet\s*\{[^}]*opacity:\s*\.78/s.test(visualRefreshCss));
check("Main ecosystem cards are less opaque while preserving their borders", /rgba\(13,27,42,.74\)/.test(visualRefreshCss) && /rgba\(7,14,24,.82\)/.test(visualRefreshCss));
check("Scenery entry respects reduced motion", /prefers-reduced-motion: reduce/.test(visualRefreshCss) && /prefers-reduced-motion/.test(scenerySource));
check("Post-deploy browser workflow executes the scenery sequence test", fs.readFileSync(path.join(root, ".github/workflows/pages-responsive.yml"), "utf8").includes("node test/scenery.browser.cjs"));



console.log("PASS " + checks.length + " checks");