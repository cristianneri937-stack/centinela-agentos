import Storage from 'expo-sqlite/kv-store';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { caja, hora, litro, platillo, reparacion, type Resultado } from '@/datos/calculos';
import type { OfertaId } from '@/datos/ofertas';
import { Boton, Opcion } from '@/ui/Boton';
import { Campo, type Definicion } from '@/ui/Campo';
import { Pantalla } from '@/ui/Pantalla';
import { Texto } from '@/ui/Texto';
import { C, JOST } from '@/ui/tema';

type Valores = Record<string, number>;
type Calculo = { id: string; nombre: string; oferta: OfertaId; boton: string; campos: readonly Definicion[]; inicio: Valores; cuenta: (v: Valores) => Resultado };

const n = (v: Valores, k: string) => v[k] ?? 0;

const CALCULOS: readonly [Calculo, ...Calculo[]] = [
  {
    id: 'platillo', nombre: 'Platillo', oferta: 'fonda', boton: 'Ofrecer la hoja de fonda', inicio: { precio: 95, costo: 38, fijos: 18000, dias: 26 },
    campos: [{ clave: 'precio', nombre: 'Precio del platillo', paso: 5 }, { clave: 'costo', nombre: 'Costo por porción', paso: 2 }, { clave: 'fijos', nombre: 'Gastos fijos al mes', paso: 500 }, { clave: 'dias', nombre: 'Días que abre al mes', paso: 1, tope: 31, tipo: 'numero' }],
    cuenta: (v) => platillo({ precio: n(v, 'precio'), costo: n(v, 'costo'), fijos: n(v, 'fijos'), dias: n(v, 'dias') }),
  },
  {
    id: 'litro', nombre: 'Litro', oferta: 'rancho', boton: 'Ofrecer la hoja de rancho', inicio: { litros: 1100, gastos: 8050, precio: 10.5 },
    campos: [{ clave: 'litros', nombre: 'Litros del mes', paso: 50, tipo: 'numero' }, { clave: 'gastos', nombre: 'Gastos del mes', paso: 100 }, { clave: 'precio', nombre: 'Le pagan por litro', paso: 0.1 }],
    cuenta: (v) => litro({ litros: n(v, 'litros'), gastos: n(v, 'gastos'), precio: n(v, 'precio') }),
  },
  {
    id: 'reparacion', nombre: 'Reparación', oferta: 'taller', boton: 'Ofrecer la hoja de taller', inicio: { refacciones: 1000, margen: 30, horas: 3, tarifa: 250, otros: 0 },
    campos: [{ clave: 'refacciones', nombre: 'Costo de refacciones', paso: 50 }, { clave: 'margen', nombre: 'Ganancia en refacciones', paso: 5, tope: 500, tipo: 'porciento' }, { clave: 'horas', nombre: 'Horas de trabajo', paso: 0.5, tipo: 'numero' }, { clave: 'tarifa', nombre: 'Precio por hora', paso: 10 }, { clave: 'otros', nombre: 'Otros gastos', paso: 50 }],
    cuenta: (v) => reparacion({ refacciones: n(v, 'refacciones'), margen: n(v, 'margen'), horas: n(v, 'horas'), tarifa: n(v, 'tarifa'), otros: n(v, 'otros') }),
  },
  {
    id: 'hora', nombre: 'Hora', oferta: 'repartidor', boton: 'Ofrecer la hoja de reparto', inicio: { ingreso: 600, horas: 6, gasolina: 60, mantenimiento: 25, otros: 0 },
    campos: [{ clave: 'ingreso', nombre: 'Le pagaron, con propinas', paso: 10 }, { clave: 'horas', nombre: 'Horas en la calle', paso: 0.5, tipo: 'numero' }, { clave: 'gasolina', nombre: 'Gasolina', paso: 5 }, { clave: 'mantenimiento', nombre: 'Para mantenimiento', paso: 5 }, { clave: 'otros', nombre: 'Otros gastos', paso: 5 }],
    cuenta: (v) => hora({ ingreso: n(v, 'ingreso'), horas: n(v, 'horas'), gasolina: n(v, 'gasolina'), mantenimiento: n(v, 'mantenimiento'), otros: n(v, 'otros') }),
  },
  {
    id: 'caja', nombre: 'Caja', oferta: 'caja', boton: 'Regalar la hoja de caja', inicio: { fondo: 500, ventas: 3200, salidas: 350, contado: 3300 },
    campos: [{ clave: 'fondo', nombre: 'Fondo con que abrió', paso: 50 }, { clave: 'ventas', nombre: 'Ventas en efectivo', paso: 50 }, { clave: 'salidas', nombre: 'Lo que salió', paso: 50 }, { clave: 'contado', nombre: 'Lo que contó', paso: 10 }],
    cuenta: (v) => caja({ fondo: n(v, 'fondo'), ventas: n(v, 'ventas'), salidas: n(v, 'salidas'), contado: n(v, 'contado') }),
  },
];

const CLAVE = 'calculos.v1';

function cargar(): Record<string, Valores> {
  const base = Object.fromEntries(CALCULOS.map((c) => [c.id, { ...c.inicio }]));
  try {
    const d = JSON.parse(Storage.getItemSync(CLAVE) ?? '{}') as Record<string, Record<string, unknown>>;
    for (const c of CALCULOS) for (const k of Object.keys(c.inicio)) {
      const v = d[c.id]?.[k];
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) base[c.id] = { ...base[c.id], [k]: v };
    }
  } catch { /* se queda con los ejemplos */ }
  return base;
}

export default function Calcular() {
  const router = useRouter();
  const [id, setId] = useState(CALCULOS[0].id);
  const [todos, setTodos] = useState(cargar);
  const c = CALCULOS.find((x) => x.id === id) ?? CALCULOS[0];
  const v = todos[c.id] ?? c.inicio;
  const r = c.cuenta(v);

  const cambiar = (clave: string, valor: number) => {
    const nuevo = { ...todos, [c.id]: { ...v, [clave]: valor } };
    setTodos(nuevo);
    try { Storage.setItemSync(CLAVE, JSON.stringify(nuevo)); } catch { /* el cálculo sigue en pantalla */ }
  };

  return (
    <Pantalla titulo="Calcular" teclado>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" accessibilityRole="radiogroup" contentContainerStyle={s.opciones}>
        {CALCULOS.map((x) => <Opcion key={x.id} texto={x.nombre} elegida={x.id === c.id} onPress={() => setId(x.id)} />)}
      </ScrollView>
      <View accessible accessibilityLiveRegion="polite" accessibilityLabel={`${r.grande} ${r.frase}. ${r.nota}`} style={s.resultado}>
        <Texto testID="resultado" v="numero" numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1} style={[s.grande, r.tono === 'alerta' && s.alerta]}>{r.grande}</Texto>
        <Texto style={s.frase}>{r.frase}</Texto>
        <Texto>{r.nota}</Texto>
      </View>
      <View style={s.campos}>
        {c.campos.map((d) => <Campo key={`${c.id}-${d.clave}`} d={d} valor={v[d.clave] ?? 0} cambiar={(x) => cambiar(d.clave, x)} />)}
      </View>
      <Boton tipo="coral" texto={c.boton} style={s.ofrecer} onPress={() => router.push(`/oferta/${c.oferta}`)} />
    </Pantalla>
  );
}

const s = StyleSheet.create({
  opciones: { gap: 8, paddingHorizontal: 24, paddingTop: 12 },
  resultado: { paddingHorizontal: 24, paddingTop: 22 },
  grande: { fontFamily: JOST.fina, fontSize: 104, lineHeight: 140, marginTop: -14, marginBottom: -20, color: C.lumen },
  alerta: { color: C.coral },
  frase: { fontSize: 19, lineHeight: 26, color: C.blanco },
  campos: { marginTop: 22, marginHorizontal: 24 },
  ofrecer: { marginTop: 22, marginHorizontal: 16 },
});
