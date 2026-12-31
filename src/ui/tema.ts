export const C = {
  laca: '#00352d', honda: '#00261f', alta: '#0b5245',
  lumen: '#e6f5c8', suave: '#a9cdbf', claro: '#d4e6d8', blanco: '#ffffff',
  coral: '#ff6f59', sobreCoral: '#2b0a04',
  papel: '#f1f6e4', papelHondo: '#dfe9cb', tinta: '#00261f', tintaSuave: '#2f5a4c', bordePapel: '#9db596',
  linea: 'rgba(230, 245, 200, 0.14)', borde: 'rgba(230, 245, 200, 0.28)', velo: 'rgba(230, 245, 200, 0.1)', campo: 'rgba(0, 20, 16, 0.35)',
} as const;

/** iOS busca la letra por su nombre PostScript, no por el del archivo. El CI comprueba que coincidan. */
export const JOST = { fina: 'Jost-Light', normal: 'Jost-Regular', media: 'Jost-Medium' } as const;

export const FONDO = 'radial-gradient(120% 55% at 50% 0%, #0b5245 0%, #00352d 55%, #00261f 100%)';
export const FONDO_HOY = 'radial-gradient(120% 60% at 50% 34%, #0b5245 0%, #00352d 58%, #00261f 100%)';
