(() => {
  "use strict";
  const cfg = window.BOREALIS_CONFIG || {};
  const $ = (selector, root = document) => root.querySelector(selector);
  const safeUrl = (value) => {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      const url = new URL(value, cfg.renderOrigin || location.origin);
      return url.protocol === "https:" ? url.href : "";
    } catch { return ""; }
  };
  const el = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = String(value);
    return node;
  };
  const link = (href, label, className = "card-link") => {
    const target = safeUrl(href);
    if (!target) return null;
    const a = el("a", className, label);
    a.href = target;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return a;
  };
  const statusLabel = { disponible: "Disponible", "en-desarrollo": "En desarrollo", proximamente: "Próximamente" };

  function card(item, kind) {
    const article = el("article", "ecosystem-card");
    const top = el("div", "card-top");
    top.append(el("span", "card-icon", item.icon || "✦"));
    top.append(el("span", "card-status " + (item.status === "disponible" ? "is-live" : ""), statusLabel[item.status] || item.eyebrow || "BOREALIS"));
    article.append(top, el("h3", "", item.title), el("p", "", item.description || item.summary || ""));
    const meta = item.platforms || item.tags || item.items || [];
    if (meta.length) {
      const tags = el("div", "tags");
      meta.forEach(value => tags.append(el("span", "", value)));
      article.append(tags);
    }
    if (item.release) article.append(el("p", "release", item.release));
    if (item.status && item.status !== "disponible") article.append(el("p", "muted small", "Este producto todavía no tiene una descarga pública habilitada."));
    const actions = el("div", "card-actions");
    const primary = link(item.url || item.projectUrl, kind === "website" ? "Visitar sitio ↗" : "Abrir producto ↗", "card-link");
    const download = link(item.downloadUrl, "Descargar ↗", "card-link secondary-link");
    if (primary) actions.append(primary);
    if (download) actions.append(download);
    if (!actions.childElementCount) actions.append(el("span", "muted small", item.status === "disponible" ? "Acceso público próximamente" : "Próximamente"));
    article.append(actions);
    return article;
  }

  function render(data) {
    if (!data || data.schemaVersion !== 1) throw new Error("Versión de contenido no compatible");
    const brand = data.brand || {};
    $("#brand-eyebrow").textContent = brand.eyebrow || "AI · AUTOMATION · GROWTH";
    $("#brand-headline").textContent = brand.headline || "Tecnología que impulsa crecimiento.";
    $("#brand-description").textContent = brand.description || "";
    $("#stellar-description").textContent = data.stellar?.description || "";
    $("#music-description").textContent = data.music?.description || "";
    const tags = $("#stellar-tags");
    tags.replaceChildren(...(data.stellar?.features || []).map(v => el("span", "", v)));
    $("#services-grid").replaceChildren(...(data.services || []).map(item => card(item, "service")));
    $("#technology-grid").replaceChildren(...(data.technology || []).map(item => card(item, "technology")));
    $("#apps-grid").replaceChildren(...(data.apps || []).map(item => card(item, "app")));
    $("#websites-grid").replaceChildren(...(data.websites || []).map(item => card(item, "website")));
    $("#music-grid").replaceChildren(...(data.music?.tracks || []).map(item => {
      const article = card({ ...item, status: "en-desarrollo" }, "music");
      article.querySelector(".card-status").textContent = item.eyebrow || "AUDIO";
      article.querySelector(".muted.small").textContent = item.status || "En preparación";
      return article;
    }));
    const contact = data.contact || {};
    const setLink = (selector, value) => { const href = safeUrl(value); if (href) $(selector).href = href; };
    setLink("#quote-link", contact.quoteUrl);
    setLink("#contact-quote", contact.quoteUrl);
    setLink("#loadout-link", contact.loadoutUrl);
    const email = typeof contact.email === "string" && /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(contact.email) ? contact.email : "";\n    if (email) $("#email-link").href = "mailto:" + email;
    setLink("#whatsapp-link", contact.whatsapp);
    setLink("#instagram-link", contact.instagram);
    setLink("#privacy-link", data.privacyUrl);
    $("#year").textContent = new Date().getFullYear();
  }

  async function getContent() {
    const local = fetch(cfg.snapshotPath || "content/site-content.v1.json", { cache: "no-cache" }).then(r => {
      if (!r.ok) throw new Error("No se pudo cargar la copia local");
      return r.json();
    });
    if (cfg.contentEndpoint) {
      try {
        const response = await fetch(cfg.contentEndpoint, { cache: "no-store", mode: "cors" });
        if (!response.ok) throw new Error("Render respondió " + response.status);
        const data = await response.json();
        if (data.schemaVersion !== 1) throw new Error("Esquema remoto no compatible");
        const source = data;
        render(source);
        $("#sync-status").textContent = "Contenido actualizado desde Render · " + new Date(source.generatedAt).toLocaleString("es-AR");
        return;
      } catch (error) {
        console.warn("[Borealis] Se utiliza el snapshot local:", error.message);
      }
    }
    const snapshot = await local;
    render(snapshot);
    $("#sync-status").textContent = "Copia pública de respaldo · " + new Date(snapshot.generatedAt).toLocaleString("es-AR");
  }

  const root = document.documentElement;
  const themeButton = $("#theme-toggle");
  let theme = "dark";
  try { theme = localStorage.getItem("borealis-theme") || "dark"; } catch {}
  root.dataset.theme = theme;
  themeButton.setAttribute("aria-pressed", String(theme === "dark"));
  themeButton.addEventListener("click", () => {
    theme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = theme;
    themeButton.setAttribute("aria-pressed", String(theme === "dark"));
    try { localStorage.setItem("borealis-theme", theme); } catch {}
  });
  const menuButton = $("#menu-toggle");
  const nav = $("#site-nav");
  menuButton.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("open", open);
  });
  nav.addEventListener("click", event => {
    if (event.target.closest("a")) { nav.classList.remove("open"); menuButton.setAttribute("aria-expanded", "false"); }
  });

  const canvas = $("#neural-canvas");
  const ctx = canvas.getContext("2d");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (ctx) {
    let width = 0, height = 0, frame = 0;
    const points = Array.from({ length: 38 }, (_, i) => ({ x: Math.random(), y: Math.random(), phase: i * .7, radius: 1 + Math.random() * 1.5 }));
    const resize = () => { const rect = canvas.getBoundingClientRect(); width = canvas.width = Math.max(1, Math.floor(rect.width * devicePixelRatio)); height = canvas.height = Math.max(1, Math.floor(rect.height * devicePixelRatio)); ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0); };
    const draw = time => {
      const w = width / devicePixelRatio, h = height / devicePixelRatio;
      ctx.clearRect(0,0,w,h);
      const coords = points.map(p => ({ x: p.x*w + Math.sin(time*.00025+p.phase)*12, y: p.y*h + Math.cos(time*.0002+p.phase)*12 }));
      coords.forEach((p,i) => {
        coords.slice(i+1).forEach(q => { const d = Math.hypot(p.x-q.x,p.y-q.y); if (d < 145) { ctx.strokeStyle = "rgba(79,222,190," + (1-d/145)*.22 + ")"; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y); ctx.stroke(); } });
        ctx.fillStyle = "rgba(143,238,221,.7)"; ctx.beginPath(); ctx.arc(p.x,p.y,points[i].radius,0,Math.PI*2); ctx.fill();
      });
      if (!reducedMotion) frame = requestAnimationFrame(draw);
    };
    resize(); draw(0); if (!reducedMotion) frame = requestAnimationFrame(draw);
    addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", () => { if (document.hidden) cancelAnimationFrame(frame); else if (!reducedMotion) frame = requestAnimationFrame(draw); });
  }
  getContent().catch(error => {
    $("#sync-status").textContent = "No se pudo cargar el catálogo. Revisá la conexión.";
    console.error("[Borealis] Error de contenido:", error);
  });
})();