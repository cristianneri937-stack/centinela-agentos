import assert from 'node:assert/strict';
import { test } from 'node:test';
import { caja, hora, leerNumero, litro, pesos, platillo, reparacion } from '../src/datos/calculos.ts';
import { diaDe, faseDe, fechaLarga, saludo } from '../src/datos/metas.ts';
import { leerRegistro, totales } from '../src/datos/registro.ts';

test('pesos', () => {
  assert.equal(pesos(18000), '$18,000');
  assert.equal(pesos(1234567.5), '$1,234,567.50');
  assert.equal(pesos(-50), '-$50');
  assert.equal(pesos(-0.001), '$0');
  assert.equal(pesos(7.2653, 2), '$7.27');
  assert.equal(pesos(1.005, 2), '$1.01');
});

test('leerNumero nunca da NaN', () => {
  assert.equal(leerNumero('$18,000'), 18000);
  assert.equal(leerNumero('7.27'), 7.27);
  assert.equal(leerNumero('.5'), 0.5);
  assert.equal(leerNumero('1.2.3'), 1.23);
  for (const t of ['', 'abc', '-', '.', '$']) assert.equal(leerNumero(t), 0);
});

test('platillo contra una cuenta paso a paso', () => {
  assert.equal(platillo({ precio: 95, costo: 38, fijos: 18000, dias: 26 }).grande, '13');
  assert.match(platillo({ precio: 95, costo: 38, fijos: 18000, dias: 26 }).nota, /316 al mes/);
  assert.equal(platillo({ precio: 38, costo: 38, fijos: 1, dias: 26 }).grande, 'Pierde');
  assert.equal(platillo({ precio: 95, costo: 38, fijos: 18000, dias: 0 }).grande, '—');
  for (let i = 0; i < 3000; i += 1) {
    const precio = 1 + Math.floor(Math.random() * 300), costo = Math.floor(Math.random() * precio), fijos = Math.floor(Math.random() * 60000), dias = 1 + Math.floor(Math.random() * 31);
    let mes = 0; while (mes * (precio - costo) < fijos) mes += 1;
    let dia = 0; while (dia * dias < mes) dia += 1;
    assert.equal(Number(platillo({ precio, costo, fijos, dias }).grande.replace(/,/g, '')), dia);
  }
});

test('litro, igual que la plantilla de rancho', () => {
  const r = litro({ litros: 1108, gastos: 8050, precio: 10.5 });
  assert.equal(r.grande, '$7.27');
  assert.equal(r.nota, 'Deja $3.23 por litro. Son $3,584 al mes.');
  assert.equal(litro({ litros: 100, gastos: 2000, precio: 10 }).tono, 'alerta');
  assert.equal(litro({ litros: 0, gastos: 1, precio: 1 }).grande, '—');
});

test('reparación, hora y caja', () => {
  assert.equal(reparacion({ refacciones: 1000, margen: 30, horas: 3, tarifa: 250, otros: 50 }).grande, '$2,100');
  const h = hora({ ingreso: 1135, horas: 12, gasolina: 96, mantenimiento: 34.494444, otros: 15 });
  assert.equal(h.grande, '$82.46');
  assert.match(h.nota, /Parecían \$94\.58/);
  assert.equal(hora({ ingreso: 1, horas: 0, gasolina: 0, mantenimiento: 0, otros: 0 }).grande, '—');
  assert.equal(caja({ fondo: 500, ventas: 3200, salidas: 351, contado: 3299 }).grande, '$50');
  assert.equal(caja({ fondo: 500, ventas: 3200, salidas: 351, contado: 3299 }).frase, 'faltan en la caja');
  assert.equal(caja({ fondo: 0.1, ventas: 0.2, salidas: 0, contado: 0.3 }).grande, 'Cuadra');
});

test('fases y fechas', () => {
  const a = faseDe(new Date(2026, 11, 31, 23, 59));
  assert.deepEqual([a.total, a.pasados, a.quedan, a.fase.cobros], [17, 0, 17, 3]);
  const b = faseDe(new Date(2027, 0, 17, 0, 1));
  assert.deepEqual([b.pasados, b.quedan], [17, 0]);
  assert.equal(faseDe(new Date(2027, 0, 18)).fase.cobros, 15);
  assert.equal(faseDe(new Date(2028, 0, 1)).quedan, 0);
  assert.equal(diaDe('2027-01-17') - diaDe('2026-12-31'), 17);
  assert.equal(fechaLarga(new Date(2026, 11, 31)), 'Jueves 31 de diciembre');
  assert.deepEqual([4, 5, 12, 19].map(saludo), ['Buenas noches', 'Buenos días', 'Buenas tardes', 'Buenas noches']);
});

test('lo guardado dañado no tira la app', () => {
  for (const t of [null, '', '{', '[]', '{"notas":3}', '{"notas":[null,{"id":1}]}']) assert.deepEqual(leerRegistro(t, 5), { notas: [], paso: 0 });
  const buena = { id: 'a', tipo: 'cobro', fecha: '2027-01-02T10:00:00.000Z', negocio: 'Taller', oferta: 'taller', monto: 249 };
  const r = leerRegistro(JSON.stringify({ notas: [buena, { ...buena, monto: 'x' }, { ...buena, oferta: 'zzz' }], paso: 99 }), 5);
  assert.equal(r.notas.length, 1);
  assert.equal(r.paso, 5);
  assert.deepEqual(totales(r.notas), { cobros: 1, platicas: 0, dinero: 249 });
});
