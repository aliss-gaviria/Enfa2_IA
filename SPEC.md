# Control de gastos

## Objetivo

Ayudar a una persona a controlar sus gastos de forma personal, para que deje de gastar en cosas innecesarias y no olvide reservar dinero para lo importante. La aplicación le permite anotar sus gastos, ver el total del mes y saber cuánto debería ahorrar.

## Alcance

- Anotar gastos, indicando el valor y su tipo.
- Ver el total gastado en el mes.
- Ver cuánto debería ahorrar en el mes.
- Definir un presupuesto para cada mes.
- Consultar los gastos de todos los meses del año.
- Conservar los datos al cerrar o recargar la página.

## Fuera de alcance

- No se conecta con el banco.
- No tiene usuarios ni contraseñas.

## Reglas de negocio

- Todo gasto debe tener un tipo.
- No se pueden anotar gastos con valor negativo, cero o con decimales; solo se permiten pesos enteros.
- Cada mes tiene su propio presupuesto.
- El ahorro del mes es el 15 % de lo que queda después de restar los gastos fijos al presupuesto del mes.
- Si los gastos fijos son iguales o mayores que el presupuesto, el ahorro es 0.
- Si no hay presupuesto definido para el mes, el ahorro es 0.
- Los gastos y presupuestos se conservan y se pueden consultar los de todos los meses del año.

## Criterios de aceptación

- CA-01: Se puede anotar un gasto con un valor entero en pesos y un tipo; el gasto queda en la lista del mes.
- CA-02: Si se intenta guardar un gasto sin tipo, el campo se marca en rojo y el gasto no se guarda.
- CA-03: Si se intenta guardar un gasto con valor 0, negativo o con decimales, se marca en rojo y el gasto no se guarda.
- CA-04: La aplicación muestra el total gastado del mes seleccionado.
- CA-05: La aplicación muestra el ahorro del mes. Ejemplo: presupuesto de 1.000.000 y gastos fijos de 400.000 → ahorro de 90.000.
- CA-06: Si los gastos fijos son iguales o mayores que el presupuesto, el ahorro muestra 0.
- CA-07: Si no hay presupuesto definido, el ahorro muestra 0.
- CA-08: Se puede definir un presupuesto distinto para cada mes.
- CA-09: Se pueden consultar los gastos de enero a diciembre del año.
- CA-10: Al cerrar o recargar la página, los gastos y presupuestos siguen ahí.
- CA-11: Si no hay gastos anotados, la lista se ve vacía.

## Preguntas abiertas

- ¿Cómo se elige el mes al anotar un gasto: se usa el mes actual o la persona puede elegir otro?
- ¿Qué tipos de gasto existen, además de "fijo"? ¿Son una lista fija o los crea la persona?
- ¿El total gastado del mes incluye también los gastos fijos?
- ¿Se pueden editar o borrar gastos?
- ¿Cómo se redondea el 15 % cuando no da un peso exacto?
- ¿Qué pasa con los datos de años anteriores?
- ¿Cómo se muestra el dinero: por ejemplo, "$1.500" o "1500 COP"?
