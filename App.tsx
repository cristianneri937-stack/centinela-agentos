import { useCallback, useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

const C = { fondo: '#00352d', hondo: '#00463c', lima: '#e6f5c8', coral: '#ff6f59', sobreCoral: '#2b0a04', suave: '#cfe3dc', linea: '#1d5f53' };

type Destino = { nombre: string; detalle: string; url: string; afuera?: boolean };

/** Páginas privadas: cada una pide la sesión de su dueño. La app no guarda claves ni datos. */
const PRINCIPAL: Destino = {
  nombre: 'Abrir AgentOS',
  detalle: 'Da órdenes, revisa el dinero y usa el freno.',
  url: 'https://claude.ai/artifact/JkeVhXuuHwBs5TzCpLNoUp',
};
const OTROS: Destino[] = [
  { nombre: 'Hablar con Jarvis', detalle: 'Se abre en Safari, con el micrófono.', url: 'https://elevenlabs.io/app/agents', afuera: true },
  { nombre: 'Estrategia', detalle: 'Fases, ofertas y pendientes.', url: 'https://claude.ai/artifact/PNws1frSbAs5J64VUctwUs' },
  { nombre: 'Tienda', detalle: 'Pedidos y productos en Shopify.', url: 'https://admin.shopify.com/' },
  { nombre: 'Página de plantillas', detalle: 'Lo que ven tus clientes.', url: 'https://app.centinelastechnology.com/plantillas/' },
];

function saludo(hora: number): string {
  if (hora >= 5 && hora < 12) return 'Buenos días';
  if (hora >= 12 && hora < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Puerta />
    </SafeAreaProvider>
  );
}

function Puerta() {
  const [abierta, setAbierta] = useState(false);
  const [aviso, setAviso] = useState('');

  const entrar = useCallback(async () => {
    setAviso('');
    try {
      const r = await LocalAuthentication.authenticateAsync({ promptMessage: 'Entrar a CENTINELA', cancelLabel: 'Cancelar' });
      if (r.success) setAbierta(true);
      else setAviso('No se confirmó tu identidad. Toca Entrar para intentarlo otra vez.');
    } catch {
      setAviso('Tu iPhone no pudo comprobar tu identidad. Revisa que tenga código de desbloqueo.');
    }
  }, []);

  useEffect(() => { void entrar(); }, [entrar]);

  if (abierta) return <Inicio />;
  return (
    <View style={[s.raiz, s.centro]}>
      <Text style={s.titulo} accessibilityRole="header">CENTINELA</Text>
      {aviso ? <Text style={s.aviso} accessibilityLiveRegion="polite">{aviso}</Text> : null}
      <Pressable accessibilityRole="button" onPress={() => void entrar()} style={({ pressed }) => [s.principal, pressed && s.pulsado]}>
        <Text style={s.principalTexto}>Entrar</Text>
      </Pressable>
    </View>
  );
}

function Inicio() {
  const margen = useSafeAreaInsets();
  const [aviso, setAviso] = useState('');

  const abrir = async (d: Destino) => {
    setAviso('');
    try {
      if (d.afuera) await Linking.openURL(d.url);
      else await WebBrowser.openBrowserAsync(d.url, { controlsColor: C.hondo, dismissButtonStyle: 'close' });
    } catch {
      setAviso(`No se pudo abrir «${d.nombre}». Revisa tu conexión y vuelve a intentarlo.`);
    }
  };

  return (
    <ScrollView style={s.raiz} contentContainerStyle={[s.contenido, { paddingTop: margen.top + 36, paddingBottom: margen.bottom + 28 }]}>
      <Text style={s.marca}>CENTINELA</Text>
      <Text style={s.titulo} accessibilityRole="header">{saludo(new Date().getHours())}</Text>
      {aviso ? <Text style={s.aviso} accessibilityLiveRegion="polite">{aviso}</Text> : null}
      <Pressable accessibilityRole="button" onPress={() => void abrir(PRINCIPAL)} style={({ pressed }) => [s.principal, s.grande, pressed && s.pulsado]}>
        <Text style={s.principalTexto}>{PRINCIPAL.nombre}</Text>
        <Text style={s.principalDetalle}>{PRINCIPAL.detalle}</Text>
      </Pressable>
      <View>
        {OTROS.map((d) => (
          <Pressable key={d.nombre} accessibilityRole="button" onPress={() => void abrir(d)} style={({ pressed }) => [s.fila, pressed && s.pulsado]}>
            <Text style={s.filaNombre}>{d.nombre}</Text>
            <Text style={s.filaDetalle}>{d.detalle}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: C.fondo },
  centro: { justifyContent: 'center', padding: 24, gap: 20 },
  contenido: { flexGrow: 1, paddingHorizontal: 24, gap: 18 },
  marca: { color: C.lima, fontSize: 16, fontWeight: '700' },
  titulo: { color: '#ffffff', fontSize: 38, fontWeight: '800' },
  aviso: { color: '#ffd3cb', fontSize: 17, lineHeight: 24, fontWeight: '600' },
  principal: { backgroundColor: C.coral, borderRadius: 14, paddingHorizontal: 20, paddingVertical: 16, minHeight: 54, justifyContent: 'center' },
  grande: { minHeight: 132, justifyContent: 'flex-end', gap: 4 },
  principalTexto: { color: C.sobreCoral, fontSize: 24, fontWeight: '800' },
  principalDetalle: { color: C.sobreCoral, fontSize: 17, lineHeight: 23 },
  pulsado: { opacity: 0.7 },
  fila: { borderTopWidth: 1, borderTopColor: C.linea, paddingVertical: 16, minHeight: 72, gap: 3 },
  filaNombre: { color: '#ffffff', fontSize: 19, fontWeight: '700' },
  filaDetalle: { color: C.suave, fontSize: 16, lineHeight: 22 },
});
