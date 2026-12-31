import { useFocusEffect } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Texto } from './Texto';
import { FONDO, C } from './tema';

/**
 * Acomodar la pantalla al teclado solo cuando está a la vista. Si lo hace debajo de una hoja,
 * al cerrarla queda recorrida y los botones dejan de responder.
 */
function useTeclado(usa: boolean): boolean {
  const [oye, setOye] = useState(false);
  useFocusEffect(useCallback(() => {
    if (!usa) return;
    const t = setTimeout(() => setOye(true), 700);
    return () => { clearTimeout(t); setOye(false); };
  }, [usa]));
  return usa && oye;
}

/** Fondo de laca y desplazamiento nativo, con el espacio de la hora arriba y el de la barra abajo. */
export function Pantalla({ titulo, accion, children, fondo = FONDO, teclado = false }: { titulo?: string; accion?: ReactNode; children: ReactNode; fondo?: string; teclado?: boolean }) {
  const oye = useTeclado(teclado);
  // Los márgenes van a mano: con el ajuste automático de iOS, React Native a veces cree que la
  // pantalla está 62 puntos más arriba y los botones chicos no responden hasta que se desliza.
  const m = useSafeAreaInsets();
  return (
    <View style={[s.raiz, { backgroundImage: fondo }]}>
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        scrollIndicatorInsets={{ top: m.top, bottom: m.bottom }}
        automaticallyAdjustKeyboardInsets={oye}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        indicatorStyle="white"
        contentContainerStyle={{ paddingTop: m.top + 10, paddingBottom: m.bottom + 28 }}
      >
        {titulo ? (
          <View style={s.encabezado}>
            <Texto v="pantalla" accessibilityRole="header">{titulo}</Texto>
            {accion}
          </View>
        ) : null}
        {children}
      </ScrollView>
      <Techo fondo={fondo} />
    </View>
  );
}

/** Tapa lo que sube detrás de la hora y la batería, con el mismo fondo de la pantalla. */
function Techo({ fondo }: { fondo: string }) {
  const { top } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  return (
    <View pointerEvents="none" style={[s.techo, { height: top }]}>
      <View style={{ height, backgroundColor: C.laca, backgroundImage: fondo }} />
    </View>
  );
}

const s = StyleSheet.create({
  techo: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden' },
  raiz: { flex: 1, backgroundColor: C.laca },
  encabezado: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, minHeight: 46 },
});
