const facturas = [
  {
    id: 1,
    numero: "001-001-000000001",
    fechaEmision: "08/12/2026",
    ambiente: "PRUEBAS",
    tipoEmision: "NORMAL",
    empresa: {
      nombre: "TECNO STORE",
      razonSocial: "Comercial Demostración S.A.",
      ruc: "0000000000001",
      direccion: "Av. Cevallos y Mera, Ambato - Ecuador",
      telefono: "032 800 000",
      obligadoContabilidad: "SÍ"
    },
    cliente: {
      nombre: "Juan Pérez",
      identificacion: "0000000001",
      direccion: "Ambato",
      telefono: "0000000001",
      correo: "juan@ejemplo.com"
    },
    items: [
      { codigo: "P001", descripcion: "Laptop Lenovo", cantidad: 1, precioUnitario: 650.00, descuento: 0.00, gravaIva: true },
      { codigo: "P002", descripcion: "Mouse inalámbrico", cantidad: 2, precioUnitario: 15.00, descuento: 0.00, gravaIva: true },
      { codigo: "P003", descripcion: "Teclado USB", cantidad: 1, precioUnitario: 25.00, descuento: 0.00, gravaIva: true }
    ],
    propina: 0.00,
    formaPago: "Transferencia bancaria",
    plazo: "0 días"
  },
  {
    id: 2,
    numero: "001-001-000000002",
    fechaEmision: "08/12/2026",
    ambiente: "PRUEBAS",
    tipoEmision: "NORMAL",
    empresa: {
      nombre: "TECNO STORE",
      razonSocial: "Comercial Demostración S.A.",
      ruc: "0000000000001",
      direccion: "Av. Cevallos y Mera, Ambato - Ecuador",
      telefono: "032 800 000",
      obligadoContabilidad: "SÍ"
    },
    cliente: {
      nombre: "Carlos Sánchez",
      identificacion: "0604112233",
      direccion: "Riobamba",
      telefono: "0990001122",
      correo: "carlos@ejemplo.com"
    },
    items: [
      { codigo: "P004", descripcion: "Monitor LED 24\"", cantidad: 1, precioUnitario: 180.00, descuento: 10.00, gravaIva: true },
      { codigo: "P005", descripcion: "Cable HDMI 2.0", cantidad: 2, precioUnitario: 8.00, descuento: 0.00, gravaIva: true }
    ],
    propina: 0.00,
    formaPago: "Efectivo",
    plazo: "0 días"
  }
];

const TARIFA_IVA = 0.15;
let facturaSeleccionadaId = facturas[0].id;

function money(valor) {
  return `$${Number(valor).toFixed(2)}`;
}

function calcularTotalesFactura(factura) {
  let subtotalIva15 = 0;
  let subtotalIva0 = 0;
  let descuentoTotal = 0;

  const detallesCalculados = factura.items.map((item) => {
    const bruto = item.cantidad * item.precioUnitario;
    const desc = item.descuento || 0;
    const subtotalLinea = Math.max(bruto - desc, 0);

    descuentoTotal += desc;
    if (item.gravaIva) {
      subtotalIva15 += subtotalLinea;
    } else {
      subtotalIva0 += subtotalLinea;
    }

    return {
      ...item,
      descuento: desc,
      subtotalLinea
    };
  });

  const subtotalSinImpuestos = subtotalIva15 + subtotalIva0;
  const iva15 = subtotalIva15 * TARIFA_IVA;
  const propina = factura.propina || 0;
  const valorTotal = subtotalSinImpuestos + iva15 + propina;

  return {
    detallesCalculados,
    subtotalIva15,
    subtotalIva0,
    subtotalSinImpuestos,
    descuentoTotal,
    iva15,
    propina,
    valorTotal
  };
}

function generarHtmlFactura(factura, calc) {
  const filasItems = calc.detallesCalculados
    .map(
      (item) => `
      <tr>
        <td>${item.codigo}</td>
        <td>${item.descripcion}</td>
        <td class="text-right">${item.cantidad}</td>
        <td class="text-right">${money(item.precioUnitario)}</td>
        <td class="text-right">${money(item.descuento)}</td>
        <td class="text-right">${money(item.subtotalLinea)}</td>
      </tr>
    `
    )
    .join("");

  return `
    <div class="cabecera-grid">
      <div class="box-borde">
        <div class="titulo-factura">${factura.empresa.nombre}</div>
        <div><strong>${factura.empresa.razonSocial}</strong></div>
        <div>Dirección: ${factura.empresa.direccion}</div>
        <div>Teléfono: ${factura.empresa.telefono}</div>
        <div>Obligado a llevar contabilidad: ${factura.empresa.obligadoContabilidad}</div>
      </div>

      <div class="box-borde">
        <div class="titulo-factura">FACTURA</div>
        <div><strong>RUC:</strong> ${factura.empresa.ruc}</div>
        <div><strong>Nro:</strong> ${factura.numero}</div>
        <div><strong>Emisión:</strong> ${factura.fechaEmision}</div>
        <div><strong>Ambiente:</strong> ${factura.ambiente}</div>
        <div><strong>Tipo de emisión:</strong> ${factura.tipoEmision}</div>
      </div>
    </div>

    <div class="seccion-titulo">Datos del cliente</div>
    <div class="box-borde" style="border-top: none; border-radius: 0 0 4px 4px;">
      <div><strong>Cliente:</strong> ${factura.cliente.nombre} &nbsp;|&nbsp; <strong>Identificación:</strong> ${factura.cliente.identificacion}</div>
      <div><strong>Dirección:</strong> ${factura.cliente.direccion} &nbsp;|&nbsp; <strong>Teléfono:</strong> ${factura.cliente.telefono}</div>
      <div><strong>Correo:</strong> ${factura.cliente.correo}</div>
    </div>

    <div class="seccion-titulo">Detalle de factura</div>
    <table>
      <thead>
        <tr>
          <th>Código</th>
          <th>Descripción</th>
          <th class="text-right">Cantidad</th>
          <th class="text-right">Precio unitario</th>
          <th class="text-right">Descuento</th>
          <th class="text-right">Subtotal</th>
        </tr>
      </thead>
      <tbody>
        ${filasItems}
      </tbody>
    </table>

    <div class="inferior-grid">
      <div>
        <div class="seccion-titulo">Forma de pago</div>
        <table>
          <thead>
            <tr>
              <th>Forma de pago</th>
              <th class="text-right">Valor</th>
              <th class="text-right">Plazo</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>${factura.formaPago}</td>
              <td class="text-right">${money(calc.valorTotal)}</td>
              <td class="text-right">${factura.plazo}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <table class="tabla-totales">
        <tbody>
          <tr>
            <td>Subtotal IVA 15%</td>
            <td class="text-right">${money(calc.subtotalIva15)}</td>
          </tr>
          <tr>
            <td>Subtotal IVA 0%</td>
            <td class="text-right">${money(calc.subtotalIva0)}</td>
          </tr>
          <tr>
            <td>Subtotal sin impuestos</td>
            <td class="text-right">${money(calc.subtotalSinImpuestos)}</td>
          </tr>
          <tr>
            <td>Descuento</td>
            <td class="text-right">${money(calc.descuentoTotal)}</td>
          </tr>
          <tr>
            <td>IVA 15%</td>
            <td class="text-right">${money(calc.iva15)}</td>
          </tr>
          <tr>
            <td>Propina</td>
            <td class="text-right">${money(calc.propina)}</td>
          </tr>
          <tr class="fila-total">
            <td>VALOR TOTAL</td>
            <td class="text-right">${money(calc.valorTotal)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `;
}

function renderizarListaFacturas() {
  const ul = document.getElementById("listaFacturas");
  ul.innerHTML = "";

  facturas.forEach((fac) => {
    const li = document.createElement("li");
    li.className = `factura-item ${fac.id === facturaSeleccionadaId ? "activa" : ""}`;
    li.innerHTML = `<div><strong>#${fac.id}</strong> - ${fac.numero}</div><div>${fac.cliente.nombre}</div>`;
    li.addEventListener("click", () => {
      facturaSeleccionadaId = fac.id;
      renderizarTodo();
    });
    ul.appendChild(li);
  });
}

function renderizarTodo() {
  renderizarListaFacturas();
  const factura = facturas.find((f) => f.id === facturaSeleccionadaId) || facturas[0];
  const calc = calcularTotalesFactura(factura);
  document.getElementById("contenedorReporte").innerHTML = generarHtmlFactura(factura, calc);
  console.log("Reporte de factura generado:", { factura, calc });
}

document.addEventListener("DOMContentLoaded", () => {
  renderizarTodo();
  document.getElementById("btnImprimir").addEventListener("click", () => {
    window.print();
  });
});
