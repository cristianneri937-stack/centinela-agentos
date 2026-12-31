import * as Haptics from 'expo-haptics';
import { SymbolView, type SFSymbol } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { C } from './tema';

export function toque() {
  void Haptics.selectionAsync().catch(() => undefined);
}
export function logrado() {
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
}

const APlana = Animated.createAnimatedComponent(Pressable);

/** Todo lo que se toca responde igual: baja un poco y regresa. */
export function Tocable({ children, style, onPressIn, onPressOut, ...p }: Omit<PressableProps, 'style' | 'children'> & { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const e = useSharedValue(1);
  const mov = useAnimatedStyle(() => ({ transform: [{ scale: e.value }] }));
  return (
    <APlana
      accessibilityRole="button"
      {...p}
      onPressIn={(ev) => { e.value = withSpring(0.97, { damping: 26, stiffness: 420 }); onPressIn?.(ev); }}
      onPressOut={(ev) => { e.value = withSpring(1, { damping: 20, stiffness: 320 }); onPressOut?.(ev); }}
      style={[style, mov]}
    >
      {children}
    </APlana>
  );
}

type Tipo = 'coral' | 'lumen' | 'laca' | 'contorno' | 'contornoPapel' | 'contornoLumen';
const FONDO: Record<Tipo, ViewStyle> = {
  coral: { backgroundColor: C.coral },
  lumen: { backgroundColor: C.lumen },
  laca: { backgroundColor: C.laca },
  contorno: { borderWidth: 1.5, borderColor: '#7d9d80' },
  contornoPapel: { borderWidth: 1.5, borderColor: C.bordePapel },
  contornoLumen: { borderWidth: 1, borderColor: C.borde },
};
const LETRA: Record<Tipo, string> = { coral: C.sobreCoral, lumen: C.tinta, laca: C.blanco, contorno: C.laca, contornoPapel: C.laca, contornoLumen: C.lumen };

export function Boton({ texto, tipo = 'lumen', alto = 56, onPress, style, testID }: { texto: string; tipo?: Tipo; alto?: number; onPress: () => void; style?: StyleProp<ViewStyle>; testID?: string }) {
  return (
    <Tocable testID={testID} onPress={onPress} style={[s.boton, { minHeight: alto, borderRadius: alto / 2 }, FONDO[tipo], style]}>
      <Text maxFontSizeMultiplier={1.3} style={[s.letra, { color: LETRA[tipo], fontSize: alto >= 56 ? 18 : 17 }]}>{texto}</Text>
    </Tocable>
  );
}

export function Redondo({ icono, nombre, onPress, papel, testID }: { icono: SFSymbol; nombre: string; onPress: () => void; papel?: boolean; testID?: string }) {
  return (
    <Tocable testID={testID} accessibilityLabel={nombre} hitSlop={6} onPress={onPress} style={[s.redondo, papel ? s.redondoPapel : s.redondoOscuro]}>
      <SymbolView name={icono} size={20} weight="medium" tintColor={papel ? C.laca : C.lumen} />
    </Tocable>
  );
}

/** Opción de un grupo donde solo una queda elegida. */
export function Opcion({ texto, elegida, onPress, style }: { texto: string; elegida: boolean; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Tocable
      accessibilityRole="radio"
      accessibilityState={{ checked: elegida }}
      onPress={() => { if (!elegida) toque(); onPress(); }}
      style={[s.opcion, elegida ? s.opcionSi : s.opcionNo, style]}
    >
      <Text maxFontSizeMultiplier={1.3} style={[s.opcionLetra, { color: elegida ? C.tinta : C.lumen }]}>{texto}</Text>
    </Tocable>
  );
}

const s = StyleSheet.create({
  boton: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 10 },
  letra: { fontWeight: '600', textAlign: 'center' },
  redondo: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  redondoOscuro: { backgroundColor: 'rgba(230, 245, 200, 0.12)', borderWidth: 1, borderColor: 'rgba(230, 245, 200, 0.22)' },
  redondoPapel: { backgroundColor: C.papelHondo },
  opcion: { minHeight: 44, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  opcionSi: { backgroundColor: C.lumen, borderColor: C.lumen },
  opcionNo: { borderColor: C.borde },
  opcionLetra: { fontSize: 16, lineHeight: 21, fontWeight: '600' },
});
