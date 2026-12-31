import type { SFSymbol } from 'expo-symbols';

export type OfertaId = 'web' | 'paquete' | 'taller' | 'rancho' | 'fonda' | 'maestros' | 'repartidor' | 'caja';

export type Oferta = {
  id: OfertaId;
  corto: string;
  /** Nombre para elegirla en la hoja de anotar. */
  chip: string;
  nombre: string;
  detalle: string;
  /** Lo que lee el cliente. */
  promesa: string;
  precio: number;
  condicion: string;
  icono: SFSymbol;
  url: string;
  mensaje: string;
  /** Resultado del archivo de ejemplo de la propia plantilla. */
  ejemplo?: { grande: string; que: string; filas: readonly (readonly [string, string])[] };
  incluye?: readonly string[];
};

const PAGINA = 'https://app.centinelastechnology.com/plantillas/';

export const OFERTAS: readonly Oferta[] = [
  {
    id: 'web', corto: 'Revisión web', chip: 'Revisión web', nombre: 'Revisión de tu página web', detalle: 'Qué corregir en su página',
    promesa: 'Qué falla en tu página y qué corregir primero.', precio: 2204, condicion: 'IVA incluido', icono: 'magnifyingglass',
    url: 'https://wa.me/523481499095?text=Me%20interesa%20la%20revisi%C3%B3n%20web',
    mensaje: 'Hola. Reviso hasta 5 páginas de tu sitio y te digo qué falla, con prueba de cada punto, y qué corregir primero. Son $2,204 con IVA y se entrega en 5 días hábiles desde que se reciben el pago y la lista de páginas. No incluye hacer los arreglos.',
    incluye: ['Hasta 5 páginas públicas de tu sitio', 'Cada falla con su prueba', 'Qué conviene corregir primero', 'Entrega en 5 días hábiles desde el pago y la lista de páginas', 'No incluye hacer los arreglos'],
  },
  {
    id: 'paquete', corto: 'Paquete Hojalista', chip: 'Paquete', nombre: 'Paquete de 5 plantillas', detalle: 'Cinco hojas para sus cuentas',
    promesa: 'Las cuentas básicas de tu negocio, en cinco hojas.', precio: 599, condicion: 'un solo pago, para Excel', icono: 'square.stack.3d.up', url: `${PAGINA}#paquete`,
    mensaje: 'Te paso el paquete de 5 plantillas de Excel: flujo de efectivo, cotizador, inventario, costo de recetas y precio para vender en línea. Son $599, un solo pago:',
    ejemplo: { grande: '$9,146.60', que: 'total de una cotización', filas: [['Suma', '$8,300.00'], ['Descuento de 5%', '$415.00'], ['IVA', '$1,261.60'], ['Anticipo de 50%', '$4,573.30']] },
  },
  {
    id: 'taller', corto: 'Taller mecánico', chip: 'Taller', nombre: 'Control de taller mecánico', detalle: 'Órdenes, saldos y ganancia',
    promesa: 'Cuánto ganaste, quién te debe y qué falta entregar.', precio: 249, condicion: 'un solo pago, para Excel', icono: 'wrench.adjustable', url: `${PAGINA}#taller`,
    mensaje: 'Te paso la hoja de Excel para llevar tu taller: órdenes, quién te debe y cuánto ganaste en el mes. Son $249, un solo pago:',
    ejemplo: { grande: '$1,880', que: 'ganancia antes de renta y sueldos', filas: [['Total de las órdenes', '$3,370'], ['Pagado', '$2,100'], ['Te deben', '$1,270']] },
  },
  {
    id: 'rancho', corto: 'Rancho lechero', chip: 'Rancho', nombre: 'Control de rancho lechero', detalle: 'Lo que cuesta y deja cada litro',
    promesa: 'Cuánto te cuesta cada litro y cuánto te deja.', precio: 249, condicion: 'un solo pago, para Excel', icono: 'drop', url: `${PAGINA}#rancho`,
    mensaje: 'Te paso la hoja de Excel para tu rancho: litros, gastos, partos, y cuánto te cuesta y te deja cada litro. Son $249, un solo pago:',
    ejemplo: { grande: '$3.23', que: 'te deja cada litro', filas: [['Litros del mes', '1,108'], ['Costo por litro', '$7.27'], ['Queda antes de impuestos', '$3,584']] },
  },
  {
    id: 'fonda', corto: 'Fonda o cocina', chip: 'Fonda', nombre: 'Control de fonda o cocina', detalle: 'Qué platillo deja y cuál no',
    promesa: 'Cuántas comidas tienes que vender al día para no perder.', precio: 199, condicion: 'un solo pago, para Excel', icono: 'fork.knife', url: `${PAGINA}#fonda`,
    mensaje: 'Te paso la hoja de Excel para tu negocio de comida: te dice qué platillo deja y cuántas porciones necesitas vender al día para no perder. Son $199, un solo pago:',
    ejemplo: { grande: '16', que: 'porciones al día para no perder', filas: [['Ventas del mes', '$12,230'], ['Queda antes de gastos fijos', '$7,997'], ['Deja cada porción, en promedio', '$44.30']] },
  },
  {
    id: 'maestros', corto: 'Grupo de primaria', chip: 'Primaria', nombre: 'Lista y calificaciones de primaria', detalle: 'Lista, asistencia y calificaciones',
    promesa: 'Asistencia y calificaciones de tu grupo en un solo archivo.', precio: 149, condicion: 'un solo pago, para Excel', icono: 'checklist', url: `${PAGINA}#maestros`,
    mensaje: 'Te paso el archivo de Excel para tu grupo de primaria: lista, asistencia por mes y calificaciones de los tres periodos, hasta 45 alumnos. Son $149, un solo pago. No sustituye la boleta oficial:',
    ejemplo: { grande: '7.8', que: 'promedio final del grupo', filas: [['Alumnos activos', '11'], ['Asistencia del grupo', '95.6%'], ['Alumnos con asistencia baja', '1']] },
  },
  {
    id: 'repartidor', corto: 'Repartidor en moto', chip: 'Moto', nombre: 'Ganancia real del repartidor', detalle: 'Lo que gana de verdad por hora',
    promesa: 'Cuánto te queda por hora después de gasolina y mantenimiento.', precio: 99, condicion: 'un solo pago, para Excel', icono: 'scooter', url: `${PAGINA}#repartidor`,
    mensaje: 'Te paso la hoja de Excel para repartidores: te dice cuánto te queda por hora ya sin gasolina ni mantenimiento, y qué app te conviene más. Son $99, un solo pago:',
    ejemplo: { grande: '$82.46', que: 'por hora, antes de gastos fijos', filas: [['Te pagaron, con propinas', '$1,135'], ['Gasolina y otros gastos', '$111'], ['Guarda para mantenimiento', '$34']] },
  },
];

export const REGALO: Oferta = {
  id: 'caja', corto: 'Corte de caja', chip: 'Hoja gratis', nombre: 'Corte de caja diario', detalle: 'Cuenta el cajón y dice si cuadra',
  promesa: 'Cuenta billetes y monedas, y te dice si falta o sobra.', precio: 0, condicion: 'sin registro ni correo', icono: 'banknote', url: PAGINA,
  mensaje: 'Te regalo esta hoja de Excel para hacer el corte de caja: cuentas billetes y monedas, y te dice si cuadra, falta o sobra. No pide correo ni registro:',
  ejemplo: { grande: '$50', que: 'faltan en la caja', filas: [['Debería haber', '$3,349'], ['Contaste', '$3,299']] },
};

export const TODAS: readonly Oferta[] = [REGALO, ...OFERTAS];

export function buscarOferta(id: string | string[] | undefined): Oferta | undefined {
  return TODAS.find((o) => o.id === id);
}

/** La revisión no tiene página propia: su enlace abre un WhatsApp con CENTINELA y no se manda en el mensaje. */
export function textoParaMandar(o: Oferta): string {
  return o.id === 'web' ? o.mensaje : `${o.mensaje} ${o.url}`;
}
export function enlaceWhatsApp(o: Oferta): string {
  return `https://wa.me/?text=${encodeURIComponent(textoParaMandar(o))}`;
}
