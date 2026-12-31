import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ProveedorAvance } from '@/estado/avance';
import { Puerta } from '@/ui/Puerta';
import { C } from '@/ui/tema';

export const unstable_settings = { anchor: '(tabs)' };

export default function Raiz() {
  return (
    <ProveedorAvance>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.laca } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="anotar" options={{ presentation: 'modal' }} />
        <Stack.Screen name="oferta/[id]" options={{ presentation: 'fullScreenModal', contentStyle: { backgroundColor: C.papel } }} />
        <Stack.Screen name="codigo/[id]" options={{ presentation: 'fullScreenModal', animation: 'fade', contentStyle: { backgroundColor: C.papel } }} />
      </Stack>
      <Puerta />
    </ProveedorAvance>
  );
}
