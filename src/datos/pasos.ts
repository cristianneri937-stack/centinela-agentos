export type Paso = { titulo: string; detalle: string; boton: string; url: string };

const TIENDA = 'https://admin.shopify.com/store/n9dqun-6a';

/** Los cinco pasos del plan que solo puede hacer el dueño, en orden. */
export const PASOS: readonly Paso[] = [
  { titulo: 'Sube los archivos', detalle: 'Empieza con el de fonda. Si funciona, siguen los otros cinco.', boton: 'Abrir productos', url: `${TIENDA}/products` },
  { titulo: 'Activa la transferencia', detalle: 'En «Métodos de pago manuales», elige depósito bancario y escribe ahí tu CLABE.', boton: 'Abrir Pagos', url: `${TIENDA}/settings/payments` },
  { titulo: 'Incluye los impuestos', detalle: 'Marca que los precios ya los incluyen. Así $199 es lo que paga el cliente.', boton: 'Abrir Impuestos', url: `${TIENDA}/settings/taxes` },
  { titulo: 'Aprueba los textos legales', detalle: 'Revisa tus datos, agrega tu domicilio y dile «apruebo» a Claude.', boton: 'Abrir textos', url: 'https://claude.ai/artifact/PsDUgUzSqQ763VwCzz6HWP' },
  { titulo: 'Quita la contraseña', detalle: 'Va al final, después de una compra de prueba.', boton: 'Abrir Preferencias', url: `${TIENDA}/online_store/preferences` },
];

export const DESTINOS = {
  agentos: 'https://claude.ai/artifact/JkeVhXuuHwBs5TzCpLNoUp',
  jarvis: 'https://elevenlabs.io/app/agents',
  plan: 'https://claude.ai/artifact/3Z3ZZuVgfjNiQyrhnGsVpy',
  tienda: TIENDA,
  pagina: 'https://app.centinelastechnology.com/plantillas/',
  redes: 'https://publish.buffer.com/',
} as const;
