import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { pesos } from '@/datos/calculos';
import CODIGOS from '@/datos/codigos.json';
import { buscarOferta, type OfertaId } from '@/datos/ofertas';
import { Redondo } from '@/ui/Boton';
import { Texto } from '@/ui/Texto';
import { C, JOST } from '@/ui/tema';

const DE: Record<OfertaId, { n: number; d: string }> = CODIGOS;

export default function PantallaCodigo() {
  const router = useRouter();
  const margen = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { id } = useLocalSearchParams<{ id: string }>();
  const o = buscarOferta(id);
  if (!o) return <Redirect href="/vender" />;
  const q = DE[o.id];
  const lado = Math.min(320, width - 72);
  return (
    <View style={[s.raiz, { paddingTop: margen.top + 6 }]}>
      <StatusBar style="dark" />
      <View style={s.barra}><Redondo papel testID="cerrar" icono="xmark" nombre="Cerrar" onPress={() => router.back()} /></View>
      <View style={s.centro}>
        <Texto accessibilityRole="header" maxFontSizeMultiplier={1.2} style={s.titulo}>Apunta con la cámara de tu teléfono</Texto>
        <View accessible accessibilityRole="image" accessibilityLabel={`Código para abrir ${o.nombre}`} style={[s.cuadro, { width: lado, height: lado }]}>
          <Svg width={lado - 52} height={lado - 52} viewBox={`0 0 ${q.n} ${q.n}`}><Path d={q.d} fill={C.tinta} /></Svg>
        </View>
        <View style={s.datos}>
          <Texto v="fila" style={s.nombre}>{o.nombre}</Texto>
          <Texto maxFontSizeMultiplier={1.2} style={s.precio}>{o.precio === 0 ? 'Gratis' : pesos(o.precio)}</Texto>
          <Texto style={s.nota}>{o.id === 'web' ? 'Se abre un WhatsApp con CENTINELA para pedirla.' : 'Se abre la página con el ejemplo y la forma de pedirla.'}</Texto>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: C.papel },
  barra: { flexDirection: 'row', paddingHorizontal: 16 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 26, paddingHorizontal: 32, paddingBottom: 48 },
  titulo: { fontFamily: JOST.normal, fontSize: 34, lineHeight: 42, color: C.tinta, textAlign: 'center' },
  cuadro: { borderRadius: 34, borderCurve: 'continuous', backgroundColor: C.blanco, alignItems: 'center', justifyContent: 'center' },
  datos: { alignItems: 'center', gap: 4 },
  nombre: { color: C.tinta, textAlign: 'center' },
  precio: { fontFamily: JOST.normal, fontSize: 40, lineHeight: 54, color: C.tinta },
  nota: { color: C.tintaSuave, textAlign: 'center' },
});
