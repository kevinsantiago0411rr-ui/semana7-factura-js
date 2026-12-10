# Semana 7 - Reporte de Facturación con JavaScript

Proyecto de la **Semana 7** desarrollado con **JavaScript**, **HTML5** y **CSS3** en la carpeta `semana 7 programa con javascript`.

## Funcionalidades incluidas
- **Inicio vacío:** al entrar por primera vez, el sistema comienza sin ninguna factura registrada.
- **Numeración consecutiva:** cada nueva factura incrementa el correlativo real (`001`, `002`, `003`...), por lo que si se elimina por ejemplo la `002`, la siguiente factura generada será la `004`.
- **Agregar, modificar y eliminar facturas:** permite crear nuevas facturas, editar una factura existente y eliminar facturas hasta dejar el listado vacío si se desea.
- **Persistencia local:** guarda facturas y correlativo en `localStorage` (con opción para vaciar/reiniciar el estado).
- **Reporte e impresión:** renderiza el reporte y permite imprimir o guardar en PDF con `window.print()` y `@media print`.

## Estructura del repositorio
- `README.md`: documentación del proyecto y pasos realizados.
- `semana 7 programa con javascript/index.html`: interfaz del sistema, botones (+ Nueva factura, Editar actual, Eliminar factura), formulario y reporte.
- `semana 7 programa con javascript/styles.css`: estilos responsivos, formulario y regla `@media print`.
- `semana 7 programa con javascript/reporte.js`: lógica de alta, edición y eliminación, numeración consecutiva, cálculo de IVA (15%), `localStorage`, renderizado del DOM y `window.print()`.

## Pasos realizados (Terminal de VS Code / macOS)
1. Se creó el repositorio `semana7-factura-js` en GitHub y el directorio local `~/Proyectos/semana7-factura-js`.
2. Se creó la carpeta `semana 7 programa con javascript` con `index.html`, `styles.css` y `reporte.js` para generar el reporte de factura en JavaScript y habilitar su impresión.
3. Se agregaron las funciones para crear, modificar y eliminar facturas hasta quedar sin registros, con numeración consecutiva y persistencia en `localStorage`.
4. Se actualizó este `README.md` y se subieron los cambios a `main` en `https://github.com/kevinsantiago0411rr-ui/semana7-factura-js`.

## Ejecución
Abre `semana 7 programa con javascript/index.html` en tu navegador (o ejecuta `open "semana 7 programa con javascript/index.html"` en macOS).
