# Changelog — Borealis GitHub Pages

## 2026-12-01

- Integrado el contenido público de Render mediante el contrato versionado `/api/public-site`.
- Corregido un salto de línea malformado en `js/main.js` que impedía ejecutar el render de tarjetas.
- Añadidas pruebas runtime con jsdom para Render, fallback, navegación, tema y enlaces.
- Añadida la sección Proyectos con estado vacío honesto cuando no existen enlaces públicos verificables.
- Ampliada Ruta Estelar con Dispersor, Láser perforante, Misiles buscadores y habilidades de Pip.
- Añadido enlace al repositorio público verificado de Ruta Estelar.
- Aclarado que el formulario real se abre en Render; no se simula el envío desde GitHub Pages.
- Actualizada la documentación y el checklist de publicación.

- Añadida auditoría post-deploy con Chromium/Playwright a 375×812 y 1440×900, sin dependencia de runtime.

- Validación real post-deploy PASS: 375×812 y 1440×900 sin overflow; menú móvil abre/cierra; tres naves y tres armas; `prefers-reduced-motion` y cero errores JS.

- Añadida comprobación runtime de las tres velocidades orbitales independientes de Ruta Estelar (22s, 16s y 12s) y del sentido inverso de la órbita central.


## 2026-12-01 — Premium visual refresh

- Neural 3D de Render con Three.js 0.186.1 y composición de seis servicios.
- Sistema visual premium azul/cian para hero, navegación, secciones, tarjetas, contacto y pie.
- Tres cazas espaciales SVG originales para Ruta Estelar; órbitas conservadas.
- Pruebas browser ampliadas para verificar WebGL, versión Three.js, naves y responsive.


## 2026-12-02 — Publicación del rediseño premium

- Publicado el neural 3D de Render (Three.js 0.186.1), con el mismo núcleo físico, wireframe, luces, partículas, conexiones y anillos.
- Hero ampliado con seis módulos de capacidades orbitando visualmente el neural.
- Sistema visual azul/cian y tipografía editorial aplicado a toda la web.
- Ruta Estelar renovada con tres naves SVG originales, 27 trazados en total; órbitas de 22s, 16s y 12s intactas.
- Site CI PASS: 35 checks estáticos y 19 runtime.
- Pages deploy PASS y Playwright post-deploy PASS: 375×812 y 1440×900, neural WebGL activo, cero overflow y cero errores JavaScript.
- Commit publicado: `9211eb84c61b07b82adc87757cc1e99ffddadcee`.

## 2026-12-02 — Refuerzo visual de los escenarios de Ruta Estelar

- Aumentada la presencia de los seis planetas y de los paisajes ambientales.
- Cada escena muestra dos planos del ecosistema del planeta (izquierda y centro), con el planeta destacado a la derecha.
- Reducida la opacidad de secciones alternas, tarjetas, panel de Ruta Estelar y contacto para dejar ver el fondo sin perder legibilidad.
- Ampliadas las pruebas estáticas y browser para verificar carga de ambos planos, visibilidad del planeta y composición responsive.

## 2026-12-01 — Escenarios evolutivos de Ruta Estelar

- Importados cinco fondos ambientales desde `Ruta_Estelar_Image_Kit/fondos_escenarios.png` y separados en recursos optimizados por mundo.
- Importados los seis planetas individuales del kit, sin usar las láminas con carteles como imágenes de fondo.
- Añadida una capa fija que se activa al salir del hero y evoluciona según la sección visible: Servicios → Tecnología → Apps → Sitios → Proyectos → Ruta Estelar.
- Los fondos y planetas se mezclan en segundo plano con dos capas de fundido cruzado; textos y tarjetas quedan por encima.
- Añadidas pruebas browser para carga de imágenes, cambio de planeta, capas, clics, responsive y movimiento reducido.
