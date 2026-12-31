import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View, type AccessibilityActionEvent } from 'react-native';
import { entero, leerNumero, pesos } from '@/datos/calculos';
import { Tocable, toque } from './Boton';
import { Texto } from './Texto';
import { C, JOST } from './tema';

export type Definicion = { clave: string; nombre: string; paso: number; tope?: number; tipo?: 'pesos' | 'numero' | 'porciento' };

function mostrar(v: number, tipo: Definicion['tipo'] = 'pesos'): string {
  if (tipo === 'pesos') return pesos(v);
  const n = Number.isInteger(v) ? entero(v) : String(Math.round(v * 100) / 100);
  return tipo === 'porciento' ? `${n}%` : n;
}

/** Un número que se cambia con − y + (también dejando el dedo) o escribiéndolo. */
export function Campo({ d, valor, cambiar }: { d: Definicion; valor: number; cambiar: (v: number) => void }) {
  const [texto, setTexto] = useState<string | null>(null);
  const actual = useRef(valor);
  const reloj = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => { actual.current = valor; }, [valor]);

  const poner = (v: number) => {
    const n = Math.min(d.tope ?? 99_999_999, Math.max(0, Math.round(v * 100) / 100));
    if (n === actual.current) return;
    actual.current = n;
    cambiar(n);
  };
  const mover = (signo: number) => { toque(); poner(actual.current + signo * d.paso); };
  const parar = () => { if (reloj.current) clearTimeout(reloj.current); reloj.current = null; };
  const seguir = (signo: number) => {
    parar();
    const vuelta = () => { mover(signo); reloj.current = setTimeout(vuelta, 80); };
    vuelta();
  };
  useEffect(() => parar, []);

  const accion = (e: AccessibilityActionEvent) => mover(e.nativeEvent.actionName === 'increment' ? 1 : -1);

  return (
    <View style={s.fila}>
      <Texto style={s.nombre}>{d.nombre}</Texto>
      <Signo signo="−" nombre={`Bajar ${d.nombre.toLowerCase()}`} onPress={() => mover(-1)} onLongPress={() => seguir(-1)} onPressOut={parar} />
      <TextInput
        accessibilityLabel={d.nombre}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={accion}
        value={texto ?? mostrar(valor, d.tipo)}
        onFocus={() => setTexto(valor ? String(valor) : '')}
        onChangeText={(t) => { setTexto(t); poner(leerNumero(t)); }}
        onBlur={() => setTexto(null)}
        keyboardType="decimal-pad"
        keyboardAppearance="dark"
        selectTextOnFocus
        selectionColor={C.coral}
        maxFontSizeMultiplier={1.15}
        style={s.valor}
      />
      <Signo signo="+" nombre={`Subir ${d.nombre.toLowerCase()}`} onPress={() => mover(1)} onLongPress={() => seguir(1)} onPressOut={parar} />
    </View>
  );
}

function Signo({ signo, nombre, onPress, onLongPress, onPressOut }: { signo: string; nombre: string; onPress: () => void; onLongPress: () => void; onPressOut: () => void }) {
  return (
    <Tocable accessibilityLabel={nombre} delayLongPress={320} onPress={onPress} onLongPress={onLongPress} onPressOut={onPressOut} style={s.signo}>
      <Text allowFontScaling={false} style={s.signoLetra}>{signo}</Text>
    </Tocable>
  );
}

const s = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', minHeight: 66, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.borde },
  nombre: { flex: 1, fontSize: 17, lineHeight: 22, color: C.blanco, paddingRight: 8 },
  valor: { width: 96, height: 46, textAlign: 'center', fontFamily: JOST.normal, fontSize: 22, color: C.blanco, fontVariant: ['tabular-nums'], padding: 0 },
  signo: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: C.borde, alignItems: 'center', justifyContent: 'center' },
  signoLetra: { color: C.lumen, fontSize: 24, lineHeight: 28, fontWeight: '400' },
});
