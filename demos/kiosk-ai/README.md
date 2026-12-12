# Borealis Kiosk AI — Demo comercial

Prototipo estático para demostrar un flujo de catálogo, toma de pedidos e inventario de kiosco.

## Ejecutar

Desde la raíz del repositorio:

```bash
python3 -m http.server 8000
```

Abrir `http://localhost:8000/demos/kiosk-ai/`.

También se puede abrir `index.html` directamente, aunque se recomienda un servidor local.

## Funciones incluidas

- Catálogo con búsqueda y filtros.
- Carrito con control de cantidades.
- Validación de existencias antes de registrar un pedido.
- Captura de nombre, teléfono y modalidad de entrega.
- Panel de administración.
- Alta y edición de productos, precios y stock.
- Estados de pedido y reposición de stock al cancelar.
- Persistencia local mediante `localStorage`.

## Límites de esta demostración

- No tiene backend ni base de datos multiempresa.
- No se conecta a WhatsApp, POS ni bases de datos de terceros.
- No hay autenticación del panel.
- Los datos se guardan solamente en el navegador donde se ejecuta.
- Los importes y productos son ficticios y sirven exclusivamente para pruebas.

## Próxima fase de producto

1. Backend multiempresa y autenticación.
2. API de productos y pedidos con transacciones para evitar sobreventa.
3. Adaptadores de inventario para POS con API documentada.
4. Conector local seguro de solo lectura para sistemas compatibles.
5. WhatsApp Cloud API y webhooks oficiales.
6. Auditoría, backups y despliegue por comercio.

**No instalar en un comercio real ni procesar pedidos reales con este prototipo.**