# Borealis Corporation — Sitio público

Sitio estático HTML/CSS/JavaScript publicado con GitHub Pages. Refleja el ecosistema público de Borealis Corporation alojado en Render y conserva una presentación independiente con animación neural y Ruta Estelar.

## Arquitectura

- **Fuente de contenido:** `https://borealis-corporation.onrender.com` (Next.js).
- **Contrato público:** `GET /api/public-site`, versión 1, con CORS limitado al origen de GitHub Pages.
- **Respaldo estático:** `content/site-content.v1.json`, snapshot verificado del contenido público.
- **Frontend:** HTML, CSS y JavaScript estáticos; no requiere servidor ni build.
- Si Render está temporalmente indisponible o el contrato remoto falla, el sitio utiliza el snapshot local.
- El frontend solo inserta texto mediante `textContent`; no incluye credenciales ni datos privados.

## Sincronización

El sitio intenta cargar el contrato remoto al abrirse. El snapshot se mantiene para continuidad. Para refrescar manualmente el respaldo, exportá el contrato JSON de Render y reemplazá `content/site-content.v1.json` después de revisar que `schemaVersion` siga siendo 1.

## Desarrollo y pruebas

```bash
npm ci
npm test
npm run serve
```

Abrí `http://localhost:8000`.

## Publicación

GitHub Pages se publica desde la rama `main`, carpeta raíz. Los cambios deben superar el workflow `Site CI` antes de integrarse. No se requiere build ni servicio pago.

## Seguridad

- No guardar tokens, claves API ni secretos en el repositorio.
- El endpoint remoto solo expone contenido marcado como público por el servidor.
- La web estática no contiene panel administrativo ni operaciones de escritura.
- Los enlaces externos usan HTTPS y `noopener noreferrer`.
- La animación respeta `prefers-reduced-motion`.
