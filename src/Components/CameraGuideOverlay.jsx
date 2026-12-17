import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

function CornerBrackets({ color }) {
  const base = {
    position: "absolute",
    width: 18,
    height: 18,
    borderColor: color,
  };
  return (
    <>
      <View
        style={[
          base,
          {
            top: -1,
            left: -1,
            borderTopWidth: 2.5,
            borderLeftWidth: 2.5,
            borderTopLeftRadius: 6,
          },
        ]}
      />
      <View
        style={[
          base,
          {
            top: -1,
            right: -1,
            borderTopWidth: 2.5,
            borderRightWidth: 2.5,
            borderTopRightRadius: 6,
          },
        ]}
      />
      <View
        style={[
          base,
          {
            bottom: -1,
            left: -1,
            borderBottomWidth: 2.5,
            borderLeftWidth: 2.5,
            borderBottomLeftRadius: 6,
          },
        ]}
      />
      <View
        style={[
          base,
          {
            bottom: -1,
            right: -1,
            borderBottomWidth: 2.5,
            borderRightWidth: 2.5,
            borderBottomRightRadius: 6,
          },
        ]}
      />
    </>
  );
}

function ArucoTargetCorner({ positionStyle, color }) {
  return (
    <View
      style={[positionStyle, { borderColor: color }]}
      className="absolute w-7 h-7 border-[1.5px] rounded-sm justify-center items-center"
    >
      <View
        style={{ backgroundColor: color }}
        className="w-1.5 h-1.5 rounded-full opacity-80"
      />
    </View>
  );
}

export default function CameraGuideOverlay({
  isReady,
  isArucoValid,
  statusMessage,
  detectedMarkers,
}) {
  const ceramicColor = isReady ? "#22C55E" : "#EF4444";
  const arucoColor = isArucoValid ? "#22C55E" : "#EF4444";

  return (
    <View pointerEvents="none" className="absolute inset-0 justify-center px-3">
      {/* İki Kutucuk Satırı */}
      <View className="flex-row gap-2.5 w-full" style={{ height: "54%" }}>
        {/* SOL KUTU: SERAMİK */}
        <View className="flex-1 relative">
          <View
            style={{ backgroundColor: ceramicColor }}
            className="self-center px-2.5 py-0.5 rounded-t-md -mb-[1px]"
          >
            <Text className="text-[10px] font-bold tracking-wider text-white">
              SERAMİK
            </Text>
          </View>

          <View
            style={{ borderColor: `${ceramicColor}55` }}
            className="flex-1 rounded-md border relative justify-center items-center"
          >
            <CornerBrackets color={ceramicColor} />

            {/* Dikey Simetri Ekseni Kılavuzu */}
            <View
              style={{ borderColor: `${ceramicColor}70` }}
              className="h-[88%] border-l border-dashed"
            />
          </View>
        </View>

        {/* SAĞ KUTU: ARUCO (Mesafe Kilidi) */}
        <View className="flex-1 relative">
          <View
            style={{ backgroundColor: arucoColor }}
            className="self-center px-2.5 py-0.5 rounded-t-md -mb-[1px]"
          >
            <Text className="text-[10px] font-bold tracking-wider text-white">
              ARUCO {detectedMarkers > 0 ? `(${detectedMarkers}/4)` : ""}
            </Text>
          </View>

          <View
            style={{ borderColor: `${arucoColor}55` }}
            className="flex-1 rounded-md border relative"
          >
            <CornerBrackets color={arucoColor} />

            {/* 4 ArUco Köşe Hedefi — kullanıcı bunlara oturtarak mesafeyi sabitler */}
            <ArucoTargetCorner
              positionStyle={{ top: "10%", left: "10%" }}
              color={arucoColor}
            />
            <ArucoTargetCorner
              positionStyle={{ top: "10%", right: "10%" }}
              color={arucoColor}
            />
            <ArucoTargetCorner
              positionStyle={{ bottom: "10%", right: "10%" }}
              color={arucoColor}
            />
            <ArucoTargetCorner
              positionStyle={{ bottom: "10%", left: "10%" }}
              color={arucoColor}
            />
          </View>
        </View>
      </View>

      {/* Alt Durum Etiketi */}
      <View className="items-center mt-3">
        <View
          style={{
            backgroundColor: isReady
              ? "rgba(22, 101, 52, 0.9)"
              : "rgba(127, 29, 29, 0.9)",
            borderColor: isReady ? "#22C55E" : "#EF4444",
          }}
          className="flex-row items-center gap-1.5 px-3.5 py-1.5 rounded-full border"
        >
          <Ionicons
            name={isReady ? "checkmark" : "close"}
            size={14}
            color="#FFFFFF"
          />
          <Text className="text-xs font-bold text-white tracking-wide">
            {isReady ? "HAZIR" : statusMessage}
          </Text>
        </View>
      </View>
    </View>
  );
}
