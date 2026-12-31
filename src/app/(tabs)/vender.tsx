import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';
import { pesos } from '@/datos/calculos';
import { OFERTAS, REGALO } from '@/datos/ofertas';
import { Tocable } from '@/ui/Boton';
import { Pantalla } from '@/ui/Pantalla';
import { Texto } from '@/ui/Texto';
import { C } from '@/ui/tema';

export default function Vender() {
  const router = useRouter();
  return (
    <Pantalla titulo="Vender">
      <Tocable testID="regalo" accessibilityLabel="Empieza regalando. La hoja de corte de caja no cuesta y abre la plática." onPress={() => router.push(`/oferta/${REGALO.id}`)} style={s.regalo}>
        <View style={s.crece}>
          <Texto v="tarjeta">Empieza regalando</Texto>
          <Texto style={s.oscuro}>La hoja de corte de caja no cuesta y abre la plática.</Texto>
        </View>
        <View style={s.disco}><SymbolView name={REGALO.icono} size={26} tintColor={C.lumen} /></View>
      </Tocable>
      <View style={s.lista}>
        {OFERTAS.map((o, i) => (
          <Tocable key={o.id} testID={`oferta-${o.id}`} accessibilityLabel={`${o.corto}, ${pesos(o.precio)}. ${o.detalle}`} onPress={() => router.push(`/oferta/${o.id}`)} style={[s.fila, i > 0 && s.raya]}>
            <View style={s.icono}><SymbolView name={o.icono} size={24} weight="light" tintColor={C.lumen} /></View>
            <View style={s.crece}>
              <Texto v="fila">{o.corto}</Texto>
              <Texto v="chico">{o.detalle}</Texto>
            </View>
            <Texto v="numero" style={s.lumen}>{pesos(o.precio)}</Texto>
          </Tocable>
        ))}
      </View>
    </Pantalla>
  );
}

const s = StyleSheet.create({
  crece: { flex: 1, gap: 1 },
  regalo: { marginTop: 14, marginHorizontal: 16, padding: 18, paddingLeft: 20, borderRadius: 26, borderCurve: 'continuous', backgroundColor: C.lumen, flexDirection: 'row', alignItems: 'center', gap: 14 },
  oscuro: { color: C.tintaSuave },
  disco: { width: 52, height: 52, borderRadius: 26, backgroundColor: C.laca, alignItems: 'center', justifyContent: 'center' },
  lista: { marginTop: 12, marginHorizontal: 24 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 66, paddingVertical: 8 },
  raya: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.borde },
  icono: { width: 34, alignItems: 'center' },
  lumen: { color: C.lumen },
});
