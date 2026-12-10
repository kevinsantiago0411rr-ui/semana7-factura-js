const STORAGE_FACTURAS_KEY = "semana7_facturas_v2";
const STORAGE_SEQ_KEY = "semana7_secuencia_v2";
const TARIFA_IVA = 0.15;

const empresaPorDefecto = {
  nombre: "TECNO STORE",
  razonSocial: "Comercial Demostración S.A.",
  ruc: "0000000000001",
  direccion: "Av. Cevallos y Mera, Ambato - Ecuador",
  telefono: "032 800 000",
  obligadoContabilidad: "SÍ"
};

function extraerSecuencia(numeroFactura) {
  const partes = String(numeroFactura || "").split("-");
  const ultimo = partes[partes.length - 1] || "0";
  const num = parseInt(ultimo, 10);
  return Number.isFinite(num) && num > 0 ? num : 0;
}

function cargarEstado() {
  let lista = [];
  let seq = 0;

  try {
    const rawFacturas = localStorage.getItem(STORAGE_FACTURAS_KEY);
    if (rawFacturas) {
      const parsed = JSON.parse(rawFacturas);
      if (Array.isArray(parsed)) {
        lista = parsed;
      }
    }
    const rawSeq = localStorage.getItem(STORAGE_SEQ_KEY);
    if (rawSeq !== null) {
      const parsedSeq = parseInt(rawSeq, 10);
      if (Number.isFinite(parsedSeq) && parsedSeq >= 0) {
        seq = parsedSeq;
      }
    }
  } catch (err) {
    console.warn("No se pudo leer localStorage:", err);
  }

  for (const f of lista) {
    const n = extraerSecuencia(f.numero);
    if (n > seq) seq = n;
  }

  return { lista, seq };
}

function guardarEstado() {
  localStorage.setItem(STORAGE_FACTURAS_KEY, JSON.stringify(facturas));
  localStorage.setItem(STORAGE_SEQ_KEY, String(ultimoCorrelativo));
}

const estadoInicial = cargarEstado();
let facturas = estadoInicial.lista;
let ultimoCorrelativo = estadoInicial.seq;
let facturaSeleccionadaId = facturas.length > 0 ? facturas[0].id : null;
let modoEditor = null;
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

function formatearNumeroFactura(correlativo) {
  return `001-001-${String(correlativo).padStart(9, "0")}`;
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

    return { ...item, cantidad, precioUnitario, descuento: desc, subtotalLinea };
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
          <tr><td>Subtotal IVA 15%</td><td class="text-right">${money(calc.subtotalIva15)}</td></tr>
          <tr><td>Subtotal IVA 0%</td><td class="text-right">${money(calc.subtotalIva0)}</td></tr>
          <tr><td>Subtotal sin impuestos</td><td class="text-right">${money(calc.subtotalSinImpuestos)}</td></tr>
          <tr><td>Descuento</td><td class="text-right">${money(calc.descuentoTotal)}</td></tr>
          <tr><td>IVA 15%</td><td class="text-right">${money(calc.iva15)}</td></tr>
          <tr><td>Propina</td><td class="text-right">${money(calc.propina)}</td></tr>
          <tr class="fila-total"><td>VALOR TOTAL</td><td class="text-right">${money(calc.valorTotal)}</td></tr>
        </tbody>
      </table>
    </div>
  `;
}

function generarHtmlEstadoVacio() {
  return `
    <div class="estado-vacio">
      <h3>Sin facturas registradas</h3>
      <p>El sistema inicia sin facturas. Haz clic en <strong>+ Nueva factura</strong> para crear el primer comprobante con numeración consecutiva.</p>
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

  itemsBorrador.forEach((item, idx) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><input type="text" class="item-codigo" value="${escaparHtml(item.codigo)}" required /></td>
      <td><input type="text" class="item-desc" value="${escaparHtml(item.descripcion)}" required /></td>
      <td><input type="number" min="1" step="1" class="item-cant" value="${item.cantidad}" required /></td>
      <td><input type="number" min="0" step="0.01" class="item-precio" value="${item.precioUnitario}" required /></td>
      <td><input type="number" min="0" step="0.01" class="item-desc-val" value="${item.descuento}" /></td>
      <td class="text-center"><input type="checkbox" class="item-iva" ${item.gravaIva ? "checked" : ""} /></td>
      <td class="text-center"><button type="button" class="btn-eliminar">Quitar</button></td>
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

function abrirEditor(tipo) {
  const base = facturas.find((f) => f.id === facturaSeleccionadaId) || facturas[0] || null;
  if (tipo === "editar" && !base) return;

  modoEditor = tipo;
  const panel = document.getElementById("panelEditor");
  const titulo = document.getElementById("tituloEditor");
  const empresaBase = base ? base.empresa : empresaPorDefecto;

  document.getElementById("empNombre").value = empresaBase.nombre;
  document.getElementById("empRazon").value = empresaBase.razonSocial;
  document.getElementById("empRuc").value = empresaBase.ruc;
  document.getElementById("empDireccion").value = empresaBase.direccion;
  document.getElementById("empTelefono").value = empresaBase.telefono;
  document.getElementById("empContabilidad").value = empresaBase.obligadoContabilidad;

  if (tipo === "nueva") {
    const siguienteSeq = ultimoCorrelativo + 1;
    const numeroSugerido = formatearNumeroFactura(siguienteSeq);
    titulo.textContent = `Agregar nueva factura (${numeroSugerido})`;
    document.getElementById("facNumero").value = numeroSugerido;
    document.getElementById("facFecha").value = new Date().toLocaleDateString("es-EC");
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
      { codigo: `P00${siguienteSeq}`, descripcion: "Servicio o producto", cantidad: 1, precioUnitario: 20.0, descuento: 0.0, gravaIva: true }
    ];
  } else {
    titulo.textContent = `Modificar factura #${base.id} (${base.numero})`;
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

function eliminarFacturaActual() {
  const actual = facturas.find((f) => f.id === facturaSeleccionadaId);
  if (!actual) return;

  if (!confirm(`¿Deseas eliminar la factura ${actual.numero} de ${actual.cliente.nombre}?`)) {
    return;
  }

  facturas = facturas.filter((f) => f.id !== actual.id);
  facturaSeleccionadaId = facturas.length > 0 ? facturas[0].id : null;
  guardarEstado();

  if (facturas.length === 0 || modoEditor === "editar") {
    cerrarEditor();
  }
  renderizarTodo();
}

function guardarFormularioFactura(event) {
  event.preventDefault();
  sincronizarItemsDesdeDom();

  const numeroIngresado = document.getElementById("facNumero").value.trim();
  const datosFactura = {
    numero: numeroIngresado,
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
    const seqNum = extraerSecuencia(numeroIngresado);
    ultimoCorrelativo = Math.max(ultimoCorrelativo + 1, seqNum);
    facturas.push({ id: nuevoId, ...datosFactura });
    facturaSeleccionadaId = nuevoId;
  } else if (modoEditor === "editar") {
    const idx = facturas.findIndex((f) => f.id === facturaSeleccionadaId);
    if (idx !== -1) {
      const seqNum = extraerSecuencia(numeroIngresado);
      if (seqNum > ultimoCorrelativo) {
        ultimoCorrelativo = seqNum;
      }
      facturas[idx] = { id: facturas[idx].id, ...datosFactura };
    }
  }

  guardarEstado();
  cerrarEditor();
  renderizarTodo();
}

function renderizarListaFacturas() {
  const ul = document.getElementById("listaFacturas");
  ul.innerHTML = "";

  if (facturas.length === 0) {
    const li = document.createElement("li");
    li.className = "lista-vacia-msg";
    li.textContent = "No hay facturas en el listado.";
    ul.appendChild(li);
    return;
  }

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

function actualizarBotonesDisponibles() {
  const hayFacturas = facturas.length > 0;
  document.getElementById("btnEditarFactura").disabled = !hayFacturas;
  document.getElementById("btnEliminarFactura").disabled = !hayFacturas;
  document.getElementById("btnImprimir").disabled = !hayFacturas;
}

function renderizarTodo() {
  renderizarListaFacturas();
  actualizarBotonesDisponibles();

  const contenedor = document.getElementById("contenedorReporte");
  if (facturas.length === 0) {
    facturaSeleccionadaId = null;
    contenedor.innerHTML = generarHtmlEstadoVacio();
    return;
  }

  const factura = facturas.find((f) => f.id === facturaSeleccionadaId) || facturas[0];
  facturaSeleccionadaId = factura.id;
  const calc = calcularTotalesFactura(factura);
  contenedor.innerHTML = generarHtmlFactura(factura, calc);
}

document.addEventListener("DOMContentLoaded", () => {
  renderizarTodo();
  document.getElementById("btnNuevaFactura").addEventListener("click", () => abrirEditor("nueva"));
  document.getElementById("btnEditarFactura").addEventListener("click", () => abrirEditor("editar"));
  document.getElementById("btnEliminarFactura").addEventListener("click", eliminarFacturaActual);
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
    facturas = [];
    ultimoCorrelativo = 0;
    facturaSeleccionadaId = null;
    guardarEstado();
    cerrarEditor();
    renderizarTodo();
  });

  document.getElementById("btnImprimir").addEventListener("click", () => {
    if (facturas.length > 0) {
      window.print();
    }
  });
});
