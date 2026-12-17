import React from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";

const normalizeDecimal = (text) => text.replace(",", ".");

function MeasureInput({ label, value, onChangeText, placeholder }) {
  return (
    <View className="flex-1">
      <Text className="text-xs text-[#8B949E] mb-1.5" numberOfLines={1}>
        {label}
      </Text>
      <View className="flex-row items-center bg-[#161B22] border border-[#262C36] rounded-xl px-3.5 h-12">
        <TextInput
          value={value}
          onChangeText={(t) => onChangeText(normalizeDecimal(t))}
          placeholder={placeholder}
          placeholderTextColor="#6E7681"
          keyboardType="decimal-pad"
          className="flex-1 text-[#F3F4F6] text-sm font-mono"
        />
        <Text className="text-xs text-[#8B949E] font-mono ml-2">mm</Text>
      </View>
    </View>
  );
}

export default function ArtifactMeasureForm({ form, onChange }) {
  return (
    <>
      <Text className="text-base font-bold text-[#F3F4F6] mb-2.5">
        Temel Bilgiler
      </Text>

      <Text className="text-xs text-[#8B949E] mb-1.5">Envanter Kodu</Text>
      <TextInput
        value={form.inventoryCode}
        onChangeText={(v) => onChange("inventoryCode", v)}
        placeholder="Örn: KZP-2026-01"
        placeholderTextColor="#6E7681"
        autoCapitalize="characters"
        className="bg-[#161B22] border border-[#262C36] rounded-xl px-3.5 h-12 text-[#F3F4F6] text-sm mb-6"
      />

      <Text className="text-base font-bold text-[#F3F4F6] mb-3">
        Manuel Ölçümler (mm)
      </Text>

      <View className="flex-row gap-3 mb-3.5">
        <MeasureInput
          label="İç Derinlik"
          value={form.innerHeightMm}
          onChangeText={(v) => onChange("innerHeightMm", v)}
          placeholder="185"
        />
        <MeasureInput
          label="Ağız Cidar Kalınlığı"
          value={form.rimThicknessMm}
          onChangeText={(v) => onChange("rimThicknessMm", v)}
          placeholder="4.0"
        />
      </View>

      <View className="flex-row gap-3 mb-5">
        <MeasureInput
          label="Boyun Kalınlığı (Opsiyonel)"
          value={form.neckThicknessMm}
          onChangeText={(v) => onChange("neckThicknessMm", v)}
          placeholder="4.0"
        />
        <MeasureInput
          label="Gövde / Karın Kalınlığı"
          value={form.bellyThicknessMm}
          onChangeText={(v) => onChange("bellyThicknessMm", v)}
          placeholder="6.0"
        />
      </View>

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => onChange("isFlatBase", !form.isFlatBase)}
        className="flex-row items-center justify-between bg-[#161B22] border border-[#262C36] rounded-xl px-4 py-3.5"
      >
        <Text className="text-sm font-semibold text-[#F3F4F6]">
          Düz Taban (Flat Base)
        </Text>

        <View
          className={`w-12 h-7 rounded-full p-1 justify-center ${
            form.isFlatBase
              ? "bg-[#DF754B] items-end"
              : "bg-[#262C36] items-start"
          }`}
        >
          <View className="w-5 h-5 rounded-full bg-[#0E1116]" />
        </View>
      </TouchableOpacity>
    </>
  );
}
