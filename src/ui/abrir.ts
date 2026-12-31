import { Alert, Linking, Share } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { C } from './tema';

function noAbrio() {
  Alert.alert('No se pudo abrir', 'Revisa tu conexión y vuelve a intentarlo.');
}

/** Sale a la app que corresponda (Claude, Shopify, WhatsApp) o a Safari, donde ya está abierta la sesión. */
export async function abrirAfuera(url: string): Promise<void> {
  try { await Linking.openURL(url); } catch { noAbrio(); }
}

/** Páginas públicas: se ven aquí mismo y se cierran con un toque. */
export async function abrirAqui(url: string): Promise<void> {
  try { await WebBrowser.openBrowserAsync(url, { controlsColor: C.laca, dismissButtonStyle: 'close' }); } catch { noAbrio(); }
}

export async function compartir(message: string): Promise<void> {
  try { await Share.share({ message }); } catch { Alert.alert('No se pudo compartir', 'Vuelve a intentarlo.'); }
}
