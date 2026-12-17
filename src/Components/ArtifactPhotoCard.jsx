import React from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function ArtifactPhotoCard({
  photo,
  onClear,
  onOpenCamera,
  onOpenGallery,
}) {
  return (
    <View className="border border-dashed border-[#2E3642] bg-[#131820] rounded-2xl p-4 mb-6">
      {photo ? (
        <View className="mb-4">
          <Image
            source={{ uri: photo.uri }}
            className="w-full h-48 rounded-xl bg-[#0E1116]"
            resizeMode="contain"
          />
          <TouchableOpacity
            onPress={onClear}
            className="absolute top-2 right-2 bg-black/70 px-2.5 py-1 rounded-lg flex-row items-center gap-1"
          >
            <Ionicons name="close" size={14} color="#F3F4F6" />
            <Text className="text-xs text-[#F3F4F6] font-medium">Kaldır</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="items-center py-4">
          <View className="flex-row items-center justify-center gap-7 mb-4">
            <View className="w-16 h-20 items-center justify-center">
              <Ionicons name="flask-outline" size={50} color="#8B949E" />
            </View>

            <View className="h-16 border-l border-dashed border-[#2B323D]" />

            <View className="w-[60px] h-[78px] border border-[#8B949E] bg-[#161B22] justify-center items-center relative">
              <View className="w-2.5 h-2.5 bg-[#F3F4F6] absolute top-1 left-1" />
              <View className="w-2.5 h-2.5 bg-[#F3F4F6] absolute top-1 right-1" />
              <View className="w-2.5 h-2.5 bg-[#F3F4F6] absolute bottom-1 left-1" />
              <View className="w-2.5 h-2.5 bg-[#F3F4F6] absolute bottom-1 right-1" />
              <Text className="text-[10px] text-[#8B949E] font-mono">A4</Text>
            </View>
          </View>

          <Text className="text-xs text-[#8B949E] text-center mb-5">
            Sol tarafta seramik, sağda 4 köşeli A4 ArUco kağıdı
          </Text>
        </View>
      )}

      <View className="flex-row gap-3">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onOpenCamera}
          className="flex-1 flex-row items-center justify-center bg-[#1E242D] border border-[#2B323D] rounded-xl py-3 gap-2"
        >
          <Ionicons name="camera-outline" size={18} color="#F3F4F6" />
          <Text className="text-xs font-semibold text-[#F3F4F6]">
            Kamera ile Çek
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onOpenGallery}
          className="flex-1 flex-row items-center justify-center bg-transparent border border-[#2B323D] rounded-xl py-3 gap-2"
        >
          <Ionicons name="images-outline" size={18} color="#F3F4F6" />
          <Text className="text-xs font-semibold text-[#F3F4F6]">
            Galeriden Seç
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
