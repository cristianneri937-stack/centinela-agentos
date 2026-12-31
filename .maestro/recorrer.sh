#!/usr/bin/env bash
# Instala la app en un simulador con Face ID, la recorre y guarda capturas en /tmp/vistas.
set -uo pipefail
export PATH="$PATH:$HOME/.maestro/bin"
V=/tmp/vistas; mkdir -p "$V"
APP=$(ls -d /tmp/app/*.app | head -1)
ID=com.centinelastechnology.agentos
UDID=$(xcrun simctl list devices available -j | python3 -c "
import json,sys
d=json.load(sys.stdin)['devices']; c=[]
for r,l in d.items():
    if 'iOS' not in r: continue
    v=tuple(int(x) for x in r.split('iOS-')[1].split('-'))
    for x in l:
        if x['name'].startswith('iPhone') and 'Pro' in x['name'] and 'Max' not in x['name']: c.append((v,x['name'],x['udid']))
c.sort(); print(c[-1][2]); print(c[-1][:2],file=sys.stderr)")
xcrun simctl boot "$UDID"; xcrun simctl bootstatus "$UDID" -b | tail -2
xcrun simctl status_bar "$UDID" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 --wifiBars 3
xcrun simctl install "$UDID" "$APP" || exit 1
# Recién encendido, el simulador satura la máquina y pierde toques: se espera a que se calme
carga() { sysctl -n vm.loadavg | awk '{print int($2)}'; }
for _ in $(seq 1 60); do [ "$(carga)" -lt 50 ] && break; sleep 10; done; echo "Carga al empezar: $(carga)"
rostro() { xcrun simctl spawn "$UDID" notifyutil -p com.apple.BiometricKit_Sim.pearl.match; }
xcrun simctl spawn "$UDID" notifyutil -s com.apple.BiometricKit.enrollmentChanged 1
xcrun simctl spawn "$UDID" notifyutil -p com.apple.BiometricKit.enrollmentChanged
foto() { xcrun simctl io "$UDID" screenshot "$V/$1.png" >/dev/null 2>&1; }
correr() { maestro --device "$UDID" test --test-output-dir "$V/reporte-$1" ".maestro/$1.yaml" > "$V/$1.txt" 2>&1; local r=$?; echo "$1: $r"; tail -30 "$V/$1.txt"; return $r; }

xcrun simctl launch "$UDID" $ID; sleep 3; foto 00-permiso
correr 0-permiso; sleep 2; foto 01-entrada
rostro; sleep 4; rostro; sleep 4
foto 02-hoy
cd "$GITHUB_WORKSPACE" 2>/dev/null || true
FALLO=0
correr 1-recorrido || FALLO=1
find "$V/reporte-1-recorrido" -name "*.png" -exec cp {} "$V/" \;
foto 90-final
# Al reabrir, lo anotado sigue ahí y vuelve a pedir Face ID
xcrun simctl terminate "$UDID" $ID; xcrun simctl launch "$UDID" $ID; sleep 3; foto 91-reabre; sleep 3; rostro; sleep 3; foto 92-guardado
# Otra vuelta corta: los botones responden después de cerrar una hoja con teclado
sleep 1; correr 2-vuelta || FALLO=1
find "$V/reporte-2-vuelta" -name "*.png" -exec cp {} "$V/" \;
# Selector de apps cubierto
xcrun simctl launch "$UDID" com.apple.Preferences; sleep 2; xcrun simctl launch "$UDID" $ID; sleep 1; foto 93-regresa
xcrun simctl spawn "$UDID" log show --last 6m --predicate 'process == "CENTINELAAgentOS"' --style compact 2>/dev/null | grep -iE "error|exception|fatal" | grep -v XCTElementQuery | head -60 > "$V/registro.txt"
find "$V" -name '*.png' -size +0 | while read -r f; do sips -Z 1100 "$f" >/dev/null 2>&1; done
rm -rf "$V"/reporte-*/*/*/logs
ls -la "$V"
exit $FALLO
