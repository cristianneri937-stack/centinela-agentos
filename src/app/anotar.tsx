import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { initialWindowMetrics, useSafeAreaInsets } from 'react-native-safe-area-context';
import { leerNumero, pesos } from '@/datos/calculos';
import { buscarOferta, OFERTAS, REGALO, type OfertaId } from '@/datos/ofertas';
import { QUEDO, type Resultado } from '@/datos/registro';
import { useAvance } from '@/estado/avance';
import { Boton, logrado, Opcion, Redondo } from '@/ui/Boton';
import { Texto } from '@/ui/Texto';
import { C, FONDO, JOST } from '@/ui/tema';

export default function Anotar() {
  const router = useRouter();
  const margen = useSafeAreaInsets();
  // La hoja empieza debajo de la barra de estado; sin esto el teclado tapa el botón de guardar.
  const sobreTeclado = (initialWindowMetrics?.insets.top ?? 0) + 16 - Math.max(margen.bottom, 16);
  const { anotar } = useAvance();
  const [cobro, setCobro] = useState(false);
  const [negocio, setNegocio] = useState('');
  const [oferta, setOferta] = useState<OfertaId>('fonda');
  const [quedo, setQuedo] = useState<Resultado>('interesa');
  const [monto, setMonto] = useState<string | null>(null);
  const [aviso, setAviso] = useState('');

  const opciones = cobro ? OFERTAS : [...OFERTAS, REGALO];
  const elegida = cobro && oferta === 'caja' ? 'fonda' : oferta;
  const sugerido = buscarOferta(elegida)?.precio ?? 0;

  const guardar = () => {
    const nombre = negocio.trim();
    if (!nombre) { setAviso('Escribe el nombre del negocio.'); return; }
    const cuanto = monto === null ? sugerido : Math.round(leerNumero(monto) * 100) / 100;
    if (cobro && cuanto <= 0) { setAviso('Escribe cuánto llegó a tu banco.'); return; }
    const listo = anotar(cobro ? { tipo: 'cobro', negocio: nombre, oferta: elegida, monto: cuanto } : { tipo: 'platica', negocio: nombre, oferta: elegida, quedo });
    if (listo) { logrado(); router.back(); }
  };

  return (
    <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={sobreTeclado} style={[s.raiz, { backgroundImage: FONDO }]}>
      <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive" contentContainerStyle={s.contenido}>
        <View style={s.barra}>
          <Texto v="pantalla" accessibilityRole="header">Anotar</Texto>
          <Redondo testID="cerrar" icono="xmark" nombre="Cerrar" onPress={() => router.back()} />
        </View>
        <View accessibilityRole="radiogroup" style={s.interruptor}>
          <Opcion texto="Plática" elegida={!cobro} onPress={() => { setCobro(false); setAviso(''); }} style={s.mitad} />
          <Opcion texto="Cobro" elegida={cobro} onPress={() => { setCobro(true); setAviso(''); }} style={s.mitad} />
        </View>
        <View style={s.bloque}>
          <Texto style={s.etiqueta}>Nombre del negocio</Texto>
          <TextInput
            testID="negocio" accessibilityLabel="Nombre del negocio" value={negocio} onChangeText={(t) => { setNegocio(t); setAviso(''); }}
            placeholder="Taller, fonda, tienda…" placeholderTextColor={C.suave} selectionColor={C.coral} keyboardAppearance="dark"
            autoCapitalize="words" autoCorrect={false} returnKeyType="done" maxLength={60} style={s.entrada}
          />
        </View>
        <View style={s.bloque}>
          <Texto style={s.etiqueta}>{cobro ? 'Qué te compró' : 'Qué le ofreciste'}</Texto>
          <View accessibilityRole="radiogroup" style={s.opciones}>
            {opciones.map((o) => <Opcion key={o.id} texto={o.chip} elegida={o.id === elegida} onPress={() => { setOferta(o.id); setMonto(null); }} />)}
          </View>
        </View>
        {cobro ? (
          <View style={s.bloque}>
            <Texto style={s.etiqueta}>Cuánto llegó a tu banco</Texto>
            <TextInput
              testID="monto" accessibilityLabel="Cuánto llegó a tu banco" value={monto ?? pesos(sugerido)} onFocus={() => setMonto(String(monto === null ? sugerido : leerNumero(monto)))}
              onChangeText={(t) => { setMonto(t); setAviso(''); }} onBlur={() => setMonto((m) => (m === null ? null : pesos(leerNumero(m))))}
              keyboardType="decimal-pad" keyboardAppearance="dark" selectTextOnFocus selectionColor={C.coral} style={[s.entrada, s.monto]}
            />
          </View>
        ) : (
          <View style={s.bloque}>
            <Texto style={s.etiqueta}>Cómo quedó</Texto>
            <View accessibilityRole="radiogroup" style={s.tercios}>
              {(['interesa', 'despues', 'no'] as const).map((k) => <Opcion key={k} texto={QUEDO[k]} elegida={k === quedo} onPress={() => setQuedo(k)} style={s.tercio} />)}
            </View>
          </View>
        )}
      </ScrollView>
      <View style={[s.pie, { paddingBottom: Math.max(margen.bottom, 16) }]}>
        {aviso ? <Texto accessibilityLiveRegion="assertive" style={s.aviso}>{aviso}</Texto> : <Texto style={s.nota}>Se queda solo en este iPhone.</Texto>}
        <Boton testID="guardar" tipo="coral" texto="Guardar" onPress={guardar} />
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: C.laca },
  contenido: { paddingTop: 20, paddingBottom: 16 },
  barra: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 24, paddingRight: 16 },
  interruptor: { flexDirection: 'row', gap: 4, padding: 4, marginTop: 16, marginHorizontal: 24, borderRadius: 28, backgroundColor: C.velo },
  mitad: { flex: 1, minHeight: 48, borderRadius: 24, borderWidth: 0 },
  bloque: { marginTop: 22, marginHorizontal: 24, gap: 8 },
  etiqueta: { color: C.claro },
  entrada: { minHeight: 54, borderRadius: 16, borderCurve: 'continuous', borderWidth: 1, borderColor: C.borde, backgroundColor: C.campo, color: C.blanco, fontSize: 18, paddingHorizontal: 16 },
  monto: { minHeight: 74, fontFamily: JOST.normal, fontSize: 38, color: C.lumen },
  opciones: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tercios: { flexDirection: 'row', gap: 8 },
  tercio: { flex: 1, minHeight: 60, borderRadius: 18, paddingHorizontal: 6 },
  pie: { paddingHorizontal: 24, paddingTop: 8, gap: 10 },
  nota: { textAlign: 'center', fontSize: 15 },
  aviso: { textAlign: 'center', color: C.blanco, fontWeight: '600' },
});
