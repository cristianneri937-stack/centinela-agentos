import { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { Texto } from './Texto';
import { C, JOST } from './tema';

const LADO = 318, M = LADO / 2, R_ARCO = 126, R_PUNTO = 101;
const INICIO = 34, FINAL = 326;
export const RADIO_ESFERA = R_ARCO;
export const LADO_ESFERA = LADO;

const APath = Animated.createAnimatedComponent(Path);

function punto(r: number, grados: number) {
  const a = ((grados - 90) * Math.PI) / 180;
  return { x: M + r * Math.cos(a), y: M + r * Math.sin(a) };
}

function Arco({ desde, hasta, lleno }: { desde: number; hasta: number; lleno: boolean }) {
  const quieto = useReducedMotion();
  const v = useSharedValue(lleno ? 1 : 0);
  const largo = ((hasta - desde) * Math.PI * R_ARCO) / 180;
  useEffect(() => {
    v.value = withTiming(lleno ? 1 : 0, { duration: quieto ? 0 : 900, easing: Easing.bezier(0.2, 0.7, 0.2, 1) });
  }, [lleno, quieto, v]);
  const mov = useAnimatedProps(() => ({ strokeDashoffset: largo * (1 - v.value), strokeOpacity: v.value > 0.004 ? 1 : 0 }));
  const a = punto(R_ARCO, desde), b = punto(R_ARCO, hasta);
  const d = `M${a.x.toFixed(2)} ${a.y.toFixed(2)} A${R_ARCO} ${R_ARCO} 0 0 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
  return (
    <>
      <Path d={d} fill="none" stroke={C.lumen} strokeOpacity={0.2} strokeWidth={17} strokeLinecap="round" />
      <APath animatedProps={mov} d={d} fill="none" stroke={C.lumen} strokeWidth={17} strokeLinecap="round" strokeDasharray={[largo, largo + 40]} />
    </>
  );
}

type Datos = { lado: number; metaCobros: number; cobros: number; metaPlaticas: number; platicas: number; dias: number; pasados: number; resumen: string };

/** La esfera: un arco por cobro, un punto por plática, una marca por día y el punto coral en el día de hoy. */
export const Esfera = memo(function Esfera({ lado, metaCobros, cobros, metaPlaticas, platicas, dias, pasados, resumen }: Datos) {
  const hueco = metaCobros > 6 ? 11 : 14;
  const tramo = (FINAL - INICIO - hueco * (metaCobros - 1)) / metaCobros;
  const hoy = punto(R_ARCO, (pasados * 360) / (dias + 1));
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={resumen} style={{ width: lado, height: lado }}>
      <Svg width={lado} height={lado} viewBox={`0 0 ${LADO} ${LADO}`}>
        {Array.from({ length: dias + 1 }, (_, i) => {
          const g = (i * 360) / (dias + 1), a = punto(150, g), b = punto(156, g);
          return <Line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={C.lumen} strokeOpacity={i < pasados ? 0.16 : i === pasados ? 0 : 0.42} strokeWidth={1.4} strokeLinecap="round" />;
        })}
        {Array.from({ length: metaCobros }, (_, i) => {
          const desde = INICIO + i * (tramo + hueco);
          return <Arco key={`${metaCobros}-${i}`} desde={desde} hasta={desde + tramo} lleno={i < cobros} />;
        })}
        {Array.from({ length: metaPlaticas }, (_, i) => {
          const p = punto(R_PUNTO, INICIO + (i * (FINAL - INICIO)) / Math.max(1, metaPlaticas - 1));
          return <Circle key={i} cx={p.x} cy={p.y} r={metaPlaticas > 20 ? 2.4 : 3.2} fill={C.lumen} fillOpacity={i < platicas ? 1 : 0.28} />;
        })}
        <Circle cx={hoy.x} cy={hoy.y} r={11} fill={C.coral} />
      </Svg>
      <View style={[StyleSheet.absoluteFill, s.centro]}>
        <Texto v="numero" adjustsFontSizeToFit numberOfLines={1} maxFontSizeMultiplier={1} style={s.numero}>{cobros}</Texto>
        <Texto maxFontSizeMultiplier={1.1} style={s.de}>de {metaCobros} cobros</Texto>
      </View>
    </View>
  );
});

const s = StyleSheet.create({
  centro: { alignItems: 'center', justifyContent: 'center', paddingTop: 6 },
  numero: { fontFamily: JOST.fina, fontSize: 92, lineHeight: 96, color: C.blanco },
  de: { color: C.lumen, marginTop: -4 },
});
