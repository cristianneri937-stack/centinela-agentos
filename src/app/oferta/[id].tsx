import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { pesos } from '@/datos/calculos';
import { buscarOferta, enlaceWhatsApp, textoParaMandar } from '@/datos/ofertas';
import { abrirAfuera, compartir } from '@/ui/abrir';
import { Boton, Redondo } from '@/ui/Boton';
import { Texto } from '@/ui/Texto';
import { C, JOST } from '@/ui/tema';

/** Lo que se le enseña al cliente: sin nada privado en pantalla. */
export default function PantallaOferta() {
  const router = useRouter();
  const margen = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const o = buscarOferta(id);
  if (!o) return <Redirect href="/vender" />;
  return (
    <View style={[s.raiz, { paddingTop: margen.top + 6 }]}>
      <StatusBar style="dark" />
      <View style={s.barra}>
        <Redondo papel testID="cerrar" icono="xmark" nombre="Cerrar" onPress={() => router.back()} />
        <Redondo papel icono="square.and.arrow.up" nombre="Compartir" onPress={() => void compartir(textoParaMandar(o))} />
      </View>
      <ScrollView contentContainerStyle={s.contenido} alwaysBounceVertical={false}>
        <View style={s.texto}>
          <Texto accessibilityRole="header" maxFontSizeMultiplier={1.2} style={s.titulo}>{o.nombre}</Texto>
          <Texto style={s.promesa}>{o.promesa}</Texto>
        </View>
        {o.ejemplo ? (
          <View style={s.muestra}>
            <View style={s.arriba}>
              <Texto numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1} style={s.grande}>{o.ejemplo.grande}</Texto>
              <Texto style={s.que}>{o.ejemplo.que}</Texto>
            </View>
            {o.ejemplo.filas.map(([a, b]) => (
              <View key={a} accessible style={s.fila}><Texto style={s.izq}>{a}</Texto><Texto v="numero" style={s.der}>{b}</Texto></View>
            ))}
            <Texto v="chico" style={s.aviso}>Ejemplo con datos inventados.</Texto>
          </View>
        ) : null}
        {o.incluye ? (
          <View style={s.muestra}>
            {o.incluye.map((x, i) => <View key={x} style={[s.fila, i === 0 && s.sinRaya]}><Texto style={s.incluye}>{x}</Texto></View>)}
          </View>
        ) : null}
        <View style={s.precio}>
          <Texto maxFontSizeMultiplier={1.2} style={s.cuanto}>{o.precio === 0 ? 'Gratis' : pesos(o.precio)}</Texto>
          <Texto style={s.condicion}>{o.condicion}</Texto>
        </View>
      </ScrollView>
      <View style={[s.pie, { paddingBottom: Math.max(margen.bottom, 16) + 4 }]}>
        <Boton tipo="coral" texto="Mandar por WhatsApp" onPress={() => void abrirAfuera(enlaceWhatsApp(o))} />
        <Boton testID="codigo" alto={52} tipo="contornoPapel" texto="Enseñar código" onPress={() => router.push(`/codigo/${o.id}`)} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: C.papel },
  barra: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16 },
  contenido: { paddingBottom: 20 },
  texto: { paddingHorizontal: 24, paddingTop: 18, gap: 6 },
  titulo: { fontFamily: JOST.normal, fontSize: 40, lineHeight: 47, color: C.tinta },
  promesa: { fontSize: 18, lineHeight: 26, color: C.tintaSuave },
  muestra: { marginTop: 20, marginHorizontal: 16, paddingHorizontal: 22, paddingTop: 20, paddingBottom: 12, borderRadius: 26, borderCurve: 'continuous', backgroundColor: C.laca },
  arriba: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 14, paddingBottom: 14 },
  grande: { flexShrink: 1, fontFamily: JOST.fina, fontSize: 80, lineHeight: 108, marginVertical: -12, color: C.lumen, fontVariant: ['tabular-nums'] },
  que: { width: 128, textAlign: 'right', color: C.claro, lineHeight: 21, paddingBottom: 10 },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.borde },
  sinRaya: { borderTopWidth: 0 },
  izq: { flex: 1, color: C.claro },
  der: { fontSize: 19, lineHeight: 24 },
  incluye: { flex: 1, color: C.blanco, fontSize: 17, lineHeight: 23 },
  aviso: { paddingTop: 4, paddingBottom: 4 },
  precio: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: 24, paddingTop: 18 },
  cuanto: { fontFamily: JOST.normal, fontSize: 40, lineHeight: 54, color: C.tinta },
  condicion: { color: C.tintaSuave },
  pie: { paddingHorizontal: 16, paddingTop: 8, gap: 10 },
});
