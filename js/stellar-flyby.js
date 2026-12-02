(() => {
  "use strict";

  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const compact = window.matchMedia("(max-width: 680px)").matches;
  const maxActive = compact ? 1 : 2;
  const active = new Map();
  let layer = null;
  let timer = 0;
  let mounted = false;

  const random = (min, max) => min + Math.random() * (max - min);
  const choose = values => values[Math.floor(Math.random() * values.length)];

  function pointOnEdge(edge, width, height, padding) {
    if (edge === "top") return { x: random(-padding, width + padding), y: -padding };
    if (edge === "right") return { x: width + padding, y: random(-padding, height + padding) };
    if (edge === "bottom") return { x: random(-padding, width + padding), y: height + padding };
    return { x: -padding, y: random(-padding, height + padding) };
  }

  function schedule(delay) {
    window.clearTimeout(timer);
    if (!layer || document.hidden || motionPreference.matches) return;
    timer = window.setTimeout(() => {
      spawn();
      schedule(random(2600, 5400));
    }, delay);
  }

  function spawn() {
    if (!layer || document.hidden || motionPreference.matches || active.size >= maxActive) return;
    const templates = Array.from(document.querySelectorAll("#ruta-estelar .stellar-stage .ship svg"));
    if (!templates.length) return;

    const source = choose(templates);
    const ship = document.createElement("span");
    ship.className = "stellar-flyby-ship";
    ship.setAttribute("aria-hidden", "true");

    const svg = source.cloneNode(true);
    svg.setAttribute("aria-hidden", "true");
    svg.removeAttribute("role");
    ship.appendChild(svg);

    const size = compact ? random(31, 52) : random(42, 76);
    ship.style.width = size + "px";
    ship.style.height = size + "px";
    layer.appendChild(ship);

    const width = Math.max(window.innerWidth, 320);
    const height = Math.max(window.innerHeight, 480);
    const padding = size + 28;
    const edges = ["top", "right", "bottom", "left"];
    const startIndex = Math.floor(Math.random() * edges.length);
    let endIndex = (startIndex + 1 + Math.floor(Math.random() * 3)) % edges.length;
    const start = pointOnEdge(edges[startIndex], width, height, padding);
    const end = pointOnEdge(edges[endIndex], width, height, padding);
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const distance = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx) * 180 / Math.PI + 90;
    const scale = random(0.84, 1.12);
    const opacity = random(0.17, 0.27);
    const speed = compact ? random(76, 126) : random(105, 178);
    const duration = Math.max(5800, Math.min(18000, distance / speed * 1000));
    const transform = (x, y, factor) =>
      "translate3d(" + x + "px," + y + "px,0) rotate(" + angle + "deg) scale(" + factor + ")";

    const animation = ship.animate([
      { transform: transform(start.x, start.y, scale * 0.88), opacity: 0 },
      { transform: transform(start.x + dx * 0.18, start.y + dy * 0.18, scale), opacity, offset: 0.18 },
      { transform: transform(start.x + dx * 0.82, start.y + dy * 0.82, scale), opacity, offset: 0.82 },
      { transform: transform(end.x, end.y, scale * 0.94), opacity: 0 }
    ], { duration, easing: "linear", fill: "forwards" });

    active.set(ship, animation);
    const removeShip = () => {
      active.delete(ship);
      ship.remove();
    };
    animation.addEventListener("finish", removeShip, { once: true });
    animation.addEventListener("cancel", removeShip, { once: true });
  }

  function mount() {
    if (mounted || motionPreference.matches) return;
    const templates = document.querySelectorAll("#ruta-estelar .stellar-stage .ship svg");
    if (!templates.length) return;

    layer = document.createElement("div");
    layer.id = "stellar-flyby-layer";
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);
    mounted = true;
    schedule(850);
  }

  function unmount() {
    window.clearTimeout(timer);
    active.forEach((animation, ship) => {
      animation.cancel();
      ship.remove();
    });
    active.clear();
    if (layer) layer.remove();
    layer = null;
    mounted = false;
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) window.clearTimeout(timer);
    else schedule(random(500, 1400));
  });

  if (typeof motionPreference.addEventListener === "function") {
    motionPreference.addEventListener("change", event => {
      if (event.matches) unmount();
      else mount();
    });
  }

  window.addEventListener("pagehide", unmount, { once: true });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
  } else {
    mount();
  }
})();