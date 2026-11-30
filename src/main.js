import {
  ETIQUETAS_TIPO,
  MESES,
  TIPOS,
  calcularAhorro,
  calcularTotalGastos,
  cargarEstado,
  formatearDinero,
  guardarEstado,
  validarGasto,
  validarPresupuesto,
} from './logica.js';

function obtenerAlmacenamiento() {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
}

export function renderizarApp(contenedor, opciones = {}) {
  const anio = opciones.anio ?? new Date().getFullYear();
  const almacenamiento = opciones.almacenamiento ?? obtenerAlmacenamiento();
  const mesInicial = Number(opciones.mesInicial ?? new Date().getMonth() + 1);
  const estado = cargarEstado(almacenamiento, anio);
  let mesSeleccionado = mesInicial >= 1 && mesInicial <= 12 ? mesInicial : 1;

  contenedor.innerHTML = `
    <header class="cabecera">
      <h1>Control de gastos</h1>
      <p>Anota tus gastos, revisa el total del mes y descubre cuánto puedes ahorrar.</p>
    </header>

    <main class="contenido">
      <section class="panel panel-mes">
        <label for="mes">Mes</label>
        <select id="mes">
          ${MESES.map(
            (nombre, indice) => `<option value="${indice + 1}">${nombre}</option>`,
          ).join('')}
        </select>
      </section>

      <section class="panel">
        <h2>Anotar gasto</h2>
        <form id="form-gasto" novalidate>
          <div class="campo">
            <label for="valor">Valor (COP)</label>
            <input
              id="valor"
              name="valor"
              type="text"
              inputmode="numeric"
              autocomplete="off"
              placeholder="Ej. 50000"
            />
            <p class="mensaje-error" id="error-valor" role="alert"></p>
          </div>

          <div class="campo">
            <label for="tipo">Tipo</label>
            <select id="tipo" name="tipo">
              <option value="">Selecciona un tipo</option>
              ${TIPOS.map(
                (tipo) => `<option value="${tipo}">${ETIQUETAS_TIPO[tipo]}</option>`,
              ).join('')}
            </select>
            <p class="mensaje-error" id="error-tipo" role="alert"></p>
          </div>

          <button type="submit">Anotar gasto</button>
        </form>
      </section>

      <section class="panel">
        <h2>Presupuesto del mes</h2>
        <form id="form-presupuesto" novalidate>
          <div class="campo">
            <label for="presupuesto">Presupuesto (COP)</label>
            <input
              id="presupuesto"
              name="presupuesto"
              type="text"
              inputmode="numeric"
              autocomplete="off"
              placeholder="Ej. 1000000"
            />
            <p class="mensaje-error" id="error-presupuesto" role="alert"></p>
          </div>

          <button type="submit">Guardar presupuesto</button>
        </form>
      </section>

      <section class="panel resumen" aria-live="polite">
        <div class="resumen-item">
          <span>Total gastado</span>
          <strong id="total-gastado">$0</strong>
        </div>
        <div class="resumen-item">
          <span>Presupuesto</span>
          <strong id="presupuesto-mes">Sin definir</strong>
        </div>
        <div class="resumen-item">
          <span>Ahorro del mes</span>
          <strong id="ahorro">$0</strong>
        </div>
      </section>

      <section class="panel">
        <h2>Gastos de <span id="mes-titulo"></span></h2>
        <ul id="lista-gastos" class="lista-gastos"></ul>
        <p id="lista-vacia" class="vacio">No hay gastos anotados este mes.</p>
      </section>
    </main>
  `;

  const buscar = (selector) => contenedor.querySelector(selector);

  const mesSelect = buscar('#mes');
  const valorInput = buscar('#valor');
  const tipoSelect = buscar('#tipo');
  const presupuestoInput = buscar('#presupuesto');
  const formGasto = buscar('#form-gasto');
  const formPresupuesto = buscar('#form-presupuesto');

  function marcarError(campo, selectorMensaje, mensaje) {
    campo.classList.add('campo-error');
    campo.setAttribute('aria-invalid', 'true');
    buscar(selectorMensaje).textContent = mensaje;
  }

  function limpiarError(campo, selectorMensaje) {
    campo.classList.remove('campo-error');
    campo.removeAttribute('aria-invalid');
    buscar(selectorMensaje).textContent = '';
  }

  function limpiarErrores() {
    limpiarError(valorInput, '#error-valor');
    limpiarError(tipoSelect, '#error-tipo');
    limpiarError(presupuestoInput, '#error-presupuesto');
  }

  function renderizar() {
    mesSelect.value = String(mesSeleccionado);
    buscar('#mes-titulo').textContent = MESES[mesSeleccionado - 1];

    const presupuesto = estado.presupuestos[mesSeleccionado];
    const total = calcularTotalGastos(estado.gastos, mesSeleccionado);
    const ahorro = calcularAhorro(presupuesto, estado.gastos, mesSeleccionado);

    buscar('#total-gastado').textContent = formatearDinero(total);
    buscar('#presupuesto-mes').textContent = presupuesto
      ? formatearDinero(presupuesto)
      : 'Sin definir';
    buscar('#ahorro').textContent = formatearDinero(ahorro);
    presupuestoInput.value = presupuesto ? String(presupuesto) : '';

    const gastosDelMes = estado.gastos.filter((gasto) => gasto.mes === mesSeleccionado);

    buscar('#lista-gastos').innerHTML = gastosDelMes
      .map(
        (gasto) => `
          <li>
            <span class="gasto-tipo gasto-tipo-${gasto.tipo}">${ETIQUETAS_TIPO[gasto.tipo]}</span>
            <span class="gasto-valor">${formatearDinero(gasto.valor)}</span>
          </li>
        `,
      )
      .join('');

    buscar('#lista-vacia').hidden = gastosDelMes.length > 0;
  }

  mesSelect.addEventListener('change', () => {
    mesSeleccionado = Number(mesSelect.value);
    limpiarErrores();
    renderizar();
  });

  formGasto.addEventListener('submit', (evento) => {
    evento.preventDefault();
    limpiarError(valorInput, '#error-valor');
    limpiarError(tipoSelect, '#error-tipo');

    const errores = validarGasto(valorInput.value, tipoSelect.value);

    if (Object.keys(errores).length > 0) {
      if (errores.valor) {
        marcarError(valorInput, '#error-valor', errores.valor);
      }
      if (errores.tipo) {
        marcarError(tipoSelect, '#error-tipo', errores.tipo);
      }
      return;
    }

    estado.gastos.push({
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      mes: mesSeleccionado,
      valor: Number(valorInput.value.trim()),
      tipo: tipoSelect.value,
    });

    guardarEstado(estado, almacenamiento);
    formGasto.reset();
    renderizar();
  });

  formPresupuesto.addEventListener('submit', (evento) => {
    evento.preventDefault();
    limpiarError(presupuestoInput, '#error-presupuesto');

    const errores = validarPresupuesto(presupuestoInput.value);

    if (errores.presupuesto) {
      marcarError(presupuestoInput, '#error-presupuesto', errores.presupuesto);
      return;
    }

    estado.presupuestos[mesSeleccionado] = Number(presupuestoInput.value.trim());
    guardarEstado(estado, almacenamiento);
    renderizar();
  });

  valorInput.addEventListener('input', () => limpiarError(valorInput, '#error-valor'));
  tipoSelect.addEventListener('change', () => limpiarError(tipoSelect, '#error-tipo'));
  presupuestoInput.addEventListener('input', () => {
    limpiarError(presupuestoInput, '#error-presupuesto');
  });

  renderizar();
}

const contenedor = document.querySelector('#app');

if (contenedor) {
  renderizarApp(contenedor);
}
