import { beforeEach, describe, expect, it } from 'vitest';
import {
  CLAVE_ALMACENAMIENTO,
  calcularAhorro,
  calcularGastosFijos,
  calcularTotalGastos,
  cargarEstado,
  crearEstadoInicial,
  formatearDinero,
  guardarEstado,
  validarGasto,
} from './logica.js';

const gasto = (mes, valor, tipo = 'variable') => ({
  id: `${mes}-${valor}-${tipo}`,
  mes,
  valor,
  tipo,
});

describe('validarGasto', () => {
  it('acepta un valor entero positivo y un tipo válido', () => {
    expect(validarGasto('1500', 'fijo')).toEqual({});
    expect(validarGasto('1', 'variable')).toEqual({});
  });

  it('rechaza un tipo vacío o desconocido', () => {
    expect(validarGasto('1500', '')).toHaveProperty('tipo');
    expect(validarGasto('1500', 'otro')).toHaveProperty('tipo');
  });

  it.each(['0', '-1', '1.5', '100,5', '', 'abc', '1e3'])(
    'rechaza el valor %s',
    (valor) => {
      expect(validarGasto(valor, 'fijo')).toHaveProperty('valor');
    },
  );
});

describe('cálculos del mes', () => {
  const gastos = [
    gasto(1, 400000, 'fijo'),
    gasto(1, 100000, 'variable'),
    gasto(2, 50000, 'fijo'),
  ];

  it('suma todos los gastos del mes, fijos y variables', () => {
    expect(calcularTotalGastos(gastos, 1)).toBe(500000);
    expect(calcularTotalGastos(gastos, 2)).toBe(50000);
    expect(calcularTotalGastos(gastos, 3)).toBe(0);
  });

  it('suma solo los gastos fijos del mes', () => {
    expect(calcularGastosFijos(gastos, 1)).toBe(400000);
    expect(calcularGastosFijos(gastos, 3)).toBe(0);
  });

  it('calcula el 15 % de lo que queda después de los gastos fijos', () => {
    expect(calcularAhorro(1000000, gastos, 1)).toBe(90000);
  });

  it('devuelve 0 si los gastos fijos igualan o superan el presupuesto', () => {
    expect(calcularAhorro(400000, gastos, 1)).toBe(0);
    expect(calcularAhorro(300000, gastos, 1)).toBe(0);
  });

  it('devuelve 0 si no hay presupuesto definido', () => {
    expect(calcularAhorro(undefined, gastos, 1)).toBe(0);
    expect(calcularAhorro(null, gastos, 1)).toBe(0);
    expect(calcularAhorro(0, gastos, 1)).toBe(0);
  });

  it('redondea el ahorro al peso más cercano', () => {
    expect(calcularAhorro(1010, [], 1)).toBe(152);
    expect(calcularAhorro(1001, [], 1)).toBe(150);
  });
});

describe('formatearDinero', () => {
  it('usa punto de miles y el símbolo $', () => {
    expect(formatearDinero(1500)).toBe('$1.500');
    expect(formatearDinero(1000000)).toBe('$1.000.000');
    expect(formatearDinero(0)).toBe('$0');
  });
});

describe('persistencia', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('guarda y carga el estado del año actual', () => {
    const estado = {
      anio: 2026,
      gastos: [gasto(1, 100000, 'fijo')],
      presupuestos: { 1: 1000000 },
    };

    guardarEstado(estado, localStorage);

    expect(cargarEstado(localStorage, 2026)).toEqual(estado);
  });

  it('descarta los datos de otro año', () => {
    guardarEstado(
      { anio: 2025, gastos: [gasto(1, 100000, 'fijo')], presupuestos: { 1: 500 } },
      localStorage,
    );

    expect(cargarEstado(localStorage, 2026)).toEqual(crearEstadoInicial(2026));
  });

  it('devuelve un estado vacío si no hay datos o están corruptos', () => {
    expect(cargarEstado(localStorage, 2026)).toEqual(crearEstadoInicial(2026));

    localStorage.setItem(CLAVE_ALMACENAMIENTO, '{no es json');
    expect(cargarEstado(localStorage, 2026)).toEqual(crearEstadoInicial(2026));
  });
});
