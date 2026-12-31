import Svg, { Circle, Path } from 'react-native-svg';
import { C } from './tema';

/** Medidas del trazo: el aro mide 66 de radio y su centro está en (88, 98.3) de un lienzo de 176 × 184. */
export const MARCA = { ancho: 176, alto: 184, radio: 66, centroY: 98.3 } as const;

export function Marca() {
  return (
    <Svg width={MARCA.ancho} height={MARCA.alto} viewBox="0 0 176 184" accessibilityElementsHidden>
      <Path d="M45.7 47.6 A66 66 0 1 0 130.3 47.6" fill="none" stroke={C.lumen} strokeWidth={16} strokeLinecap="round" />
      <Circle cx={88} cy={24} r={18} fill={C.coral} />
      <Path d="M60 92v12M74 82v32M88 72v52M102 82v32M116 92v12" stroke={C.blanco} strokeWidth={8} strokeLinecap="round" />
    </Svg>
  );
}
