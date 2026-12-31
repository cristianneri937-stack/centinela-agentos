import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { Alert, StyleSheet, useWindowDimensions, View } from 'react-native';
import { pesos } from '@/datos/calculos';
import { faseDe, fechaCorta, fechaLarga, saludo } from '@/datos/metas';
import { buscarOferta } from '@/datos/ofertas';
import { PASOS } from '@/datos/pasos';
import { QUEDO, type Nota } from '@/datos/registro';
import { useAvance } from '@/estado/avance';
import { lugarEsfera } from '@/estado/esfera';
import { abrirAfuera, compartir } from '@/ui/abrir';
import { Boton, logrado, Redondo, Tocable, toque } from '@/ui/Boton';
import { Esfera, LADO_ESFERA } from '@/ui/Esfera';
import { Pantalla } from '@/ui/Pantalla';
import { Texto } from '@/ui/Texto';
import { C, FONDO_HOY, JOST } from '@/ui/tema';

export default function Hoy() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { notas, paso, cobros, platicas, dinero, borrar, moverPaso } = useAvance();
  const [ahora, setAhora] = useState(() => new Date());
  const caja = useRef<ComponentRef<typeof View>>(null);
  const lado = Math.min(LADO_ESFERA, width - 56);

  const medir = useCallback(() => {
    caja.current?.measureInWindow((_x, y, _w, h) => {
      lugarEsfera.centroY = y + h / 2;
      lugarEsfera.escala = h / LADO_ESFERA;
    });
  }, []);

  useFocusEffect(useCallback(() => {
    setAhora(new Date());
    lugarEsfera.visible = true;
    return () => { lugarEsfera.visible = false; };
  }, []));

  const { fase, total, pasados, quedan } = faseDe(ahora);
  const actual = PASOS[paso];
  const resumen = `${cobros} de ${fase.cobros} cobros, ${platicas} de ${fase.platicas} pláticas. ${quedan === 0 ? 'La meta es hoy.' : `Quedan ${quedan} días.`}`;

  const verNota = (n: Nota) => Alert.alert(n.negocio, detalle(n), [
    { text: 'Cerrar', style: 'cancel' },
    { text: 'Borrar esta nota', style: 'destructive', onPress: () => borrar(n.id) },
  ]);

  return (
    <Pantalla fondo={FONDO_HOY}>
      <View style={s.arriba}>
        <View style={s.crece}>
          <Texto v="pantalla" accessibilityRole="header">{saludo(ahora.getHours())}</Texto>
          <Texto>{fechaLarga(ahora)}</Texto>
        </View>
        <Redondo testID="anotar" icono="plus" nombre="Anotar una plática o un cobro" onPress={() => router.push('/anotar')} />
      </View>

      <View ref={caja} onLayout={medir} style={s.esfera}>
        <Esfera lado={lado} metaCobros={fase.cobros} cobros={cobros} metaPlaticas={fase.platicas} platicas={platicas} dias={total} pasados={pasados} resumen={resumen} />
      </View>

      <View style={s.cifras}>
        <Cifra n={`${platicas} de ${fase.platicas}`} t="pláticas" />
        <View style={s.raya} />
        <Cifra n={quedan === 0 ? 'Hoy' : `${quedan} ${quedan === 1 ? 'día' : 'días'}`} t="para la meta" />
        <View style={s.raya} />
        <Cifra n={pesos(dinero)} t="cobrado" />
      </View>

      <View style={s.tarjeta}>
        {actual ? (
          <>
            <Texto v="tarjeta" accessibilityRole="header">{actual.titulo}</Texto>
            <Texto style={s.oscuro}>{`Paso ${paso + 1} de ${PASOS.length} para abrir la tienda. ${actual.detalle}`}</Texto>
            <View style={s.botones}>
              <Boton alto={50} tipo="laca" texto={actual.boton} style={s.crece} onPress={() => void abrirAfuera(actual.url)} />
              <Boton alto={50} tipo="contorno" texto="Ya quedó" onPress={() => { logrado(); moverPaso(paso + 1); }} />
            </View>
          </>
        ) : (
          <>
            <Texto v="tarjeta" accessibilityRole="header">Habla con un negocio más</Texto>
            <Texto style={s.oscuro}>La tienda ya está abierta. Cada plática anotada enciende un punto de la esfera.</Texto>
            <View style={s.botones}>
              <Boton alto={50} tipo="laca" texto="Ver qué ofrecer" style={s.crece} onPress={() => router.navigate('/vender')} />
            </View>
          </>
        )}
      </View>
      {paso > 0 ? (
        <Tocable onPress={() => { toque(); moverPaso(paso - 1); }} style={s.regresar}><Texto style={s.enlace}>Regresar al paso anterior</Texto></Tocable>
      ) : null}

      {notas.length > 0 ? (
        <View style={s.lista}>
          <View style={s.tituloLista}>
            <Texto v="numero" accessibilityRole="header">Lo último</Texto>
            <Tocable onPress={() => void compartir(paraCompartir(notas, resumen, dinero, ahora))} hitSlop={10}><Texto style={s.enlace}>Compartir</Texto></Tocable>
          </View>
          {notas.slice(0, 12).map((n) => (
            <Tocable key={n.id} onPress={() => verNota(n)} style={s.nota}>
              <View style={s.crece}>
                <Texto v="fila" numberOfLines={1}>{n.negocio}</Texto>
                <Texto v="chico">{detalle(n)}</Texto>
              </View>
              {n.tipo === 'cobro' ? <Texto v="numero" style={s.lumen}>{pesos(n.monto)}</Texto> : null}
            </Tocable>
          ))}
        </View>
      ) : null}
    </Pantalla>
  );
}

function detalle(n: Nota): string {
  const que = buscarOferta(n.oferta)?.corto ?? '';
  return `${que}, ${n.tipo === 'cobro' ? 'cobro' : QUEDO[n.quedo].toLowerCase()}, ${fechaCorta(new Date(n.fecha))}`;
}

function paraCompartir(notas: readonly Nota[], resumen: string, dinero: number, ahora: Date): string {
  const filas = notas.slice(0, 40).map((n) => `- ${n.negocio}: ${detalle(n)}${n.tipo === 'cobro' ? `, ${pesos(n.monto)}` : ''}`);
  return [`CENTINELA, ${fechaLarga(ahora).toLowerCase()}`, `${resumen} Cobrado: ${pesos(dinero)}.`, ...filas].join('\n');
}

function Cifra({ n, t }: { n: string; t: string }) {
  return (
    <View accessible style={s.cifra}>
      <Texto v="numero" numberOfLines={1} adjustsFontSizeToFit>{n}</Texto>
      <Texto v="chico">{t}</Texto>
    </View>
  );
}

const s = StyleSheet.create({
  crece: { flex: 1 },
  arriba: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 24, gap: 12 },
  esfera: { alignSelf: 'center', marginTop: 12 },
  cifras: { flexDirection: 'row', marginHorizontal: 24, marginTop: 8 },
  cifra: { flex: 1, alignItems: 'center', gap: 1, paddingHorizontal: 4 },
  raya: { width: StyleSheet.hairlineWidth, backgroundColor: C.borde, marginVertical: 4 },
  tarjeta: { marginTop: 20, marginHorizontal: 16, paddingVertical: 18, paddingLeft: 20, paddingRight: 18, borderRadius: 26, borderCurve: 'continuous', backgroundColor: C.lumen, gap: 4 },
  oscuro: { color: C.tintaSuave },
  botones: { flexDirection: 'row', gap: 10, marginTop: 12 },
  regresar: { alignSelf: 'center', paddingVertical: 12, paddingHorizontal: 16 },
  enlace: { color: C.lumen, fontWeight: '600' },
  lista: { marginTop: 24, marginHorizontal: 24 },
  tituloLista: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 4 },
  nota: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 62, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.borde },
  lumen: { color: C.lumen, fontFamily: JOST.normal },
});
