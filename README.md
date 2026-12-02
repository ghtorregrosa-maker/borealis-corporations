# Borealis Corporation — GitHub Pages

Sitio corporativo estático de Borealis Corporation, publicado en GitHub Pages. Render es la fuente de verdad del contenido público; GitHub conserva la identidad visual propia, la animación neural y la escena orbital de Ruta Estelar.

## URLs

- **GitHub Pages:** https://ghtorregrosa-maker.github.io/borealis-corporations/
- **Render (referencia):** https://borealis-corporation.onrender.com/
- **Ruta Estelar (repositorio):** https://github.com/ghtorregrosa-maker/ruta-estelar

## Arquitectura y contenido

- Frontend estático HTML, CSS y JavaScript; no necesita servidor ni build.
- Contrato público: `GET https://borealis-corporation.onrender.com/api/public-site`, esquema `schemaVersion: 1`.
- El sitio intenta cargar el contrato en vivo y utiliza `content/site-content.v1.json` como respaldo si Render no responde.
- Las tarjetas se crean con `textContent` y nodos DOM; los enlaces externos se aceptan solo por HTTPS.
- Las secciones públicas cubren servicios, tecnología, apps, sitios publicados, proyectos, Ruta Estelar, Ecosistema Musical y contacto.
- Proyectos: si Render no ofrece enlaces públicos verificables, se muestra esa situación sin inventar clientes o trabajos.
- Quiénes somos y países de operación no se agregan como afirmaciones independientes mientras no estén publicados en la fuente Render.

## Contacto y formularios

- Correo: `borealismakeprograms@gmail.com`.
- WhatsApp: acceso directo al chat, sin exponer el número como texto.
- Instagram: https://www.instagram.com/borealis.corporations/
- El formulario real permanece en Render y el botón de GitHub Pages abre el formulario oficial. Así se mantiene la validación, honeypot, limitación de solicitudes y entrega de correo del backend sin exponer credenciales ni simular envíos desde un frontend estático.

## Ruta Estelar y escenarios evolutivos

- Tres naves SVG atraviesan aleatoriamente el viewport en una capa decorativa detrás del contenido. No capturan clics ni tapan navegación o texto.
- Después del hero se activa una secuencia de fondos y planetas del `Ruta_Estelar_Image_Kit`. Los escenarios avanzan al entrar en Servicios, Tecnología, Apps, Sitios, Proyectos y Ruta Estelar.
- Se usan cinco fondos recortados de `fondos_escenarios.png` y los seis planetas individuales `planeta_01` a `planeta_06`. Cada escena distribuye el paisaje en dos planos horizontales (izquierda y centro) y reserva la derecha para el planeta; las láminas de transición con títulos no se usan como fondos para evitar duplicar texto en pantalla.
- La capa permanece fija y translúcida mientras se navega por el sitio, debajo de secciones, tarjetas y enlaces; cambia de mundo con fundidos cruzados de dos capas. Las superficies principales se mantienen más transparentes para que se perciba el ecosistema sin perder contraste de lectura.
- El movimiento decorativo respeta `prefers-reduced-motion`; las escenas se siguen pudiendo recorrer sin animaciones.
- El enlace apunta al repositorio público verificado. No se publica un APK ni una versión de descarga sin un artefacto público verificable.

## Responsive browser QA

Después de cada publicación de GitHub Pages, el workflow `.github/workflows/pages-responsive.yml` abre el sitio real con Chromium y prueba 375×812 y 1440×900, menú móvil, overflow horizontal, enlaces, naves, armas y `prefers-reduced-motion`. Playwright se instala temporalmente en CI; no es una dependencia de runtime ni modifica `package-lock.json`.

## Sincronización y mantenimiento

- `.github/workflows/sync-render-snapshot.yml` consulta el contrato público cada seis horas y también admite ejecución manual.
- El workflow valida el esquema, campos esenciales, colecciones y marcadores de secretos antes de actualizar el snapshot.
- `.github/workflows/site-ci.yml` comprueba sintaxis JavaScript y ejecuta pruebas estáticas y de runtime.
- La sincronización automática actualiza solo el JSON público; no descarga repositorios, archivos privados, bases de datos ni configuraciones de Render.

## Desarrollo y pruebas

Requiere Node.js 22 o superior.

```bash
npm ci
npm test
npm run serve
```

Abrí http://localhost:8000.

## Publicación

GitHub Pages publica desde la rama `main`, carpeta raíz. No hay paso de compilación ni servicios pagos. Los cambios de frontend se integran después de superar `Site CI`.

## Seguridad

- No guardar tokens, claves API, contraseñas ni variables privadas en el repositorio.
- No se incluye `.env`, panel administrativo ni operaciones de escritura.
- El contrato remoto contiene únicamente datos públicos.
- Los enlaces externos usan HTTPS y `noopener noreferrer`.
- La animación respeta `prefers-reduced-motion`.


## Identidad visual y neural 3D

- El hero adopta la composición de Render: marca y mensaje editorial a la izquierda, núcleo neuronal 3D a la derecha y seis módulos de capacidades alrededor.
- `js/neural-network.js` adapta el componente `NeuralNetwork3D` de Render sin React, conservando geometría, materiales físicos, luces, partículas, conexiones, tres anillos y respuesta al puntero.
- Se utiliza exactamente Three.js `0.186.1`, la misma versión declarada por el proyecto Render. Se carga desde jsDelivr con versión fijada.
- `css/visual-refresh.css` define la identidad premium azul/cian, tipografía, ritmo editorial, superficies y responsive de todo el sitio.
- Ruta Estelar mantiene las tres órbitas (22s, 16s y 12s) y usa tres naves SVG originales, con fuselaje, alas, cabina y propulsores diferenciados.
- El neural usa un fallback visual si WebGL no está disponible y se detiene al ocultarse la pestaña; respeta `prefers-reduced-motion`.