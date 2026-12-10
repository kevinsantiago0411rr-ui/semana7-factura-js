const STORAGE_KEY = "semana7_facturas_v1";
const TARIFA_IVA = 0.15;

const facturasIniciales = [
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

function cargarFacturas() {
  try {
    const guardadas = localStorage.getItem(STORAGE_KEY);
    if (guardadas) {
      const parsed = JSON.parse(guardadas);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn("No se pudo leer localStorage:", err);
  }
  return structuredClone(facturasIniciales);
}

function guardarFacturas() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(facturas));
}

let facturas = cargarFacturas();
let facturaSeleccionadaId = facturas[0].id;
let modoEditor = null; // "nueva" | "editar" | null
let itemsBorrador = [];

function money(valor) {
  return `$${Number(valor || 0).toFixed(2)}`;
}

function escaparHtml(texto) {
  return String(texto ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function calcularTotalesFactura(factura) {
  let subtotalIva15 = 0;
  let subtotalIva0 = 0;
  let descuentoTotal = 0;

  const detallesCalculados = factura.items.map((item) => {
    const cantidad = Number(item.cantidad) || 0;
    const precioUnitario = Number(item.precioUnitario) || 0;
    const desc = Number(item.descuento) || 0;
    const bruto = cantidad * precioUnitario;
    const subtotalLinea = Math.max(bruto - desc, 0);

    descuentoTotal += desc;
    if (item.gravaIva) {
      subtotalIva15 += subtotalLinea;
    } else {
      subtotalIva0 += subtotalLinea;
    }

    return {
      ...item,
      cantidad,
      precioUnitario,
      descuento: desc,
      subtotalLinea
    };
  });

  const subtotalSinImpuestos = subtotalIva15 + subtotalIva0;
  const iva15 = subtotalIva15 * TARIFA_IVA;
  const propina = Number(factura.propina) || 0;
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
        <td>${escaparHtml(item.codigo)}</td>
        <td>${escaparHtml(item.descripcion)}</td>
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
        <div class="titulo-factura">${escaparHtml(factura.empresa.nombre)}</div>
        <div><strong>${escaparHtml(factura.empresa.razonSocial)}</strong></div>
        <div>Dirección: ${escaparHtml(factura.empresa.direccion)}</div>
        <div>Teléfono: ${escaparHtml(factura.empresa.telefono)}</div>
        <div>Obligado a llevar contabilidad: ${escaparHtml(factura.empresa.obligadoContabilidad)}</div>
      </div>

      <div class="box-borde">
        <div class="titulo-factura">FACTURA</div>
        <div><strong>RUC:</strong> ${escaparHtml(factura.empresa.ruc)}</div>
        <div><strong>Nro:</strong> ${escaparHtml(factura.numero)}</div>
        <div><strong>Emisión:</strong> ${escaparHtml(factura.fechaEmision)}</div>
        <div><strong>Ambiente:</strong> ${escaparHtml(factura.ambiente)}</div>
        <div><strong>Tipo de emisión:</strong> ${escaparHtml(factura.tipoEmision)}</div>
      </div>
    </div>

    <div class="seccion-titulo">Datos del cliente</div>
    <div class="box-borde" style="border-top: none; border-radius: 0 0 4px 4px;">
      <div><strong>Cliente:</strong> ${escaparHtml(factura.cliente.nombre)} &nbsp;|&nbsp; <strong>Identificación:</strong> ${escaparHtml(factura.cliente.identificacion)}</div>
      <div><strong>Dirección:</strong> ${escaparHtml(factura.cliente.direccion)} &nbsp;|&nbsp; <strong>Teléfono:</strong> ${escaparHtml(factura.cliente.telefono)}</div>
      <div><strong>Correo:</strong> ${escaparHtml(factura.cliente.correo)}</div>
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
              <td>${escaparHtml(factura.formaPago)}</td>
              <td class="text-right">${money(calc.valorTotal)}</td>
              <td class="text-right">${escaparHtml(factura.plazo)}</td>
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

function sincronizarItemsDesdeDom() {
  const filas = [...document.querySelectorAll("#cuerpoItemsEditor tr")];
  itemsBorrador = filas.map((tr) => ({
    codigo: tr.querySelector(".item-codigo").value.trim() || "ITEM",
    descripcion: tr.querySelector(".item-desc").value.trim() || "Producto",
    cantidad: Math.max(Number(tr.querySelector(".item-cant").value) || 1, 1),
    precioUnitario: Math.max(Number(tr.querySelector(".item-precio").value) || 0, 0),
    descuento: Math.max(Number(tr.querySelector(".item-desc-val").value) || 0, 0),
    gravaIva: tr.querySelector(".item-iva").checked
  }));
}

function renderizarItemsEditor() {
  const tbody = document.getElementById("cuerpoItemsEditor");
  tbody.innerHTML = "";

  if (itemsBorrador.length === 0) {
    itemsBorrador.push({
      codigo: `P00${facturas.length + 1}`,
      descripcion: "Producto nuevo",
      cantidad: 1,
      precioUnitario: 10.0,
      descuento: 0.0,
      gravaIva: true
    });
  }

  itemsBorrador.forEach((item, idx) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><input type="text" class="item-codigo" value="${escaparHtml(item.codigo)}" required /></td>
      <td><input type="text" class="item-desc" value="${escaparHtml(item.descripcion)}" required /></td>
      <td><input type="number" min="1" step="1" class="item-cant" value="${item.cantidad}" required /></td>
      <td><input type="number" min="0" step="0.01" class="item-precio" value="${item.precioUnitario}" required /></td>
      <td><input type="number" min="0" step="0.01" class="item-desc-val" value="${item.descuento}" /></td>
      <td class="text-center"><input type="checkbox" class="item-iva" ${item.gravaIva ? "checked" : ""} /></td>
      <td class="text-center"><button type="button" class="btn-eliminar" data-idx="${idx}">Quitar</button></td>
    `;

    tr.querySelector(".btn-eliminar").addEventListener("click", () => {
      sincronizarItemsDesdeDom();
      if (itemsBorrador.length > 1) {
        itemsBorrador.splice(idx, 1);
        renderizarItemsEditor();
      }
    });

    tbody.appendChild(tr);
  });
}

function siguienteNumeroFactura() {
  const correlativo = String(facturas.length + 1).padStart(9, "0");
  return `001-001-${correlativo}`;
}

function abrirEditor(tipo) {
  modoEditor = tipo;
  const panel = document.getElementById("panelEditor");
  const titulo = document.getElementById("tituloEditor");
  const base = facturas.find((f) => f.id === facturaSeleccionadaId) || facturas[0];

  if (tipo === "nueva") {
    titulo.textContent = "Agregar nueva factura";
    const hoy = new Date().toLocaleDateString("es-EC");
    document.getElementById("empNombre").value = base.empresa.nombre;
    document.getElementById("empRazon").value = base.empresa.razonSocial;
    document.getElementById("empRuc").value = base.empresa.ruc;
    document.getElementById("empDireccion").value = base.empresa.direccion;
    document.getElementById("empTelefono").value = base.empresa.telefono;
    document.getElementById("empContabilidad").value = base.empresa.obligadoContabilidad;

    document.getElementById("facNumero").value = siguienteNumeroFactura();
    document.getElementById("facFecha").value = hoy;
    document.getElementById("facAmbiente").value = "PRUEBAS";
    document.getElementById("facTipo").value = "NORMAL";

    document.getElementById("cliNombre").value = "";
    document.getElementById("cliIdentificacion").value = "";
    document.getElementById("cliDireccion").value = "";
    document.getElementById("cliTelefono").value = "";
    document.getElementById("cliCorreo").value = "";

    document.getElementById("facFormaPago").value = "Efectivo";
    document.getElementById("facPlazo").value = "0 días";
    document.getElementById("facPropina").value = "0.00";

    itemsBorrador = [
      {
        codigo: `P00${facturas.length + 1}`,
        descripcion: "Servicio o producto",
        cantidad: 1,
        precioUnitario: 20.0,
        descuento: 0.0,
        gravaIva: true
      }
    ];
  } else {
    titulo.textContent = `Modificar factura #${base.id} (${base.numero})`;
    document.getElementById("empNombre").value = base.empresa.nombre;
    document.getElementById("empRazon").value = base.empresa.razonSocial;
    document.getElementById("empRuc").value = base.empresa.ruc;
    document.getElementById("empDireccion").value = base.empresa.direccion;
    document.getElementById("empTelefono").value = base.empresa.telefono;
    document.getElementById("empContabilidad").value = base.empresa.obligadoContabilidad;

    document.getElementById("facNumero").value = base.numero;
    document.getElementById("facFecha").value = base.fechaEmision;
    document.getElementById("facAmbiente").value = base.ambiente;
    document.getElementById("facTipo").value = base.tipoEmision;

    document.getElementById("cliNombre").value = base.cliente.nombre;
    document.getElementById("cliIdentificacion").value = base.cliente.identificacion;
    document.getElementById("cliDireccion").value = base.cliente.direccion;
    document.getElementById("cliTelefono").value = base.cliente.telefono;
    document.getElementById("cliCorreo").value = base.cliente.correo;

    document.getElementById("facFormaPago").value = base.formaPago;
    document.getElementById("facPlazo").value = base.plazo;
    document.getElementById("facPropina").value = Number(base.propina || 0).toFixed(2);

    itemsBorrador = structuredClone(base.items);
  }

  renderizarItemsEditor();
  panel.classList.remove("oculto");
  panel.scrollIntoView({ behavior: "smooth" });
}

function cerrarEditor() {
  modoEditor = null;
  document.getElementById("panelEditor").classList.add("oculto");
}

function guardarFormularioFactura(event) {
  event.preventDefault();
  sincronizarItemsDesdeDom();

  const datosFactura = {
    numero: document.getElementById("facNumero").value.trim(),
    fechaEmision: document.getElementById("facFecha").value.trim(),
    ambiente: document.getElementById("facAmbiente").value,
    tipoEmision: document.getElementById("facTipo").value,
    empresa: {
      nombre: document.getElementById("empNombre").value.trim(),
      razonSocial: document.getElementById("empRazon").value.trim(),
      ruc: document.getElementById("empRuc").value.trim(),
      direccion: document.getElementById("empDireccion").value.trim(),
      telefono: document.getElementById("empTelefono").value.trim(),
      obligadoContabilidad: document.getElementById("empContabilidad").value
    },
    cliente: {
      nombre: document.getElementById("cliNombre").value.trim(),
      identificacion: document.getElementById("cliIdentificacion").value.trim(),
      direccion: document.getElementById("cliDireccion").value.trim(),
      telefono: document.getElementById("cliTelefono").value.trim(),
      correo: document.getElementById("cliCorreo").value.trim()
    },
    items: itemsBorrador,
    formaPago: document.getElementById("facFormaPago").value,
    plazo: document.getElementById("facPlazo").value.trim() || "0 días",
    propina: Math.max(Number(document.getElementById("facPropina").value) || 0, 0)
  };

  if (modoEditor === "nueva") {
    const nuevoId = facturas.reduce((max, f) => Math.max(max, f.id), 0) + 1;
    const nuevaFactura = { id: nuevoId, ...datosFactura };
    facturas.push(nuevaFactura);
    facturaSeleccionadaId = nuevoId;
  } else if (modoEditor === "editar") {
    const idx = facturas.findIndex((f) => f.id === facturaSeleccionadaId);
    if (idx !== -1) {
      facturas[idx] = { id: facturas[idx].id, ...datosFactura };
    }
  }

  guardarFacturas();
  cerrarEditor();
  renderizarTodo();
}

function renderizarListaFacturas() {
  const ul = document.getElementById("listaFacturas");
  ul.innerHTML = "";

  facturas.forEach((fac) => {
    const li = document.createElement("li");
    li.className = `factura-item ${fac.id === facturaSeleccionadaId ? "activa" : ""}`;
    li.innerHTML = `<div><strong>#${fac.id}</strong> - ${escaparHtml(fac.numero)}</div><div>${escaparHtml(fac.cliente.nombre)}</div>`;
    li.addEventListener("click", () => {
      facturaSeleccionadaId = fac.id;
      if (modoEditor === "editar") {
        abrirEditor("editar");
      }
      renderizarTodo();
    });
    ul.appendChild(li);
  });
}

function renderizarTodo() {
  renderizarListaFacturas();
  const factura = facturas.find((f) => f.id === facturaSeleccionadaId) || facturas[0];
  facturaSeleccionadaId = factura.id;
  const calc = calcularTotalesFactura(factura);
  document.getElementById("contenedorReporte").innerHTML = generarHtmlFactura(factura, calc);
  console.log("Reporte de factura generado:", { factura, calc });
}

document.addEventListener("DOMContentLoaded", () => {
  renderizarTodo();

  document.getElementById("btnNuevaFactura").addEventListener("click", () => abrirEditor("nueva"));
  document.getElementById("btnEditarFactura").addEventListener("click", () => abrirEditor("editar"));
  document.getElementById("btnCerrarEditor").addEventListener("click", cerrarEditor);
  document.getElementById("btnCancelarEditor").addEventListener("click", cerrarEditor);
  document.getElementById("formFactura").addEventListener("submit", guardarFormularioFactura);

  document.getElementById("btnAgregarItem").addEventListener("click", () => {
    sincronizarItemsDesdeDom();
    itemsBorrador.push({
      codigo: `P00${itemsBorrador.length + 1}`,
      descripcion: "",
      cantidad: 1,
      precioUnitario: 0.0,
      descuento: 0.0,
      gravaIva: true
    });
    renderizarItemsEditor();
  });

  document.getElementById("btnResetEjemplo").addEventListener("click", () => {
    facturas = structuredClone(facturasIniciales);
    facturaSeleccionadaId = facturas[0].id;
    guardarFacturas();
    cerrarEditor();
    renderizarTodo();
  });

  document.getElementById("btnImprimir").addEventListener("click", () => {
    window.print();
  });
});
