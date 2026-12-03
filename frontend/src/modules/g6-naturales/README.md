# Frontend G6 · Productos Naturales

Se monta en `/productos-naturales/*` (lo registra `src/App.jsx` del núcleo). Carpeta exclusiva del Grupo 6.

```
index.jsx                      rutas del módulo
pages/Inicio.jsx               portada, búsqueda, categorías y catálogo (usa CatalogoGrid/ProductoCard del núcleo)
pages/Producto.jsx             ficha: fotos, ingredientes, advertencias, carrito (CartContext del núcleo)
pages/panel/PanelProductos.jsx lista del panel (solo admin_g6 o superadmin)
pages/panel/ProductoForm.jsx   alta/edición, fotos, disponibilidad y revisión
components/AgenteConsultas.jsx asistente: preguntas frecuentes + derivación a especialistas por WhatsApp
components/TarjetaProducto.jsx    tarjeta propia: la foto y el nombre abren la ficha (la del núcleo solo agrega al carrito)
components/GrillaProductos.jsx    grilla con estados de carga/error/vacío
components/TamanoLetra.jsx        botones A− A A+ (zoom del módulo, se recuerda)
components/PanelGuard.jsx      sin sesión abre el modal de acceso del portal (no hay login propio)
services/g6.js                 llamadas a /api/g6/... con el cliente HTTP del núcleo
```
Pedido: el carrito del núcleo agrupa por emprendedor y envía el pedido por WhatsApp (`/api/core/pedidos/whatsapp`).

Mejoras de accesibilidad para adultos mayores: **tamaño de letra** (A− A A+), **«Escuchar este producto»** (lectura en voz alta del navegador),
**ordenar** por precio o nombre, **compartir por WhatsApp**, **productos relacionados** y, en el panel, **resumen** con por revisar, agotados y stock bajo.
Todo vive en esta carpeta; no se modificó nada del núcleo.
