# Borealis Kiosk AI — Demo comercial

Prototipo estático para demostrar un kiosco con catálogo general y una columna de panchería.

## Ejecutar

Desde la raíz del repositorio:

\`\`\`bash
python3 -m http.server 8000
\`\`\`

Abrir \`http://localhost:8000/demos/kiosk-ai/\`.

## Catálogo del cliente

- Catálogo general del kiosco a la izquierda.
- Columna independiente de **Panchería** a la derecha en escritorio.
- Búsqueda independiente para cada catálogo.
- Hamburguesas, panchos, lomitos, minutas, papas fritas y sandwiches de muestra.
- Personalización desplegable dentro de cada comida.
- Ingredientes incluidos por defecto que el comprador puede quitar.
- Aderezos clásicos que el comprador puede agregar: mayonesa, ketchup, mostaza, salsa golf, barbacoa, chimichurri, picante, cheddar, alioli y salsa criolla.
- Extras opcionales con precio adicional.
- Carrito unificado con detalle de ingredientes, aderezos y extras por unidad.

## Panel del comercio

- Alta, edición y eliminación de productos generales y comidas.
- Precio, disponibilidad y stock.
- Carga de imágenes JPG, PNG o WEBP; el navegador las reduce antes de guardarlas.
- Configuración de ingredientes base, aderezos disponibles y extras con precio por producto.
- Gestión del estado de pedidos.
- Restauración de stock al cancelar un pedido y validación al reactivarlo.

## Límites de esta demostración

- Los productos e importes iniciales son ficticios.
- Los cambios y fotos se guardan solamente en el almacenamiento local del navegador.
- No hay backend, autenticación ni datos sincronizados entre dispositivos.
- No se conecta a WhatsApp, POS ni bases de datos de terceros.
- La carga de imágenes en esta demo no equivale a almacenamiento remoto multiusuario.

## Próxima fase de producto

1. Backend multiempresa, autenticación y aislamiento por comercio.
2. API de productos y pedidos con transacciones para evitar sobreventa.
3. Almacenamiento de imágenes por comercio.
4. Adaptadores de inventario para POS con API documentada.
5. Conector local seguro para sistemas compatibles.
6. WhatsApp Business Cloud API, webhooks oficiales, auditoría y backups.

**No instalar en un comercio real ni procesar pedidos reales con este prototipo.**