import { useState, useEffect, useRef } from "react";
import { Accelerometer } from "expo-sensors";

const MAX_ROLL_DEG = 2.0; // Sağa-sola yatıklık toleransı (±2°)
const MAX_PITCH_DEG = 2.5; // Öne-arkaya 90° diklik toleransı (±2.5°)
const SMOOTHING = 0.25; // Baloncuk titreşimini yumuşatma katsayısı

export default function useSpiritLevel(enabled = true) {
  const [state, setState] = useState({
    rollDeg: 0,
    pitchDeg: 0,
    isRollOk: false,
    isPitchOk: false,
    isLevel: false,
    hint: "Telefonu dik tut",
  });

  const smoothRef = useRef({ x: 0, y: -1, z: 0 });

  useEffect(() => {
    if (!enabled) return undefined;

    Accelerometer.setUpdateInterval(60);

    const sub = Accelerometer.addListener(({ x, y, z }) => {
      const s = smoothRef.current;
      s.x = s.x + SMOOTHING * (x - s.x);
      s.y = s.y + SMOOTHING * (y - s.y);
      s.z = s.z + SMOOTHING * (z - s.z);

      // Dikey (portrait) tutuşta:
      // roll = sağa-sola yatıklık, pitch = öne-arkaya eğim (0° = tam 90° dik)
      const rollDeg =
        Math.atan2(s.x, Math.sqrt(s.y * s.y + 0.0001)) * (180 / Math.PI);
      const pitchDeg =
        Math.atan2(s.z, Math.sqrt(s.x * s.x + s.y * s.y + 0.0001)) *
        (180 / Math.PI);

      const isRollOk = Math.abs(rollDeg) <= MAX_ROLL_DEG;
      const isPitchOk = Math.abs(pitchDeg) <= MAX_PITCH_DEG;
      const isLevel = isRollOk && isPitchOk;

      let hint = "DİK";
      if (!isPitchOk) {
        hint = "Telefonu tam dik (90°) tut";
      } else if (!isRollOk) {
        hint = "Telefonu yatay düzleştir";
      }

      setState({
        rollDeg,
        pitchDeg,
        isRollOk,
        isPitchOk,
        isLevel,
        hint,
      });
    });

    return () => sub.remove();
  }, [enabled]);

  return state;
}
