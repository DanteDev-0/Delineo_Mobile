import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const BAR_WIDTH = 136;
const BUBBLE_WIDTH = 30;
const MAX_OFFSET = (BAR_WIDTH - BUBBLE_WIDTH) / 2 - 4;

export default function SpiritLevelBar({
  rollDeg,
  pitchDeg,
  isRollOk,
  isPitchOk,
  isLevel,
}) {
  const clampedNorm = Math.max(-1, Math.min(1, rollDeg / 15));
  const translateX = clampedNorm * MAX_OFFSET;
  const activeAngle = !isPitchOk ? Math.abs(pitchDeg) : Math.abs(rollDeg);

  const accentColor = isLevel ? "#22C55E" : "#EF4444";

  return (
    <View className="items-center">
      <View className="flex-row items-center gap-2.5">
        {/* Yatay Terazi Tüpü */}
        <View
          style={{ width: BAR_WIDTH }}
          className="h-8 rounded-lg bg-[#0E1116]/85 border border-[#262C36] justify-center items-center overflow-hidden"
        >
          {/* Arka Plan Çizgileri */}
          <View className="absolute inset-0 flex-row items-center justify-between px-3 opacity-35">
            {Array.from({ length: 13 }).map((_, idx) => (
              <View
                key={idx}
                className={`w-[1px] ${
                  idx === 6 ? "h-5 bg-[#F3F4F6]" : "h-2.5 bg-[#8B949E]"
                }`}
              />
            ))}
          </View>

          {/* Merkez Hedef Çerçevesi */}
          <View
            style={{
              width: BUBBLE_WIDTH + 4,
              borderColor: isRollOk ? "#22C55E" : "#4B5563",
            }}
            className="h-5 rounded-full border"
          />

          {/* Hareketli Baloncuk */}
          <View
            style={{
              width: BUBBLE_WIDTH,
              backgroundColor: isLevel
                ? "rgba(34, 197, 94, 0.35)"
                : "rgba(239, 68, 68, 0.35)",
              borderColor: accentColor,
              transform: [{ translateX }],
            }}
            className="absolute h-4 rounded-full border-[1.5px]"
          />
        </View>

        {/* Derece Okuması */}
        <View className="flex-row items-center gap-1 bg-[#0E1116]/85 border border-[#262C36] rounded-lg px-2 py-1.5 min-w-[66px] justify-center">
          <Ionicons
            name={isLevel ? "checkmark-circle" : "warning"}
            size={13}
            color={accentColor}
          />
          <Text
            style={{ color: accentColor }}
            className="text-xs font-mono font-bold"
          >
            {activeAngle.toFixed(1)}°
          </Text>
        </View>
      </View>

      {/* Öne/Arkaya Eğim Uyarısı */}
      {!isPitchOk && (
        <View className="mt-1.5 px-2.5 py-0.5 rounded-full bg-[#EF4444]/20 border border-[#EF4444]/50">
          <Text className="text-[10px] font-semibold text-[#FCA5A5]">
            Öne / arkaya eğik ({Math.abs(pitchDeg).toFixed(1)}°) — dik tut
          </Text>
        </View>
      )}
    </View>
  );
}
