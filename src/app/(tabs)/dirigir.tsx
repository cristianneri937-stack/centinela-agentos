import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { DESTINOS } from '@/datos/pasos';
import { abrirAfuera, abrirAqui } from '@/ui/abrir';
import { Boton, Tocable } from '@/ui/Boton';
import { Pantalla } from '@/ui/Pantalla';
import { Texto } from '@/ui/Texto';
import { C, JOST } from '@/ui/tema';

const LISTA = [
  { nombre: 'Plan para desbloquear', detalle: 'Los pasos que siguen', url: DESTINOS.plan },
  { nombre: 'Tienda', detalle: 'Pedidos y productos en Shopify', url: DESTINOS.tienda },
  { nombre: 'Página de plantillas', detalle: 'Lo que ven los clientes', url: DESTINOS.pagina, aqui: true },
  { nombre: 'Redes', detalle: 'Publicaciones en Buffer', url: DESTINOS.redes },
] as const;

const ONDAS = Array.from({ length: 38 }, (_, i) => {
  const t = i / 37;
  return { x: 3 + i * 8, h: 5 + 24 * Math.abs(Math.sin(t * 9.4) * Math.sin(t * Math.PI)) + 3 * Math.abs(Math.sin(i * 1.7)), hoy: i === 19 };
});

export default function Dirigir() {
  return (
    <Pantalla titulo="Dirigir">
      <View style={s.jarvis}>
        <Svg width="100%" height={66} viewBox="0 0 302 66" accessibilityElementsHidden>
          {ONDAS.map((o) => <Line key={o.x} x1={o.x} x2={o.x} y1={33 - o.h} y2={33 + o.h} stroke={o.hoy ? C.coral : '#00463c'} strokeWidth={4} strokeLinecap="round" />)}
        </Svg>
        <View>
          <Texto v="tarjeta" accessibilityRole="header" style={s.nombreJarvis}>Hablar con Jarvis</Texto>
          <Texto style={s.oscuro}>Te da el informe y anota lo que le pidas.</Texto>
        </View>
        <Boton alto={52} tipo="laca" texto="Abrir Jarvis" onPress={() => void abrirAfuera(DESTINOS.jarvis)} />
      </View>
      <Tocable accessibilityRole="link" accessibilityLabel="Abrir AgentOS. Órdenes, dinero y freno" onPress={() => void abrirAfuera(DESTINOS.agentos)} style={s.agentos}>
        <View style={s.crece}>
          <Texto v="numero" style={s.nombreAgentos}>Abrir AgentOS</Texto>
          <Texto>Órdenes, dinero y freno</Texto>
        </View>
        <SymbolView name="chevron.right" size={16} weight="semibold" tintColor={C.lumen} />
      </Tocable>
      <View style={s.lista}>
        {LISTA.map((x, i) => (
          <Tocable key={x.nombre} accessibilityRole="link" accessibilityLabel={`${x.nombre}. ${x.detalle}`} onPress={() => void ('aqui' in x ? abrirAqui(x.url) : abrirAfuera(x.url))} style={[s.fila, i > 0 && s.raya]}>
            <View style={s.crece}>
              <Texto v="fila">{x.nombre}</Texto>
              <Texto v="chico">{x.detalle}</Texto>
            </View>
            <SymbolView name="chevron.right" size={14} weight="semibold" tintColor={C.suave} />
          </Tocable>
        ))}
      </View>
    </Pantalla>
  );
}

const s = StyleSheet.create({
  crece: { flex: 1 },
  jarvis: { marginTop: 14, marginHorizontal: 16, padding: 22, paddingTop: 26, borderRadius: 30, borderCurve: 'continuous', backgroundColor: C.lumen, gap: 18 },
  nombreJarvis: { fontSize: 26, lineHeight: 32 },
  oscuro: { color: C.tintaSuave },
  agentos: { marginTop: 10, marginHorizontal: 16, paddingHorizontal: 22, minHeight: 88, borderRadius: 30, borderCurve: 'continuous', backgroundColor: C.velo, borderWidth: 1, borderColor: 'rgba(230, 245, 200, 0.2)', flexDirection: 'row', alignItems: 'center' },
  nombreAgentos: { fontFamily: JOST.normal, fontSize: 24, lineHeight: 30 },
  lista: { marginTop: 12, marginHorizontal: 24 },
  fila: { flexDirection: 'row', alignItems: 'center', minHeight: 62, paddingVertical: 8 },
  raya: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.borde },
});
