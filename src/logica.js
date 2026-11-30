export const CLAVE_ALMACENAMIENTO = 'control-gastos-v1';
export const PORCENTAJE_AHORRO = 15;
export const TIPOS = ['fijo', 'variable'];
export const ETIQUETAS_TIPO = {
  fijo: 'Fijo',
  variable: 'Variable',
};
export const MESES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

export function crearEstadoInicial(anio = new Date().getFullYear()) {
  return { anio, gastos: [], presupuestos: {} };
}

export function esEnteroPositivo(valor) {
  const texto = String(valor ?? '').trim();
  return /^\d+$/.test(texto) && Number(texto) > 0;
}

export function validarGasto(valor, tipo) {
  const errores = {};

  if (!TIPOS.includes(tipo)) {
    errores.tipo = 'Selecciona un tipo de gasto.';
  }

  if (!esEnteroPositivo(valor)) {
    errores.valor = 'Escribe un valor entero mayor que 0, sin decimales.';
  }

  return errores;
}

export function validarPresupuesto(valor) {
  if (esEnteroPositivo(valor)) {
    return {};
  }

  return { presupuesto: 'Escribe un presupuesto entero mayor que 0, sin decimales.' };
}

export function calcularTotalGastos(gastos, mes) {
  return gastos
    .filter((gasto) => gasto.mes === mes)
    .reduce((total, gasto) => total + gasto.valor, 0);
}

export function calcularGastosFijos(gastos, mes) {
  return gastos
    .filter((gasto) => gasto.mes === mes && gasto.tipo === 'fijo')
    .reduce((total, gasto) => total + gasto.valor, 0);
}

export function calcularAhorro(presupuesto, gastos, mes) {
  if (!esEnteroPositivo(presupuesto)) {
    return 0;
  }

  const fijos = calcularGastosFijos(gastos, mes);

  if (fijos >= Number(presupuesto)) {
    return 0;
  }

  return Math.max(
    0,
    Math.round(((Number(presupuesto) - fijos) * PORCENTAJE_AHORRO) / 100),
  );
}

export function formatearDinero(valor) {
  const numero = Math.trunc(Number(valor) || 0);
  const signo = numero < 0 ? '-' : '';
  const digitos = String(Math.abs(numero)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  return `${signo}$${digitos}`;
}

function obtenerAlmacenamiento() {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
}

export function guardarEstado(estado, almacenamiento = obtenerAlmacenamiento()) {
  if (!almacenamiento) {
    return;
  }

  try {
    almacenamiento.setItem(CLAVE_ALMACENAMIENTO, JSON.stringify(estado));
  } catch {
    // Sin persistencia disponible: la aplicación sigue funcionando en memoria.
  }
}

function esGastoGuardadoValido(gasto) {
  return (
    gasto
    && Number.isInteger(gasto.mes)
    && gasto.mes >= 1
    && gasto.mes <= 12
    && Number.isInteger(gasto.valor)
    && gasto.valor > 0
    && TIPOS.includes(gasto.tipo)
  );
}

function sanearPresupuestos(presupuestos) {
  const resultado = {};

  if (!presupuestos || typeof presupuestos !== 'object') {
    return resultado;
  }

  for (const [mes, valor] of Object.entries(presupuestos)) {
    const numeroMes = Number(mes);

    if (
      Number.isInteger(numeroMes)
      && numeroMes >= 1
      && numeroMes <= 12
      && Number.isInteger(valor)
      && valor > 0
    ) {
      resultado[numeroMes] = valor;
    }
  }

  return resultado;
}

export function cargarEstado(
  almacenamiento = obtenerAlmacenamiento(),
  anio = new Date().getFullYear(),
) {
  if (!almacenamiento) {
    return crearEstadoInicial(anio);
  }

  try {
    const crudo = almacenamiento.getItem(CLAVE_ALMACENAMIENTO);

    if (!crudo) {
      return crearEstadoInicial(anio);
    }

    const datos = JSON.parse(crudo);

    if (!datos || datos.anio !== anio || !Array.isArray(datos.gastos)) {
      return crearEstadoInicial(anio);
    }

    return {
      anio,
      gastos: datos.gastos.filter(esGastoGuardadoValido),
      presupuestos: sanearPresupuestos(datos.presupuestos),
    };
  } catch {
    return crearEstadoInicial(anio);
  }
}
