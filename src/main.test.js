import { beforeEach, describe, expect, it } from 'vitest';
import { renderizarApp } from './main.js';
import { CLAVE_ALMACENAMIENTO } from './logica.js';

const ANIO = 2026;

function montar(opciones = {}) {
  const contenedor = document.createElement('div');
  renderizarApp(contenedor, {
    anio: ANIO,
    mesInicial: 1,
    almacenamiento: localStorage,
    ...opciones,
  });
  return contenedor;
}

function enviar(contenedor, selector) {
  contenedor
    .querySelector(selector)
    .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
}

function anotar(contenedor, valor, tipo) {
  contenedor.querySelector('#valor').value = valor;
  contenedor.querySelector('#tipo').value = tipo;
  enviar(contenedor, '#form-gasto');
}

function definirPresupuesto(contenedor, valor) {
  contenedor.querySelector('#presupuesto').value = valor;
  enviar(contenedor, '#form-presupuesto');
}

function seleccionarMes(contenedor, mes) {
  const selector = contenedor.querySelector('#mes');
  selector.value = String(mes);
  selector.dispatchEvent(new Event('change', { bubbles: true }));
}

function gastosVisibles(contenedor) {
  return [...contenedor.querySelectorAll('#lista-gastos li')];
}

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = '';
});

describe('Control de gastos', () => {
  it('muestra el título de la página', () => {
    const contenedor = montar();

    expect(contenedor.querySelector('h1').textContent).toBe('Control de gastos');
  });

  it('CA-01: anota un gasto entero con tipo y lo muestra en la lista del mes', () => {
    const contenedor = montar();

    anotar(contenedor, '50000', 'variable');

    const items = gastosVisibles(contenedor);
    expect(items).toHaveLength(1);
    expect(items[0].textContent).toContain('Variable');
    expect(items[0].textContent).toContain('$50.000');
  });

  it('CA-02: sin tipo, marca el campo en rojo y no guarda el gasto', () => {
    const contenedor = montar();

    anotar(contenedor, '50000', '');

    expect(contenedor.querySelector('#tipo').classList.contains('campo-error')).toBe(true);
    expect(contenedor.querySelector('#error-tipo').textContent).not.toBe('');
    expect(gastosVisibles(contenedor)).toHaveLength(0);
    expect(JSON.parse(localStorage.getItem(CLAVE_ALMACENAMIENTO))?.gastos ?? []).toHaveLength(0);
  });

  it.each(['0', '-1', '1.5', '100,5', 'abc', ''])(
    'CA-03: rechaza el valor %s y marca el campo en rojo',
    (valor) => {
      const contenedor = montar();

      anotar(contenedor, valor, 'fijo');

      expect(contenedor.querySelector('#valor').classList.contains('campo-error')).toBe(true);
      expect(contenedor.querySelector('#error-valor').textContent).not.toBe('');
      expect(gastosVisibles(contenedor)).toHaveLength(0);
      expect(JSON.parse(localStorage.getItem(CLAVE_ALMACENAMIENTO))?.gastos ?? []).toHaveLength(0);
    },
  );

  it('CA-04: muestra el total gastado del mes seleccionado', () => {
    const contenedor = montar();

    anotar(contenedor, '400000', 'fijo');
    anotar(contenedor, '100000', 'variable');

    expect(contenedor.querySelector('#total-gastado').textContent).toBe('$500.000');
  });

  it('CA-05: muestra el ahorro del mes (1.000.000 − 400.000 fijos → 90.000)', () => {
    const contenedor = montar();

    definirPresupuesto(contenedor, '1000000');
    anotar(contenedor, '400000', 'fijo');

    expect(contenedor.querySelector('#ahorro').textContent).toBe('$90.000');
  });

  it('CA-06: si los gastos fijos igualan o superan el presupuesto, el ahorro es 0', () => {
    const contenedor = montar();

    definirPresupuesto(contenedor, '400000');
    anotar(contenedor, '400000', 'fijo');
    expect(contenedor.querySelector('#ahorro').textContent).toBe('$0');

    anotar(contenedor, '50000', 'fijo');
    expect(contenedor.querySelector('#ahorro').textContent).toBe('$0');
  });

  it('CA-07: si no hay presupuesto definido, el ahorro es 0', () => {
    const contenedor = montar();

    anotar(contenedor, '400000', 'fijo');

    expect(contenedor.querySelector('#presupuesto-mes').textContent).toBe('Sin definir');
    expect(contenedor.querySelector('#ahorro').textContent).toBe('$0');
  });

  it('CA-08: permite definir un presupuesto distinto para cada mes', () => {
    const contenedor = montar();

    definirPresupuesto(contenedor, '1000000');
    seleccionarMes(contenedor, 2);
    definirPresupuesto(contenedor, '2000000');

    seleccionarMes(contenedor, 1);
    expect(contenedor.querySelector('#presupuesto-mes').textContent).toBe('$1.000.000');
    expect(contenedor.querySelector('#presupuesto').value).toBe('1000000');

    seleccionarMes(contenedor, 2);
    expect(contenedor.querySelector('#presupuesto-mes').textContent).toBe('$2.000.000');
    expect(contenedor.querySelector('#presupuesto').value).toBe('2000000');
  });

  it('CA-09: permite consultar los gastos de enero a diciembre', () => {
    const contenedor = montar();

    anotar(contenedor, '10000', 'variable');
    seleccionarMes(contenedor, 12);
    anotar(contenedor, '99000', 'fijo');

    for (let mes = 1; mes <= 12; mes += 1) {
      seleccionarMes(contenedor, mes);
      const items = gastosVisibles(contenedor);

      if (mes === 1) {
        expect(items).toHaveLength(1);
        expect(items[0].textContent).toContain('$10.000');
      } else if (mes === 12) {
        expect(items).toHaveLength(1);
        expect(items[0].textContent).toContain('$99.000');
      } else {
        expect(items).toHaveLength(0);
      }
    }
  });

  it('CA-10: conserva gastos y presupuestos al recargar la página', () => {
    const primeraCarga = montar();
    definirPresupuesto(primeraCarga, '1000000');
    anotar(primeraCarga, '400000', 'fijo');

    const guardado = JSON.parse(localStorage.getItem(CLAVE_ALMACENAMIENTO));
    expect(guardado.gastos).toHaveLength(1);
    expect(guardado.presupuestos['1']).toBe(1000000);

    const segundaCarga = montar();

    expect(gastosVisibles(segundaCarga)).toHaveLength(1);
    expect(segundaCarga.querySelector('#total-gastado').textContent).toBe('$400.000');
    expect(segundaCarga.querySelector('#presupuesto-mes').textContent).toBe('$1.000.000');
    expect(segundaCarga.querySelector('#ahorro').textContent).toBe('$90.000');
  });

  it('CA-11: si no hay gastos anotados, la lista se ve vacía', () => {
    const contenedor = montar();

    expect(gastosVisibles(contenedor)).toHaveLength(0);
    expect(contenedor.querySelector('#lista-vacia').hidden).toBe(false);
  });
});
