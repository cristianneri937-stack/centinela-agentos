import { NativeTabs } from 'expo-router/native-tabs';
import { C } from '@/ui/tema';

/** Barra nativa de iOS: en iOS 26 es de cristal líquido y se encoge al bajar. */
export default function Pestanas() {
  return (
    <NativeTabs tintColor={C.lumen} minimizeBehavior="onScrollDown" blurEffect="systemChromeMaterialDark">
      <NativeTabs.Trigger name="index" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Icon src={require('../../../assets/hoy.png')} renderingMode="template" />
        <NativeTabs.Trigger.Label>Hoy</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="vender" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Icon sf={{ default: 'tag', selected: 'tag.fill' }} />
        <NativeTabs.Trigger.Label>Vender</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="calcular" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Icon sf="plus.forwardslash.minus" />
        <NativeTabs.Trigger.Label>Calcular</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="dirigir" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Icon sf="waveform" />
        <NativeTabs.Trigger.Label>Dirigir</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
