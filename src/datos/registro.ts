import type { OfertaId } from './ofertas';

export type Resultado = 'interesa' | 'despues' | 'no';
export type Nota =
  | { id: string; tipo: 'platica'; fecha: string; negocio: string; oferta: OfertaId; quedo: Resultado }
  | { id: string; tipo: 'cobro'; fecha: string; negocio: string; oferta: OfertaId; monto: number };
export type Registro = { notas: Nota[]; paso: number };

export const VACIO: Registro = { notas: [], paso: 0 };
export const QUEDO: Record<Resultado, string> = { interesa: 'Le interesa', despues: 'Después', no: 'No' };

const OFERTAS_ID = ['web', 'paquete', 'taller', 'rancho', 'fonda', 'maestros', 'repartidor', 'caja'];

function esNota(x: unknown): x is Nota {
  if (typeof x !== 'object' || x === null) return false;
  const n = x as Record<string, unknown>;
  const base = typeof n.id === 'string' && typeof n.negocio === 'string' && typeof n.fecha === 'string'
    && !Number.isNaN(Date.parse(n.fecha)) && OFERTAS_ID.includes(String(n.oferta));
  if (!base) return false;
  if (n.tipo === 'platica') return n.quedo === 'interesa' || n.quedo === 'despues' || n.quedo === 'no';
  return n.tipo === 'cobro' && typeof n.monto === 'number' && Number.isFinite(n.monto) && n.monto > 0;
}

/** Lee lo guardado sin confiar en que esté bien: lo dañado se descarta y lo demás se conserva. */
export function leerRegistro(texto: string | null, pasos: number): Registro {
  if (!texto) return VACIO;
  try {
    const d = JSON.parse(texto) as { notas?: unknown; paso?: unknown };
    const notas = Array.isArray(d.notas) ? d.notas.filter(esNota) : [];
    const paso = typeof d.paso === 'number' && Number.isInteger(d.paso) ? Math.min(pasos, Math.max(0, d.paso)) : 0;
    return { notas, paso };
  } catch {
    return VACIO;
  }
}

export function totales(notas: readonly Nota[]): { cobros: number; platicas: number; dinero: number } {
  let cobros = 0, platicas = 0, dinero = 0;
  for (const n of notas) {
    if (n.tipo === 'cobro') { cobros += 1; dinero += n.monto; } else platicas += 1;
  }
  return { cobros, platicas, dinero: Math.round(dinero * 100) / 100 };
}
