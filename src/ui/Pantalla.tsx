import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Texto } from './Texto';
import { FONDO, C } from './tema';

/** Fondo de laca y desplazamiento nativo. iOS acomoda solo el espacio de arriba y el de la barra de abajo. */
export function Pantalla({ titulo, accion, children, fondo = FONDO }: { titulo?: string; accion?: ReactNode; children: ReactNode; fondo?: string }) {
  return (
    <View style={[s.raiz, { backgroundImage: fondo }]}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        automaticallyAdjustKeyboardInsets
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        indicatorStyle="white"
        contentContainerStyle={s.contenido}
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
  contenido: { paddingTop: 10, paddingBottom: 28 },
  encabezado: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, minHeight: 46 },
});
