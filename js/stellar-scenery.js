(() => {
  "use strict";

  const layer = document.getElementById("stellar-scenery");
  const hero = document.getElementById("inicio");
  if (!layer || !hero) return;

  const frames = Array.from(layer.querySelectorAll("[data-scenery-frame]"));
  if (frames.length !== 2) return;

  const scenes = [
    { world: "world-01.png", planet: "planet-01.png" },
    { world: "world-02.png", planet: "planet-02.png" },
    { world: "world-03.png", planet: "planet-03.png" },
    { world: "world-04.png", planet: "planet-04.png" },
    { world: "world-05.png", planet: "planet-05.png" },
    { world: "world-05.png", planet: "planet-06.png" }
  ].map(scene => ({
    world: "assets/stellar/worlds/" + scene.world,
    planet: "assets/stellar/planets/" + scene.planet
  }));

  // Each page section advances the visible world without adding content blocks.
  const progression = [
    ["servicios", 0],
    ["tecnologia", 1],
    ["apps", 2],
    ["websites", 3],
    ["proyectos", 4],
    ["ruta-estelar", 5],
    ["musica", 5],
    ["contacto", 5]
  ].map(([id, scene]) => ({ element: document.getElementById(id), scene }))
    .filter(item => item.element);

  const imageCache = new Map();
  let activeFrame = 0;
  let currentScene = 0;
  let requestVersion = 0;
  let scheduledFrame = 0;

  function preload(url) {
    if (imageCache.has(url)) return imageCache.get(url);
    const task = new Promise(resolve => {
      const image = new Image();
      const finish = () => resolve(url);
      image.addEventListener("load", finish, { once: true });
      image.addEventListener("error", finish, { once: true });
      image.src = url;
      if (image.complete) finish();
    });
    imageCache.set(url, task);
    return task;
  }

  async function showScene(index) {
    if (index === currentScene) return;
    const version = ++requestVersion;
    const scene = scenes[index];
    if (!scene) return;

    await Promise.all([preload(scene.world), preload(scene.planet)]);
    if (version !== requestVersion) return;

    const nextFrame = 1 - activeFrame;
    const target = frames[nextFrame];
    const landscapes = target.querySelectorAll(".stellar-scenery__world");
    const planet = target.querySelector(".stellar-scenery__planet");
    landscapes.forEach(landscape => {
      landscape.src = scene.world;
    });
    if (planet) planet.src = scene.planet;
    target.dataset.sceneIndex = String(index);

    // Force the next frame to paint before its opacity is raised.
    void target.offsetWidth;
    target.classList.add("is-active");
    frames[activeFrame].classList.remove("is-active");
    activeFrame = nextFrame;
    currentScene = index;
    layer.dataset.sceneIndex = String(index);
  }

  function update() {
    scheduledFrame = 0;
    const headerHeight = window.matchMedia("(max-width: 760px)").matches ? 68 : 78;
    const heroFinished = hero.getBoundingClientRect().bottom <= headerHeight + 36;
    layer.classList.toggle("is-visible", heroFinished);
    if (!heroFinished) {
      layer.dataset.sceneIndex = "0";
      return;
    }

    const activeLine = window.innerHeight * 0.46;
    let sceneIndex = 0;
    for (const item of progression) {
      if (item.element.getBoundingClientRect().top <= activeLine) {
        sceneIndex = item.scene;
      } else {
        break;
      }
    }

    const scrollRange = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.max(0, Math.min(1, window.scrollY / scrollRange));
    const drift = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : Math.sin(progress * Math.PI * 2) * 13;
    layer.style.setProperty("--scenery-shift", drift.toFixed(1) + "px");
    void showScene(sceneIndex);
  }

  function scheduleUpdate() {
    if (scheduledFrame) return;
    scheduledFrame = window.requestAnimationFrame(update);
  }

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) scheduleUpdate();
  });

  // The first scene is supplied in the HTML; all later scenes are loaded on demand.
  currentScene = 0;
  layer.dataset.sceneIndex = "0";
  scheduleUpdate();
})();