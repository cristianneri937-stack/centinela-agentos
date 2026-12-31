import Storage from 'expo-sqlite/kv-store';
import { createContext, use, useCallback, useMemo, useState, type ReactNode } from 'react';
import { Alert } from 'react-native';
import { PASOS } from '@/datos/pasos';
import { leerRegistro, totales, VACIO, type Nota, type Registro } from '@/datos/registro';

const CLAVE = 'avance.v1';

type SinSello<T> = T extends Nota ? Omit<T, 'id' | 'fecha'> : never;
export type NotaNueva = SinSello<Nota>;

type Valor = Registro & {
  cobros: number; platicas: number; dinero: number;
  anotar: (n: NotaNueva) => boolean;
  borrar: (id: string) => void;
  moverPaso: (paso: number) => void;
};

const Contexto = createContext<Valor | null>(null);

function cargar(): Registro {
  try { return leerRegistro(Storage.getItemSync(CLAVE), PASOS.length); } catch { return VACIO; }
}

export function ProveedorAvance({ children }: { children: ReactNode }) {
  const [r, setR] = useState<Registro>(cargar);

  const guardar = useCallback((nuevo: Registro): boolean => {
    try {
      Storage.setItemSync(CLAVE, JSON.stringify(nuevo));
      setR(nuevo);
      return true;
    } catch {
      Alert.alert('No se guardó', 'Tu iPhone puede estar sin espacio. Libera un poco y vuelve a intentarlo.');
      return false;
    }
  }, []);

  const valor = useMemo<Valor>(() => ({
    ...r,
    ...totales(r.notas),
    anotar: (n) => {
      const ahora = new Date();
      const nota = { ...n, id: `${ahora.getTime()}-${Math.random().toString(36).slice(2, 8)}`, fecha: ahora.toISOString() } as Nota;
      return guardar({ ...r, notas: [nota, ...r.notas] });
    },
    borrar: (id) => { guardar({ ...r, notas: r.notas.filter((x) => x.id !== id) }); },
    moverPaso: (paso) => { guardar({ ...r, paso: Math.min(PASOS.length, Math.max(0, paso)) }); },
  }), [r, guardar]);

  return <Contexto value={valor}>{children}</Contexto>;
}

export function useAvance(): Valor {
  const v = use(Contexto);
  if (!v) throw new Error('Falta ProveedorAvance');
  return v;
}
