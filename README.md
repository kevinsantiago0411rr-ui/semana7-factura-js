# Semana 7 - Reporte de Facturación con JavaScript

Proyecto de la **Semana 7** desarrollado con **JavaScript**, **HTML5** y **CSS3** en la carpeta `semana 7 programa con javascript`.

## Funcionalidades incluidas
- **Agregar nueva factura:** crea facturas con número, fecha, ambiente, tipo de emisión, datos de empresa, datos de cliente, ítems dinámicos, forma de pago, plazo y propina.
- **Modificar datos de facturación:** edita la factura seleccionada en tiempo real y recalcula automáticamente subtotales, descuentos, IVA (15%), propina y total.
- **Persistencia local:** guarda las facturas creadas y modificadas en `localStorage` (con botón para restaurar los datos de ejemplo).
- **Reporte e impresión:** genera el comprobante en el DOM y permite imprimir o guardar en PDF con `window.print()` y `@media print`.

## Estructura del repositorio
- `README.md`: documentación del proyecto y pasos realizados.
- `semana 7 programa con javascript/index.html`: interfaz del visor de facturas, formulario de creación/edición, listado lateral y botón de impresión.
- `semana 7 programa con javascript/styles.css`: estilos responsivos, formulario de edición y regla `@media print`.
- `semana 7 programa con javascript/reporte.js`: lógica de facturación, alta y edición de facturas, cálculo de IVA (15%), persistencia en `localStorage`, renderizado del DOM y llamada a `window.print()`.

## Pasos realizados (Terminal de VS Code / macOS)
1. Se creó el repositorio `semana7-factura-js` en GitHub y el directorio local `~/Proyectos/semana7-factura-js`.
2. Se creó la carpeta `semana 7 programa con javascript` con `index.html`, `styles.css` y `reporte.js` para generar el reporte de factura en JavaScript y habilitar su impresión.
3. Se incorporaron formularios para agregar nuevas facturas y modificar los datos de facturación existentes con persistencia en `localStorage`.
4. Se actualizó este `README.md` y se subieron los cambios a la rama `main` en `https://github.com/kevinsantiago0411rr-ui/semana7-factura-js`.

## Ejecución
Abre `semana 7 programa con javascript/index.html` en tu navegador (o ejecuta `open "semana 7 programa con javascript/index.html"` en macOS).
