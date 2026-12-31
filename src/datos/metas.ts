/** Metas del plan. Son objetivos, no pronósticos. Los cobros y las pláticas se cuentan desde el inicio. */
export type Fase = { inicio: string; fin: string; cobros: number; platicas: number };

export const FASES: readonly [Fase, ...Fase[]] = [
  { inicio: '2026-12-31', fin: '2027-01-17', cobros: 3, platicas: 10 },
  { inicio: '2027-01-18', fin: '2027-03-31', cobros: 15, platicas: 50 },
];

const DIA = 86_400_000;

/** Número de día del calendario, sin que lo muevan la hora ni el horario de verano. */
export function diaLocal(d: Date): number {
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DIA);
}
export function diaDe(iso: string): number {
  const [a = 1970, m = 1, d = 1] = iso.split('-').map(Number);
  return Math.round(Date.UTC(a, m - 1, d) / DIA);
}

export type Avance = { fase: Fase; total: number; pasados: number; quedan: number };

export function faseDe(hoy: Date): Avance {
  const h = diaLocal(hoy);
  const fase = FASES.find((f) => h <= diaDe(f.fin)) ?? FASES[FASES.length - 1] ?? FASES[0];
  const total = diaDe(fase.fin) - diaDe(fase.inicio);
  const pasados = Math.min(total, Math.max(0, h - diaDe(fase.inicio)));
  return { fase, total, pasados, quedan: Math.max(0, diaDe(fase.fin) - h) };
}

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export function fechaLarga(d: Date): string {
  return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
}
export function fechaCorta(d: Date): string {
  return `${d.getDate()} de ${MESES[d.getMonth()]}`;
}
export function saludo(hora: number): string {
  if (hora >= 5 && hora < 12) return 'Buenos días';
  if (hora >= 12 && hora < 19) return 'Buenas tardes';
  return 'Buenas noches';
}
