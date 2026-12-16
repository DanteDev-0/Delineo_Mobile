import React, { useMemo } from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SvgXml } from "react-native-svg";

export default function ArtifactSvgCanvas({
  svgContent,
  inventoryCode,
  scaleLabel,
  width,
  height,
}) {
  // Eski DB kayıtlarındaki Android react-native-svg kayma bug'ını temizle
  const safeSvg = useMemo(() => {
    if (!svgContent) return null;
    return svgContent.replace(/\s*vector-effect="non-scaling-stroke"/g, "");
  }, [svgContent]);

  if (safeSvg) {
    return <SvgXml xml={safeSvg} width={width} height={height} />;
  }

  return (
    <View
      style={{ width, height }}
      className="justify-center items-center p-6 bg-white"
    >
      <View className="w-full h-full border border-gray-300 justify-center items-center">
        <Ionicons name="document-text-outline" size={48} color="#9CA3AF" />
        <Text className="text-sm font-semibold text-gray-500 mt-3">
          A4 Teknik Çizim (SVG)
        </Text>
        <Text className="text-xs text-gray-400 font-mono mt-1">
          {inventoryCode} • Ölçek {scaleLabel}
        </Text>
      </View>
    </View>
  );
}
