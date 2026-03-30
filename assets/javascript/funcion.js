//! Alertas
function mostrarMensaje(selector, tipo, texto) {
  const contenedor = $(selector);

  contenedor.html(`
    <div class="w-75 text-center">
      <div class="alert alert-${tipo} py-1 mb-0 mensaje-temporal">
        ${texto}
      </div>
    </div>
  `);

  const alerta = contenedor.find(".mensaje-temporal");

  alerta
    .stop(true, true)
    .hide()
    .fadeIn(300)
    .delay(1500)
    .fadeOut(400, function () {
      contenedor.empty();
    });
};

//! ======================= LOGIN =======================
const loginForm = document.getElementById("loginForm");

if(loginForm){
  loginForm.addEventListener("submit", function(e){
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    
    if(username === "invitado" && password === "1234"){   //!<----------- usuario y clave
      localStorage.setItem("user", JSON.stringify({name: "Invitado"}));
      window.location.href = "menu.html";
    } else {
      mostrarMensaje("#mensajeLogin", "danger", "Ingrese usuario o contraseña valido");
    }
  });
}

const btnLogout = document.getElementById("btnLogout");

if (btnLogout) {
  btnLogout.addEventListener("click", function (e) {
    e.preventDefault();

    // Eliminar datos de sesión
    localStorage.removeItem("user");

    //!ESTE DESTRUYE TODOS LOS DATOS, REINICIA TODO JEJEJE 
    //! localStorage.clear(); 

    // Redirigir al login
    if (confirm("¿Quieres cerrar sesión?")) {
      localStorage.removeItem("user");
      window.location.href = "index.html";
    };
  });
};

//! ======================= LOGIN =======================



//* === BOTONES SIDEBAR ===
const btn_menu = document.querySelector("#btn-menu");
const btn_deposito = document.querySelector("#btn-dep");
const btn_enviar = document.querySelector("#btn-send");
const btn_movimiento = document.querySelector("#btn-mov");

if(btn_menu){
  btn_menu.addEventListener("click", function(){
    window.location.href = "menu.html";
  });
}
if(btn_deposito){
  btn_deposito.addEventListener("click", function(){
    window.location.href = "deposit.html";
  });
}
if(btn_movimiento){
  btn_movimiento.addEventListener("click", function(){
    window.location.href = "movimientos.html";
  });
}
if(btn_enviar){
  btn_enviar.addEventListener("click", function(){
    window.location.href = "sendmoney.html";
  });
};


//* GENERAR DATOS DE TARJETA

function generarNumeroTarjeta() {
  let numero = "";
  for (let i = 0; i < 4; i++) {
    let bloque = Math.floor(1000 + Math.random() * 9000);
    numero += bloque;
    if (i < 3) numero += " ";
  }
  return numero;
}

function generarVencimientoTarjeta() {
  const mes = String(Math.floor(Math.random() * 12) + 1).padStart(2, "0");
  const anio = String(new Date().getFullYear() + Math.floor(Math.random() * 5) + 1).slice(-2);
  return `${mes}/${anio}`;
}

function obtenerDatosTarjeta() {
  let tarjetaGuardada = JSON.parse(localStorage.getItem("tarjetaData"));

  if (!tarjetaGuardada) {
    const bancos = ["Banco Infinito", "Banco Uno", "Banco Nova", "Banco Andino"];
    const marcas = ["VISA", "MASTERCARD"];

    tarjetaGuardada = {
      banco: bancos[Math.floor(Math.random() * bancos.length)],
      propietario: "Invitado",
      numero: generarNumeroTarjeta(),
      vencimiento: generarVencimientoTarjeta(),
      marca: marcas[Math.floor(Math.random() * marcas.length)]
    };

    localStorage.setItem("tarjetaData", JSON.stringify(tarjetaGuardada));
  }

  return tarjetaGuardada;
};

function mostrarTarjeta() {
  const tarjeta = obtenerDatosTarjeta();

  const logoBanco = document.getElementById("logoBanco");
  const nombrePropietario = document.getElementById("nombrePropietario");
  const numeroTarjeta = document.getElementById("numeroTarjeta");
  const vencimientoTarjeta = document.getElementById("vencimientoTarjeta");
  const marcaTarjeta = document.getElementById("marcaTarjeta");

  if (logoBanco) logoBanco.textContent = tarjeta.banco;
  if (nombrePropietario) nombrePropietario.textContent = tarjeta.propietario;
  if (numeroTarjeta) numeroTarjeta.textContent = tarjeta.numero;
  if (vencimientoTarjeta) vencimientoTarjeta.textContent = tarjeta.vencimiento;
  if (marcaTarjeta) marcaTarjeta.textContent = tarjeta.marca;
};

//* CONVERTIR DIVISAS

function mostrarConversionMonedas() {
  const saldoCLP = parseInt(localStorage.getItem("saldo")) || 0;

  const usdRate = 950;    // 1 USD = 950 CLP aprox
  const eurRate = 1030;   // 1 EUR = 1030 CLP aprox
  const ufRate = 39000;   // 1 UF = 39000 CLP aprox

  const clpEl = document.getElementById("saldoCLP");
  const usdEl = document.getElementById("saldoUSD");
  const eurEl = document.getElementById("saldoEUR");
  const ufEl = document.getElementById("saldoUF");

  if (clpEl) clpEl.textContent = formatearPesos(saldoCLP);
  if (usdEl) usdEl.textContent = (saldoCLP / usdRate).toFixed(2);
  if (eurEl) eurEl.textContent = (saldoCLP / eurRate).toFixed(2);
  if (ufEl) ufEl.textContent = (saldoCLP / ufRate).toFixed(4);
}


//* === MOSTRAR SALDO GLOBAL ===
function formatearPesos(valor) {
  return Number(valor || 0).toLocaleString("es-CL");
}

function mostrarSaldoGlobal() {
  const saldoGuardado = parseInt(localStorage.getItem("saldo")) || 0;

  const saldoDisponible = document.getElementById("saldoDisponible");
  const saldoContable = document.getElementById("saldoContable");

  if (saldoDisponible) {
    saldoDisponible.textContent = formatearPesos(saldoGuardado);
  }

  if (saldoContable) {
    saldoContable.textContent = formatearPesos(saldoGuardado);
  }

  mostrarConversionMonedas();
};


//* === SISTEMA DEPOSITO ===
const input = document.getElementById("montoInput");
const spanMonto = document.getElementById("monto-deposito");
const btnDepo = document.getElementById("btnIngresar");
const btnConfirmarDeposito = document.getElementById("btnConfirmarDeposito");

if(btnDepo){
    btnDepo.addEventListener("click", function(){
      const valor = parseInt(input.value);
      
      if (isNaN(valor) || valor <= 0) {
        mostrarMensaje("#mensajeDeposito", "danger", "Ingrese un monto válido.");
        return;
      }
      spanMonto.textContent = formatearPesos(valor);
  });
};

if(btnConfirmarDeposito){
  btnConfirmarDeposito.addEventListener("click", function(){
    const valor = parseInt(input.value);

    if (isNaN(valor) || valor <= 0) {
      mostrarMensaje("#mensajeDeposito", "danger", "Ingrese un monto válido.");
      return;
    };
    let saldoActual = parseInt(localStorage.getItem("saldo")) || 0;
    let nuevoSaldo = saldoActual + valor;

    localStorage.setItem("saldo", nuevoSaldo);

    let movimientos = JSON.parse(localStorage.getItem("movimientos")) || [];

    movimientos.push({
      tipo: "deposito",
      descripcion: `Depósito de $${formatearPesos(valor)}`,
      monto: valor,
      fecha: new Date().toLocaleString(),
      saldo: nuevoSaldo
    });

    localStorage.setItem("movimientos", JSON.stringify(movimientos));
    input.value = "";
    spanMonto.textContent = formatearPesos(0);
    
    mostrarMensaje("#mensajeDeposito", "success", "Depósito realizado correctamente.");
    
    mostrarSaldoGlobal();
    mostrarMov();
    mostrarUltimosMovimientosPreview();

  });
};

function activarDepositosRapidos() {
  const botonesRapidos = document.querySelectorAll(".btnDepositoRapido");

  botonesRapidos.forEach(function (boton) {
    boton.addEventListener("click", function () {
      const valor = parseInt(this.dataset.monto) || 0;

      if (valor <= 0) {
        mostrarMensaje("#mensajeDeposito", "danger", "Monto de depósito inválido.");
        return;
      }

      let saldoActual = parseInt(localStorage.getItem("saldo")) || 0;
      let nuevoSaldo = saldoActual + valor;

      localStorage.setItem("saldo", nuevoSaldo);

      let movimientos = JSON.parse(localStorage.getItem("movimientos")) || [];

      movimientos.push({
        tipo: "deposito",
        descripcion: `Depósito rápido de $${formatearPesos(valor)}`,
        monto: valor,
        fecha: new Date().toLocaleString(),
        saldo: nuevoSaldo
      });

      localStorage.setItem("movimientos", JSON.stringify(movimientos));

      mostrarMensaje("#mensajeDeposito", "success", `Depósito rápido de $${formatearPesos(valor)} realizado correctamente.`);
      
      mostrarSaldoGlobal();
      mostrarMov();
      mostrarUltimosMovimientosPreview();
      drawBasic();
    });
  });
}


//* === TABLA DE MOVIMIENTOS ===
function mostrarMov(){
  const tbody = document.getElementById("tablaMov");
  const totalCargosEl = document.getElementById("totalCargos");
  const totalAbonosEl = document.getElementById("totalAbonos");
  const totalRetencionesEl = document.getElementById("totalRetenciones");

  if(!tbody) return;

  const movimientos = JSON.parse(localStorage.getItem("movimientos")) || [];

  tbody.innerHTML = "";

  let totalCargos = 0;
  let totalAbonos = 0;
  let totalRetenciones = 0;

  if (movimientos.length === 0) {
    tbody.innerHTML = 
    `
      <tr>
        <td colspan="4" class="text-center py-3">No hay movimientos registrados.</td>
      </tr>
    `;
  } else {
    movimientos.slice().reverse().forEach(function(movimiento){
      const esDeposito = movimiento.tipo === "deposito";

      const montoTexto = esDeposito
        ? `<span class="badge bg-success">+ $${formatearPesos(movimiento.monto)}</span>`
        : `<span class="badge bg-danger">- $${formatearPesos(movimiento.monto)}</span>`;

      if(esDeposito){
        totalAbonos += movimiento.monto;
      }else{
        totalCargos += movimiento.monto;
      }

      tbody.innerHTML += `
      <tr>
          <th scope="row" class="fw-normal">${movimiento.fecha}</th>
          <td class="ps-3">
            ${movimiento.descripcion}
            <span class="badge ${esDeposito ? 'bg-success' : 'bg-danger'} ms-2">
              ${esDeposito ? 'Ingreso' : 'Salida'}
            </span>
          </td>
          <td class="text-end pe-3">${montoTexto}</td>
          <td class="ps-3">$${formatearPesos(movimiento.saldo)}</td>
        </tr>
      `
    });
  };

  if (totalCargosEl) {
  totalCargosEl.textContent = formatearPesos(totalCargos);
  };

  if (totalAbonosEl) {
    totalAbonosEl.textContent = formatearPesos(totalAbonos);
  };

  if (totalRetencionesEl) {
    totalRetencionesEl.textContent = formatearPesos(totalRetenciones);
  };

}

//* === ULTIMOS MOVIMIENTOS PREVIEW ===
function mostrarUltimosMovimientosPreview() {
  const contenedor = document.getElementById("ultimosMovimientosPreview");
  if (!contenedor) return;

  const movimientos = JSON.parse(localStorage.getItem("movimientos")) || [];
  contenedor.innerHTML = "";

  if (movimientos.length === 0) {
    contenedor.innerHTML = `
      <div class="list-group-item py-3 text-center bg-light bg-opacity-10">
        No hay movimientos recientes
      </div>
    `;
    return;
  }

  const ultimosTres = movimientos.slice().reverse().slice(0, 3);

  ultimosTres.forEach(function (movimiento) {
    const esDeposito = movimiento.tipo === "deposito";

    const montoTexto = esDeposito
    ? `<span class="badge bg-success">+ $${formatearPesos(movimiento.monto)}</span>`
    : `<span class="badge bg-danger">- $${formatearPesos(movimiento.monto)}</span>`;

    contenedor.innerHTML += `
      <div class="list-group-item py-1 d-flex bg-light bg-opacity-10">
        <div class="col-10">
          <small class="mt-0">${movimiento.fecha}</small>
          <p class="mb-0">
            ${movimiento.descripcion}
          </p>
        </div>
        <div class="col fs-5 fw-semibold d-flex justify-content-center align-items-center">
          ${montoTexto}
        </div>
      </div>
    `;
  });

  $("#ultimosMovimientosPreview .list-group-item").hide().fadeIn(400);
};

//* === SISTEMA TRANSFERENCIA ===
function obtenerContactos() {
  return JSON.parse(localStorage.getItem("contactos")) || [];
};
function guardarContactos(contactos) {
  localStorage.setItem("contactos", JSON.stringify(contactos));
}

function mostrarContactos() {
  const listaContactos = document.getElementById("listaContactos");
  if (!listaContactos) return;

  const contactos = obtenerContactos();
  listaContactos.innerHTML = "";

  if (contactos.length === 0) {
    listaContactos.innerHTML = `
      <div class="list-group-item text-center">
        No hay contactos guardados.
      </div>
    `;
    return;
  };

  contactos.forEach(function (contacto, index) {
    listaContactos.innerHTML += `
      <button type="button" class="list-group-item list-group-item-action lst-t contacto-item" data-index="${index}">
        <div class="d-flex w-100 justify-content-between">
          <h5 class="mb-1">${contacto.nombre}</h5>
          <small>${contacto.banco}</small>
        </div>
        <p class="mb-1">Cuenta: ${contacto.cuenta}</p>
        <small>Seleccionar contacto</small>
      </button>
    `;
  });
}


let contactoActual = null;
let montoActualTransferencia = 0;

function activarSeleccionContacto() {
  const contactoTexto = document.getElementById("contactoSeleccionado");
  const items = document.querySelectorAll(".contacto-item");
  const contactos = obtenerContactos();

  items.forEach(function (item) {
    item.addEventListener("click", function () {
      const index = this.dataset.index;
      contactoActual = contactos[index];

      $(".contacto-item").removeClass("active");
      $(this).addClass("active");

      if (contactoTexto) {
        contactoTexto.textContent = contactoActual.nombre;
      }
    });
  });
}

//* === AGREGAR CONTACTO CON MODAL ===
function activarGuardarContacto() {
  const btnGuardar = document.getElementById("btnGuardarContacto");
  if (!btnGuardar) return;

  btnGuardar.addEventListener("click", function () {
    const nombreInput = document.getElementById("nombreContacto");
    const bancoInput = document.getElementById("bancoContacto");
    const cuentaInput = document.getElementById("cuentaContacto");
    const mensaje = document.getElementById("mensajeContacto");

    const nombre = nombreInput.value.trim();
    const banco = bancoInput.value.trim();
    const cuenta = cuentaInput.value.trim();

    if (!nombre || !banco || !cuenta) {
      mostrarMensaje("#mensajeContacto", "danger", "Completa todos los campos.");
      return;
    };

    if (!/^\d{6,20}$/.test(cuenta)) {
      mostrarMensaje("#mensajeContacto", "danger", "La cuenta debe tener entre 6 y 20 números.");
      return;
    };

    let contactos = obtenerContactos();

    const existe = contactos.some(contacto => contacto.cuenta === cuenta);

    if (existe) {
      mostrarMensaje("#mensajeContacto", "warning", "Ya existe un contacto con esa cuenta.");
      return;
    };

    contactos.push({
      nombre: nombre,
      banco: banco,
      cuenta: cuenta
    });

    guardarContactos(contactos);

    mostrarContactos();
    activarSeleccionContacto();

    nombreInput.value = "";
    bancoInput.value = "";
    cuentaInput.value = "";

    mostrarMensaje("#mensajeContacto", "success", "Contacto guardado correctamente.");

    const modalElement = document.getElementById("modalNuevoContacto");
    const modalInstance = bootstrap.Modal.getInstance(modalElement);

    setTimeout(() => {
      mensaje.innerHTML = "";
      if (modalInstance) {
        modalInstance.hide();
      }
    }, 800);
  });
}


function activarBotonesMontoTransferencia() {
  const montoTexto = document.getElementById("montoTransferencia");
  const botonesMonto = document.querySelectorAll(".btnMontoTransferencia");

  botonesMonto.forEach(function (boton) {
    boton.addEventListener("click", function () {
      montoActualTransferencia = parseInt(this.dataset.monto) || 0;

      if (montoTexto) {
        montoTexto.textContent = formatearPesos(montoActualTransferencia);
      }
    });
  });
}

function activarConfirmacionTransferencia() {
  const btnConfirmar = document.getElementById("btnConfirmarTransferencia");

  if (!btnConfirmar) return;

  btnConfirmar.addEventListener("click", function () {
    if (!contactoActual) {
      mostrarMensaje("#mensajeTransferencia", "warning", "Selecciona un contacto.");
      return;
    }

    if (!montoActualTransferencia || montoActualTransferencia <= 0) {
      mostrarMensaje("#mensajeTransferencia", "warning", "Selecciona un monto a transferir.");
      return;
    }

    let saldoActual = parseInt(localStorage.getItem("saldo")) || 0;

    if (montoActualTransferencia > saldoActual) {
      mostrarMensaje("#mensajeTransferencia", "danger", "Saldo insuficiente.");
      return;
    }

    let nuevoSaldo = saldoActual - montoActualTransferencia;
    localStorage.setItem("saldo", nuevoSaldo);

    let movimientos = JSON.parse(localStorage.getItem("movimientos")) || [];

    movimientos.push({
      tipo: "transferencia",
      descripcion: `Transferencia a ${contactoActual.nombre}`,
      monto: montoActualTransferencia,
      fecha: new Date().toLocaleDateString("es-CL"),
      saldo: nuevoSaldo
    });

    localStorage.setItem("movimientos", JSON.stringify(movimientos));

    montoActualTransferencia = 0;

    const montoTexto = document.getElementById("montoTransferencia");
    const contactoTexto = document.getElementById("contactoSeleccionado");

    if (montoTexto) montoTexto.textContent = formatearPesos(0);
    if (contactoTexto) contactoTexto.textContent = "Ninguno";

    contactoActual = null;
    
    mostrarMensaje("#mensajeTransferencia", "success", "Transferencia realizada correctamente.");
    $(".contacto-item").removeClass("active");
    
    mostrarSaldoGlobal();
    mostrarMov();
    mostrarUltimosMovimientosPreview();
    drawBasic();

    
  });
}


//* ============= CHART =================
google.charts.load('current', {packages: ['corechart', 'bar']});
google.charts.setOnLoadCallback(drawBasic);

function drawBasic() {

  const movimientos = JSON.parse(localStorage.getItem("movimientos")) || [];
  
  let totalDepositos = 0;
  let totalTransferencias = 0;

  const maxValor = Math.max(totalDepositos, totalTransferencias);
  const maxEscala = Math.ceil(maxValor / 10000) * 10000;

  movimientos.forEach(function (movimiento) {
    if (movimiento.tipo === "deposito") {
      totalDepositos += Number(movimiento.monto);
    } else if (movimiento.tipo === "transferencia") {
      totalTransferencias += Number(movimiento.monto);
    }
  });

  if (totalDepositos === 0 && totalTransferencias === 0) {
    const chartDiv = document.getElementById("chart_div");

    chartDiv.innerHTML = `
      <div class="d-flex flex-column justify-content-center align-items-center h-100 text-white">
        <i class="bi bi-bar-chart fs-1 mb-2"></i>
        <span>No hay movimientos aún</span>
      </div>
    `;

    return;
  }

  var data = new google.visualization.DataTable();
  data.addColumn('string', 'Tipo');
  data.addColumn('number', 'Resumen');
  data.addColumn({ type: 'string', role: 'style' });

  data.addRows([
    ['Depósitos', totalDepositos, 'color: #198754'],
    ['Transferencias', totalTransferencias, 'color: #dc3545']
  ]);

  const options = {
    title: 'Resumen de movimientos',
    backgroundColor: 'transparent',

    legend: {
      textStyle: {
        color: '#ffffff',
        fontSize: 14,
        bold: true
      }
    },

    titleTextStyle: {
      color: '#ffffff',
      fontSize: 18
    },

    hAxis: {
      textStyle: {
        color: '#ffffff',
        bold: true
      },
      titleTextStyle: {
        color: '#ffffff',
        bold: true
      }
    },

    vAxis: {
      format: 'currency',
      minValue: 0,
      maxValue: maxEscala,
      textStyle: {
        color: '#ffffff',
        bold: true
      },
      titleTextStyle: {
        color: '#ffffff',
        bold: true
      }
    }
  };

  var chart = new google.visualization.ColumnChart(
    document.getElementById('chart_div')
  );

  chart.draw(data, options);
}


mostrarTarjeta();
mostrarSaldoGlobal();
mostrarMov();
mostrarUltimosMovimientosPreview();
mostrarContactos();
activarSeleccionContacto();
activarBotonesMontoTransferencia();
activarConfirmacionTransferencia();
activarGuardarContacto();
activarDepositosRapidos();
