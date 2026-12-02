# ROADMAP — GitHub Pages / Render

**Objetivo:** mantener GitHub Pages como versión estática pública del contenido y las funciones visibles de Render, sin perder la identidad visual propia.

**Fuente de verdad:** https://borealis-corporation.onrender.com  
**Contrato:** GET /api/public-site · schemaVersion 1  
**Destino:** https://ghtorregrosa-maker.github.io/borealis-corporations/  
**Rama:** main

## Estado

La sincronización remota y el fallback local están implementados. El sitio publicado ya fue inspeccionado en navegador después de corregir un error de sintaxis JavaScript que impedía el render de las tarjetas.

## Fases y estado

### 1. Comparación y contenido
- [x] Comparar el contenido público de Render con las secciones de GitHub Pages.
- [x] Sincronizar servicios, tecnología, apps, sitios publicados y Ecosistema Musical.
- [x] Mantener un estado honesto para proyectos sin enlaces públicos verificables.
- [x] Mantener los canales públicos de contacto.
- [x] No inventar una sección institucional o países de operación que no figuran en Render.
- [ ] Revisar el contenido cuando Render cambie el contrato o incorpore nuevas secciones.

### 2. Experiencia y accesibilidad
- [x] Mantener identidad visual propia de GitHub Pages.
- [x] Mantener diseño responsive y menú móvil.
- [x] Mantener tema claro/oscuro.
- [x] Mantener animación neural y tres naves orbitales en Ruta Estelar.
- [x] Respetar `prefers-reduced-motion`.
- [x] Incorporar el detalle de armamento y habilidades publicado por Render.
- [x] Añadir comprobación automática real con Chromium a 375×812 y 1440×900 después de cada deploy.
- [x] Confirmar la primera ejecución del workflow responsive post-deploy: PASS.

### 3. Contacto y formularios
- [x] Email, WhatsApp e Instagram con enlaces públicos verificados.
- [x] CTA de contacto conectado al formulario real de Render.
- [x] Formulario de Render inspeccionado sin enviar mensajes reales: campos obligatorios, tipo email y honeypot.
- [x] Backend Render valida nombre, email y mensaje, limita el tamaño de la solicitud y aplica rate limiting.
- [x] No simular envíos ni exponer claves de Resend.
- [ ] No se ejecutó un envío válido de prueba para evitar generar un correo real.

### 4. Ruta Estelar
- [x] Verificar el repositorio público antes de añadir el enlace.
- [x] Enlazar https://github.com/ghtorregrosa-maker/ruta-estelar.
- [x] Mantener tres naves, órbitas y velocidades independientes.
- [x] No inventar enlaces de descarga o versiones de APK.

### 5. Automatización y seguridad
- [x] Contrato público Render con versión de esquema.
- [x] Snapshot JSON local como fallback.
- [x] GitHub Actions programado cada seis horas y manual.
- [x] Validación del esquema y detección de marcadores sensibles.
- [x] Pruebas estáticas y runtime con jsdom.
- [ ] Verificar el resultado de la sincronización programada después del siguiente ciclo.

### 6. Publicación
- [x] GitHub Pages habilitado desde main / raíz.
- [x] Publicación previa inspeccionada en navegador: 22 tarjetas, contenido Render sincronizado y enlaces de contacto correctos.
- [x] Confirmar el resultado del workflow `Pages responsive browser QA` para 375×812 y 1440×900: PASS.
- [x] Confirmar el SHA publicado y el estado final de Site CI, Pages deploy y Playwright.

## Decisiones técnicas

1. Render publica datos estructurados en `/api/public-site`; el frontend Pages intenta consumirlos directamente.
2. El snapshot local garantiza continuidad si Render no está disponible.
3. El formulario real se mantiene en Render. GitHub Pages solo enlaza a él; no se usa un proxy inseguro ni se simula un envío.
4. La página no publica clientes, resultados, países de operación ni proyectos privados que no estén documentados públicamente.
5. Ruta Estelar enlaza al repositorio del juego, pero no anuncia una descarga hasta disponer de un artefacto público verificable.

## Evidencia conocida

- Pruebas GitHub Actions de runtime: PASS después de corregir el salto de línea malformado en `js/main.js`.
- Inspección del sitio publicado: 8 servicios, 5 capacidades tecnológicas, 5 apps, 2 sitios y 2 bloques musicales; sincronización confirmada desde Render.
- Inspección del formulario Render: no se envió ningún mensaje real.
- Playwright PASS en el sitio publicado (commit `04022608`): 375×812 con document/body width 375; 1440×900 con document/body width 1440; cero overflow horizontal.
- Menú móvil abre y cierra correctamente; escritorio muestra navegación inline; 8 servicios, 5 capacidades, 5 apps, 2 sitios, 2 bloques musicales, 3 naves y 3 armas.
- `prefers-reduced-motion` desactiva la animación orbital (`animationName: none`); cero errores JavaScript no capturados.
- GitHub Actions: Site CI PASS, pages build and deployment PASS, Pages responsive browser QA PASS.


## Refresh de identidad visual — PUBLICADO

- [x] Port estático de `NeuralNetwork3D` de Render, sin React, fijado a Three.js 0.186.1.
- [x] Núcleo icosaédrico físico, wireframe, iluminación, halo, partículas, conexiones y tres anillos 3D.
- [x] Hero de dos columnas con seis módulos flotantes (IA, Cloud, Software, Datos, Automatización y Ciberseguridad).
- [x] Nueva dirección visual premium azul/cian aplicada a navbar, hero, secciones, tarjetas, servicios, productos, Ruta Estelar, contacto y footer.
- [x] Tres cazas SVG originales con fuselaje, alas, cabina y propulsores; 27 trazados SVG en total.
- [x] Órbitas originales conservadas: 22s, 16s y 12s; sentido inverso de la órbita central.
- [x] Fallback visual si WebGL no está disponible; render en pausa cuando la pestaña se oculta.
- [x] Respeto de `prefers-reduced-motion`.

### Verificación publicada (commit `9211eb84`)

- [x] Site CI: PASS — 35 comprobaciones estáticas + 19 de runtime.
- [x] GitHub Pages build and deployment: PASS.
- [x] Playwright contra la URL pública: PASS en 375×812 y 1440×900.
- [x] Neural WebGL montado: Three.js 0.186.1; canvas 357×470 en móvil y 722×650 en escritorio.
- [x] Seis paneles de capacidades, tres naves, tres órbitas y enlaces verificados.
- [x] Cero overflow horizontal: document/body 375px en móvil y 1440px en escritorio.
- [x] Cero errores JavaScript no capturados.
