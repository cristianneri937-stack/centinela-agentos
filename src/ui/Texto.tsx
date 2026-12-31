import { StyleSheet, Text, type TextProps } from 'react-native';
import { C, JOST } from './tema';

const s = StyleSheet.create({
  pantalla: { fontFamily: JOST.normal, fontSize: 32, lineHeight: 42, color: C.blanco },
  tarjeta: { fontFamily: JOST.media, fontSize: 23, lineHeight: 30, color: C.tinta },
  numero: { fontFamily: JOST.normal, fontSize: 23, lineHeight: 30, color: C.blanco, fontVariant: ['tabular-nums'] },
  fila: { fontSize: 18, lineHeight: 24, fontWeight: '600', color: C.blanco },
  cuerpo: { fontSize: 16, lineHeight: 22, color: C.suave },
  chico: { fontSize: 14, lineHeight: 19, color: C.suave },
});

export type Variante = keyof typeof s;

/** Las letras crecen con el tamaño que la persona elige en su iPhone; las grandes tienen un tope para no romper la pantalla. */
export function Texto({ v = 'cuerpo', style, ...p }: TextProps & { v?: Variante }) {
  return <Text maxFontSizeMultiplier={v === 'cuerpo' || v === 'fila' || v === 'chico' ? 1.5 : 1.25} {...p} style={[s[v], style]} />;
}
