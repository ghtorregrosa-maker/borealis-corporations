# Checklist — Borealis GitHub Pages

## Contenido y paridad
- [x] Inicio y presentación corporativa
- [x] Servicios y tecnología
- [x] Aplicaciones y disponibilidad
- [x] Sitios publicados
- [x] Estado honesto de proyectos sin enlaces verificables
- [x] Ecosistema Musical
- [x] Contacto y canales sociales
- [x] CTA a LOADOUT
- [ ] Añadir información institucional o países solo cuando Render los publique

## Diseño y accesibilidad
- [x] Responsive con breakpoints móvil/tablet/escritorio
- [x] Navegación móvil y ancla de salto al contenido
- [x] Tema claro/oscuro
- [x] Ruta Estelar con tres órbitas independientes
- [x] `prefers-reduced-motion`
- [x] Workflow Playwright configurado para validar 375×812 y 1440×900 tras publicar
- [x] Playwright PASS real en 375×812 y 1440×900, sin overflow horizontal

## Contacto
- [x] Correo: borealismakeprograms@gmail.com
- [x] WhatsApp como enlace directo sin número visible
- [x] Instagram: borealis.corporations
- [x] CTA abre el formulario real alojado en Render
- [x] Inspección del formulario sin enviar mensajes reales
- [ ] Envío válido de prueba (requiere autorización para generar un correo real)

## Ruta Estelar
- [x] Repositorio verificado
- [x] Enlace al repositorio público
- [x] Tres naves y velocidades independientes
- [x] Sistemas de armamento y habilidades de Pip según Render
- [x] Sin enlace de descarga inventado

## Automatización y QA
- [x] API pública versionada
- [x] Snapshot local de respaldo
- [x] Workflow de sincronización cada seis horas
- [x] CI con sintaxis JavaScript y pruebas runtime
- [x] Detección de contenido sensible en el snapshot
- [x] CI y despliegue Pages de la integración de paridad completados
- [x] CI del test browser completado
- [x] Despliegue Pages completado
- [x] Playwright móvil y escritorio completado


## Refresh visual — PUBLICADO
- [x] Neural 3D de Render portado con Three.js 0.186.1.
- [x] Núcleo, partículas, enlaces, luces y anillos 3D equivalentes al componente Render.
- [x] Seis módulos de capacidades en el hero.
- [x] Identidad premium azul/cian aplicada a toda la página.
- [x] Tres naves SVG detalladas y diferenciadas; 27 paths.
- [x] Órbitas 22s/16s/12s y sentido inverso central conservados.
- [x] Fallback WebGL, pausa por pestaña oculta y reduced motion.
- [x] Chromium PASS a 375×812 y 1440×900.
- [x] NeuralReady=true y Three.js 0.186.1 en ambos viewports.
- [x] Sin overflow, sin errores JS.

## Escenarios evolutivos Ruta Estelar
- [x] Cinco fondos ambientales del kit incorporados y separados por mundo.
- [x] Seis planetas individuales importados desde el kit.
- [x] Secuencia de escenas activada después del hero.
- [x] Progresión ligada a las secciones de la página.
- [x] Capa fija detrás del contenido, con dos frames y fundido cruzado.
- [x] Imágenes y naves no interceptan clics.
- [x] Soporte para `prefers-reduced-motion`.
- [x] Prueba browser local: fondos cargan, cambia de planeta, sin overflow ni errores JS.
- [ ] Verificación final post-deploy en GitHub Pages.
