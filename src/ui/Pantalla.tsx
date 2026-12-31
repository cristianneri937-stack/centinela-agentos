import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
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
    </View>
  );
}

const s = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: C.laca },
  contenido: { paddingTop: 10, paddingBottom: 28 },
  encabezado: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, minHeight: 46 },
});
