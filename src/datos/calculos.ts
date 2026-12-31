/** Cálculos de la pestaña Calcular. Funciones puras: sin red, sin pantalla y con pruebas en tests/. */

export type Resultado = {
  /** Lo que se lee en grande. */
  grande: string;
  frase: string;
  nota: string;
  tono: 'bien' | 'alerta';
};

export function pesos(n: number, decimales?: number): string {
  const redondo = Math.round((Math.abs(n) + Number.EPSILON) * 100) / 100;
  const d = decimales ?? (Number.isInteger(redondo) ? 0 : 2);
  const [entero = '0', fraccion] = redondo.toFixed(d).split('.');
  const miles = entero.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const signo = n < 0 && Number(redondo.toFixed(d)) !== 0 ? '-' : '';
  return `${signo}$${miles}${fraccion ? `.${fraccion}` : ''}`;
}

export function entero(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** Lee lo que escribe una persona: «$18,000», «7.27» o vacío. Nunca devuelve NaN. */
export function leerNumero(texto: string): number {
  const limpio = texto.replace(/[^\d.]/g, '');
  const [a = '', ...resto] = limpio.split('.');
  const n = Number(resto.length ? `${a || '0'}.${resto.join('')}` : a);
  return Number.isFinite(n) ? Math.min(n, 99_999_999) : 0;
}

const falta = (frase: string): Resultado => ({ grande: '—', frase, nota: 'Llena los datos de abajo.', tono: 'alerta' });

export function platillo(v: { precio: number; costo: number; fijos: number; dias: number }): Resultado {
  if (v.precio <= 0 || v.dias <= 0) return falta('Falta el precio o los días que abre.');
  const deja = v.precio - v.costo;
  if (deja <= 0) {
    return { grande: 'Pierde', frase: 'cuesta igual o más de lo que cobra', nota: 'Hay que subir el precio o bajar el costo.', tono: 'alerta' };
  }
  const mes = Math.ceil(v.fijos / deja);
  const dia = Math.ceil(mes / v.dias);
  return {
    grande: entero(dia),
    frase: dia === 1 ? 'porción al día para no perder' : 'porciones al día para no perder',
    nota: `Cada una deja ${pesos(deja)}. Son ${entero(mes)} al mes.`,
    tono: 'bien',
  };
}

export function litro(v: { litros: number; gastos: number; precio: number }): Resultado {
  if (v.litros <= 0) return falta('Faltan los litros del mes.');
  const costo = v.gastos / v.litros;
  const deja = v.precio - costo;
  const total = v.precio * v.litros - v.gastos;
  return {
    grande: pesos(costo, 2),
    frase: 'cuesta producir cada litro',
    nota: deja >= 0 ? `Deja ${pesos(deja, 2)} por litro. Son ${pesos(total, 0)} al mes.` : `Se pierden ${pesos(-deja, 2)} por litro. Son ${pesos(-total, 0)} al mes.`,
    tono: deja >= 0 ? 'bien' : 'alerta',
  };
}

export function reparacion(v: { refacciones: number; margen: number; horas: number; tarifa: number; otros: number }): Resultado {
  const cobroRef = v.refacciones * (1 + v.margen / 100);
  const mano = v.horas * v.tarifa;
  const total = cobroRef + mano + v.otros;
  if (total <= 0) return falta('Faltan las refacciones o las horas.');
  return {
    grande: pesos(total, 0),
    frase: 'es lo que hay que cobrar',
    nota: `Mano de obra ${pesos(mano, 0)}. Ganancia en refacciones ${pesos(cobroRef - v.refacciones, 0)}.`,
    tono: 'bien',
  };
}

export function hora(v: { ingreso: number; horas: number; gasolina: number; mantenimiento: number; otros: number }): Resultado {
  if (v.horas <= 0) return falta('Faltan las horas trabajadas.');
  const queda = v.ingreso - v.gasolina - v.mantenimiento - v.otros;
  const real = queda / v.horas;
  return {
    grande: pesos(real, Math.abs(real) >= 100 ? 0 : 2),
    frase: 'quedan de verdad por hora',
    nota: `Parecían ${pesos(v.ingreso / v.horas, 2)}. En total quedan ${pesos(queda, 0)}.`,
    tono: real > 0 ? 'bien' : 'alerta',
  };
}

export function caja(v: { fondo: number; ventas: number; salidas: number; contado: number }): Resultado {
  const debe = v.fondo + v.ventas - v.salidas;
  const dif = Math.round((v.contado - debe) * 100) / 100;
  const nota = `Debería haber ${pesos(debe)} y contaste ${pesos(v.contado)}.`;
  if (dif === 0) return { grande: 'Cuadra', frase: 'la caja está completa', nota, tono: 'bien' };
  return { grande: pesos(Math.abs(dif)), frase: dif < 0 ? 'faltan en la caja' : 'sobran en la caja', nota, tono: 'alerta' };
}
