import React from "react";
import { View, Text } from "react-native";

const formatMm = (val) => {
  if (val === null || val === undefined || Number.isNaN(Number(val))) {
    return "-";
  }
  return `${Number(val).toFixed(1)} mm`;
};

function MetricTile({ label, value }) {
  return (
    <View className="flex-1 bg-[#161B22] border border-[#262C36] rounded-xl px-3.5 py-3">
      <Text className="text-xs text-[#8B949E] mb-1.5">{label}</Text>
      <Text className="text-base font-bold text-[#F3F4F6] font-mono">
        {value}
      </Text>
    </View>
  );
}

export default function ArtifactMeasuresGrid({ artifact, scaleLabel }) {
  const calc = artifact.calculatedArtifactMeasures || {};
  const manual = artifact.manualArtifactMeasures || {};

  const outerHeight =
    calc.outerHeightMm ?? calc.heightMm ?? artifact.outerHeightMm;
  const rimDiameter = calc.rimDiameterMm ?? artifact.rimDiameterMm;
  const maxBellyDiameter =
    calc.maxBellyDiameterMm ??
    calc.bellyDiameterMm ??
    artifact.maxBellyDiameterMm;
  const baseDiameter = calc.baseDiameterMm ?? artifact.baseDiameterMm;

  const innerDepth =
    manual.innerHeightMm ?? manual.innerDepthMm ?? artifact.innerHeightMm;
  const rimThickness = manual.rimThicknessMm;
  const bellyThickness = manual.bellyThicknessMm;
  const neckThickness = manual.neckThicknessMm;

  return (
    <View>
      <Text className="text-base font-bold text-[#F3F4F6] mb-3">
        Hesaplanan Ölçüler
      </Text>

      <View className="gap-3">
        <View className="flex-row gap-3">
          <MetricTile label="Dış Yükseklik" value={formatMm(outerHeight)} />
          <MetricTile label="Ağız Çapı" value={formatMm(rimDiameter)} />
        </View>

        <View className="flex-row gap-3">
          <MetricTile
            label="Maks. Gövde Çapı"
            value={formatMm(maxBellyDiameter)}
          />
          <MetricTile label="Taban Çapı" value={formatMm(baseDiameter)} />
        </View>

        <View className="flex-row gap-3">
          <MetricTile label="İç Derinlik" value={formatMm(innerDepth)} />
          <MetricTile label="Ölçek" value={scaleLabel} />
        </View>

        {(rimThickness != null || bellyThickness != null) && (
          <View className="flex-row gap-3">
            <MetricTile label="Ağız Cidar" value={formatMm(rimThickness)} />
            <MetricTile label="Gövde Cidar" value={formatMm(bellyThickness)} />
          </View>
        )}

        {neckThickness != null && (
          <View className="flex-row gap-3">
            <MetricTile label="Boyun Cidar" value={formatMm(neckThickness)} />
            <View className="flex-1" />
          </View>
        )}
      </View>
    </View>
  );
}
