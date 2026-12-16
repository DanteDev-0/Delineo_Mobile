import React from "react";
import { View, Text, TouchableOpacity, Modal } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function ErrorModal({
  visible,
  title = "Bağlantı Hatası",
  message,
  onRetry,
  onClose,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/75 justify-center items-center px-6">
        <View className="w-full bg-surface-container border border-outline rounded-lg p-5">
          {/* İkon + Başlık */}
          <View className="flex-row items-center mb-3">
            <View className="w-10 h-10 rounded-md bg-[#FF5449]/15 justify-center items-center mr-3">
              <Ionicons name="cloud-offline" size={22} color="#FF5449" />
            </View>
            <Text className="text-base font-bold text-white flex-1">
              {title}
            </Text>
          </View>

          {/* Hata Mesajı */}
          <View className="bg-surface-high border border-outline-variant rounded-md p-3 mb-5">
            <Text className="text-xs text-[#C9D1D9] font-mono leading-5">
              {message || "Sunucu ile bağlantı kurulamadı."}
            </Text>
          </View>

          {/* Butonlar */}
          <View className="flex-row gap-3">
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={onClose}
              className="flex-1 py-3 rounded-full bg-surface-high border border-outline-variant items-center"
            >
              <Text className="text-sm font-semibold text-white">Kapat</Text>
            </TouchableOpacity>

            {onRetry && (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={onRetry}
                className="flex-1 py-3 rounded-full bg-primary items-center"
              >
                <Text className="text-sm font-bold text-ink-black">
                  Tekrar Dene
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}
