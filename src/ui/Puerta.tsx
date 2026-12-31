import * as LocalAuthentication from 'expo-local-authentication';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FullWindowOverlay } from 'react-native-screens';
import { scheduleOnRN } from 'react-native-worklets';
import { lugarEsfera } from '@/estado/esfera';
import { Boton } from './Boton';
import { RADIO_ESFERA } from './Esfera';
import { Marca, MARCA } from './Marca';
import { Texto } from './Texto';
import { C, FONDO, JOST } from './tema';

const ESPERA = 2 * 60_000;

/**
 * Face ID al entrar y después de dos minutos fuera. Va por encima de todo, también de las hojas,
 * y cubre el contenido cuando iOS toma la imagen para el selector de apps.
 */
export function Puerta() {
  const [cerrada, setCerrada] = useState(true);
  const [cubierta, setCubierta] = useState(false);
  const [aviso, setAviso] = useState('');
  const preguntando = useRef(false);
  const salio = useRef<number | null>(null);
  const estaCerrada = useRef(true);
  const { height } = useWindowDimensions();
  const margen = useSafeAreaInsets();
  const quieto = useReducedMotion();
  const p = useSharedValue(0);
  const destino = useSharedValue({ y: 0, e: 1 });

  const quitar = useCallback(() => { setCerrada(false); p.value = 0; }, [p]);

  const abrir = useCallback(() => {
    estaCerrada.current = false;
    const dedondeY = height / 2 + (MARCA.centroY - MARCA.alto / 2);
    destino.value = lugarEsfera.visible && lugarEsfera.centroY > 0
      ? { y: lugarEsfera.centroY - dedondeY, e: (RADIO_ESFERA * lugarEsfera.escala) / MARCA.radio }
      : { y: 0, e: 1.12 };
    p.value = withTiming(1, { duration: quieto ? 160 : 620, easing: Easing.bezier(0.3, 0, 0.1, 1) }, (fin) => {
      if (fin) scheduleOnRN(quitar);
    });
  }, [destino, height, p, quieto, quitar]);

  const entrar = useCallback(async () => {
    if (preguntando.current || !estaCerrada.current) return;
    preguntando.current = true;
    setAviso('');
    try {
      const r = await LocalAuthentication.authenticateAsync({ promptMessage: 'Entrar a CENTINELA', cancelLabel: 'Cancelar', fallbackLabel: 'Usar código' });
      if (r.success) abrir();
      else if (r.error === 'passcode_not_set' || r.error === 'not_enrolled' || r.error === 'not_available') setAviso('Activa Face ID o un código en Ajustes para proteger CENTINELA.');
      else if (r.error !== 'user_cancel' && r.error !== 'system_cancel' && r.error !== 'app_cancel') setAviso('No se confirmó que eres tú. Inténtalo otra vez.');
    } catch {
      setAviso('Tu iPhone no pudo comprobar que eres tú. Inténtalo otra vez.');
    } finally {
      preguntando.current = false;
    }
  }, [abrir]);

  useEffect(() => {
    void entrar();
    const oir = AppState.addEventListener('change', (estado) => {
      if (estado === 'background') {
        salio.current ??= Date.now();
        setCubierta(true);
      } else if (estado === 'inactive') {
        if (!preguntando.current) setCubierta(true);
      } else if (estado === 'active') {
        const fuera = salio.current === null ? 0 : Date.now() - salio.current;
        salio.current = null;
        setCubierta(false);
        if (fuera > ESPERA && !estaCerrada.current) {
          estaCerrada.current = true;
          setAviso('');
          setCerrada(true);
          void entrar();
        }
      }
    });
    return () => oir.remove();
  }, [entrar]);

  const telon = useAnimatedStyle(() => ({ opacity: p.value < 0.45 ? 1 : 1 - (p.value - 0.45) / 0.55 }));
  const letras = useAnimatedStyle(() => ({ opacity: Math.max(0, 1 - p.value * 4) }));
  const marca = useAnimatedStyle(() => ({
    transform: [{ translateY: destino.value.y * p.value }, { scale: quieto ? 1 : 1 + (destino.value.e - 1) * p.value }],
  }));

  if (!cerrada && !cubierta) return null;
  return (
    <FullWindowOverlay>
      <Animated.View accessibilityViewIsModal style={[StyleSheet.absoluteFill, s.telon, { backgroundImage: FONDO }, cerrada ? telon : null]}>
        <View style={s.centro}>
          <Animated.View style={[s.marca, cerrada ? marca : null]}><Marca /></Animated.View>
        </View>
        {cerrada ? (
          <>
            <Animated.View style={[s.nombre, { top: height / 2 + MARCA.alto / 2 + 30 }, letras]}>
              <Texto accessibilityRole="header" maxFontSizeMultiplier={1.2} style={s.letrero}>CENTINELA</Texto>
            </Animated.View>
            <Animated.View style={[s.pie, { bottom: margen.bottom + 20 }, letras]}>
              {aviso ? <Texto accessibilityLiveRegion="polite" style={s.aviso}>{aviso}</Texto> : null}
              <Boton testID="entrar" texto="Entrar con Face ID" onPress={() => void entrar()} />
              <Texto style={s.nota}>Se cierra sola a los dos minutos de salir.</Texto>
            </Animated.View>
          </>
        ) : null}
      </Animated.View>
    </FullWindowOverlay>
  );
}

const s = StyleSheet.create({
  telon: { backgroundColor: C.laca },
  centro: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center' },
  marca: { width: MARCA.ancho, height: MARCA.alto, transformOrigin: `${MARCA.ancho / 2}px ${MARCA.centroY}px` },
  nombre: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  letrero: { fontFamily: JOST.normal, fontSize: 34, lineHeight: 40, color: C.blanco },
  pie: { position: 'absolute', left: 24, right: 24, gap: 14 },
  aviso: { textAlign: 'center', color: C.blanco },
  nota: { textAlign: 'center', fontSize: 15, lineHeight: 21 },
});
