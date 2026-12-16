import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { createArtifact } from "../Api/artifactApi";

export default function CreateArtifactScreen({ navigation }) {
  const [photo, setPhoto] = useState(null);
  const [inventoryCode, setInventoryCode] = useState("");
  const [innerHeightMm, setInnerHeightMm] = useState("");
  const [rimThicknessMm, setRimThicknessMm] = useState("");
  const [neckThicknessMm, setNeckThicknessMm] = useState("");
  const [bellyThicknessMm, setBellyThicknessMm] = useState("");
  const [isFlatBase, setIsFlatBase] = useState(true);
  const [loading, setLoading] = useState(false);

  const normalizeDecimal = (text) => text.replace(",", ".");

  const pickFromCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "İzin Gerekli",
        "Fotoğraf çekmek için kamera izni vermelisin.",
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      quality: 1,
    });

    if (!result.canceled && result.assets?.length > 0) {
      setPhoto(result.assets[0]);
    }
  };

  const pickFromGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "İzin Gerekli",
        "Fotoğraf seçmek için galeri izni vermelisin.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 1,
    });

    if (!result.canceled && result.assets?.length > 0) {
      setPhoto(result.assets[0]);
    }
  };

  const handleSubmit = async () => {
    if (!photo) {
      Alert.alert(
        "Eksik Bilgi",
        "Lütfen seramik fotoğrafı çek veya galeriden seç.",
      );
      return;
    }

    if (
      !inventoryCode.trim() ||
      !innerHeightMm.trim() ||
      !rimThicknessMm.trim()
    ) {
      Alert.alert(
        "Eksik Bilgi",
        "Envanter kodu, iç derinlik ve ağız cidar kalınlığı zorunludur.",
      );
      return;
    }

    const parsedInnerHeight = parseFloat(normalizeDecimal(innerHeightMm));
    const parsedRimThickness = parseFloat(normalizeDecimal(rimThicknessMm));
    const parsedNeckThickness = neckThicknessMm.trim()
      ? parseFloat(normalizeDecimal(neckThicknessMm))
      : null;
    const parsedBellyThickness = bellyThicknessMm.trim()
      ? parseFloat(normalizeDecimal(bellyThicknessMm))
      : null;

    if (
      Number.isNaN(parsedInnerHeight) ||
      Number.isNaN(parsedRimThickness) ||
      (parsedNeckThickness !== null && Number.isNaN(parsedNeckThickness)) ||
      (parsedBellyThickness !== null && Number.isNaN(parsedBellyThickness))
    ) {
      Alert.alert(
        "Geçersiz Ölçü",
        "Lütfen ölçüm alanlarına geçerli sayılar gir.",
      );
      return;
    }

    const payload = {
      inventoryCode: inventoryCode.trim(),
      innerHeightMm: parsedInnerHeight,
      rimThicknessMm: parsedRimThickness,
      neckThicknessMm: parsedNeckThickness,
      bellyThicknessMm: parsedBellyThickness,
      isFlatBase,
    };

    try {
      setLoading(true);
      const created = await createArtifact(payload, photo);
      navigation.replace("ArtifactDetail", {
        id: created.id,
        artifact: created,
      });
    } catch (err) {
      Alert.alert(
        "Profil Çıkarılamadı",
        err.message || "Sunucu hatası oluştu.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#111317" }}>
      <SafeAreaView
        style={{ flex: 1, backgroundColor: "#111317" }}
        edges={["top", "left", "right", "bottom"]}
      >
        <StatusBar barStyle="light-content" backgroundColor="#111317" />

        {/* Üst Bar */}
        <View className="flex-row items-center px-4 py-3.5">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => navigation?.goBack()}
            className="w-10 h-10 rounded-xl bg-[#161B22] border border-[#262C36] justify-center items-center mr-3.5"
          >
            <Ionicons name="arrow-back" size={20} color="#F3F4F6" />
          </TouchableOpacity>
          <Text className="text-[22px] font-bold text-[#F3F4F6] tracking-tight">
            Yeni Eser
          </Text>
        </View>

        <View className="h-[1px] bg-[#1D222B]" />

        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            className="flex-1 px-4 pt-4"
            contentContainerStyle={{ paddingBottom: 28 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Fotoğraf Çekim / Yükleme Kartı */}
            <View className="border border-dashed border-[#2E3642] bg-[#131820] rounded-2xl p-4 mb-6">
              {photo ? (
                <View className="mb-4">
                  <Image
                    source={{ uri: photo.uri }}
                    className="w-full h-48 rounded-xl bg-[#0E1116]"
                    resizeMode="contain"
                  />
                  <TouchableOpacity
                    onPress={() => setPhoto(null)}
                    className="absolute top-2 right-2 bg-black/70 px-2.5 py-1 rounded-lg flex-row items-center gap-1"
                  >
                    <Ionicons name="close" size={14} color="#F3F4F6" />
                    <Text className="text-xs text-[#F3F4F6] font-medium">
                      Kaldır
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View className="items-center py-4">
                  {/* Temsili Seramik + A4 ArUco Şeması */}
                  <View className="flex-row items-center justify-center gap-7 mb-4">
                    {/* Sol: Seramik ikonu */}
                    <View className="w-16 h-20 items-center justify-center">
                      <Ionicons
                        name="flask-outline"
                        size={50}
                        color="#8B949E"
                      />
                    </View>

                    <View className="h-16 border-l border-dashed border-[#2B323D]" />

                    {/* Sağ: 4 Köşeli A4 ArUco şeması */}
                    <View className="w-[60px] h-[78px] border border-[#8B949E] bg-[#161B22] justify-center items-center relative">
                      <View className="w-2.5 h-2.5 bg-[#F3F4F6] absolute top-1 left-1" />
                      <View className="w-2.5 h-2.5 bg-[#F3F4F6] absolute top-1 right-1" />
                      <View className="w-2.5 h-2.5 bg-[#F3F4F6] absolute bottom-1 left-1" />
                      <View className="w-2.5 h-2.5 bg-[#F3F4F6] absolute bottom-1 right-1" />
                      <Text className="text-[10px] text-[#8B949E] font-mono">
                        A4
                      </Text>
                    </View>
                  </View>

                  <Text className="text-xs text-[#8B949E] text-center mb-5">
                    Sol tarafta seramik, sağda 4 köşeli A4 ArUco kağıdı
                  </Text>
                </View>
              )}

              {/* Kamera / Galeri Butonları */}
              <View className="flex-row gap-3">
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={pickFromCamera}
                  className="flex-1 flex-row items-center justify-center bg-[#1E242D] border border-[#2B323D] rounded-xl py-3 gap-2"
                >
                  <Ionicons name="camera-outline" size={18} color="#F3F4F6" />
                  <Text className="text-xs font-semibold text-[#F3F4F6]">
                    Kamera ile Çek
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={pickFromGallery}
                  className="flex-1 flex-row items-center justify-center bg-transparent border border-[#2B323D] rounded-xl py-3 gap-2"
                >
                  <Ionicons name="images-outline" size={18} color="#F3F4F6" />
                  <Text className="text-xs font-semibold text-[#F3F4F6]">
                    Galeriden Seç
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Bölüm 1: Temel Bilgiler */}
            <Text className="text-base font-bold text-[#F3F4F6] mb-2.5">
              Temel Bilgiler
            </Text>

            <Text className="text-xs text-[#8B949E] mb-1.5">Envanter Kodu</Text>
            <TextInput
              value={inventoryCode}
              onChangeText={setInventoryCode}
              placeholder="Örn: KZP-2026-01"
              placeholderTextColor="#6E7681"
              autoCapitalize="characters"
              className="bg-[#161B22] border border-[#262C36] rounded-xl px-3.5 h-12 text-[#F3F4F6] text-sm mb-6"
            />

            {/* Bölüm 2: Manuel Ölçümler */}
            <Text className="text-base font-bold text-[#F3F4F6] mb-3">
              Manuel Ölçümler (mm)
            </Text>

            {/* Satır 1 */}
            <View className="flex-row gap-3 mb-3.5">
              <View className="flex-1">
                <Text className="text-xs text-[#8B949E] mb-1.5">
                  İç Derinlik
                </Text>
                <View className="flex-row items-center bg-[#161B22] border border-[#262C36] rounded-xl px-3.5 h-12">
                  <TextInput
                    value={innerHeightMm}
                    onChangeText={(t) => setInnerHeightMm(normalizeDecimal(t))}
                    placeholder="185"
                    placeholderTextColor="#6E7681"
                    keyboardType="decimal-pad"
                    className="flex-1 text-[#F3F4F6] text-sm font-mono"
                  />
                  <Text className="text-xs text-[#8B949E] font-mono ml-2">
                    mm
                  </Text>
                </View>
              </View>

              <View className="flex-1">
                <Text className="text-xs text-[#8B949E] mb-1.5">
                  Ağız Cidar Kalınlığı
                </Text>
                <View className="flex-row items-center bg-[#161B22] border border-[#262C36] rounded-xl px-3.5 h-12">
                  <TextInput
                    value={rimThicknessMm}
                    onChangeText={(t) => setRimThicknessMm(normalizeDecimal(t))}
                    placeholder="4.0"
                    placeholderTextColor="#6E7681"
                    keyboardType="decimal-pad"
                    className="flex-1 text-[#F3F4F6] text-sm font-mono"
                  />
                  <Text className="text-xs text-[#8B949E] font-mono ml-2">
                    mm
                  </Text>
                </View>
              </View>
            </View>

            {/* Satır 2 */}
            <View className="flex-row gap-3 mb-5">
              <View className="flex-1">
                <Text
                  className="text-xs text-[#8B949E] mb-1.5"
                  numberOfLines={1}
                >
                  Boyun Kalınlığı (Opsiyonel)
                </Text>
                <View className="flex-row items-center bg-[#161B22] border border-[#262C36] rounded-xl px-3.5 h-12">
                  <TextInput
                    value={neckThicknessMm}
                    onChangeText={(t) =>
                      setNeckThicknessMm(normalizeDecimal(t))
                    }
                    placeholder="4.0"
                    placeholderTextColor="#6E7681"
                    keyboardType="decimal-pad"
                    className="flex-1 text-[#F3F4F6] text-sm font-mono"
                  />
                  <Text className="text-xs text-[#8B949E] font-mono ml-2">
                    mm
                  </Text>
                </View>
              </View>

              <View className="flex-1">
                <Text
                  className="text-xs text-[#8B949E] mb-1.5"
                  numberOfLines={1}
                >
                  Gövde / Karın Kalınlığı
                </Text>
                <View className="flex-row items-center bg-[#161B22] border border-[#262C36] rounded-xl px-3.5 h-12">
                  <TextInput
                    value={bellyThicknessMm}
                    onChangeText={(t) =>
                      setBellyThicknessMm(normalizeDecimal(t))
                    }
                    placeholder="6.0"
                    placeholderTextColor="#6E7681"
                    keyboardType="decimal-pad"
                    className="flex-1 text-[#F3F4F6] text-sm font-mono"
                  />
                  <Text className="text-xs text-[#8B949E] font-mono ml-2">
                    mm
                  </Text>
                </View>
              </View>
            </View>

            {/* Düz Taban Toggle Satırı */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setIsFlatBase((prev) => !prev)}
              className="flex-row items-center justify-between bg-[#161B22] border border-[#262C36] rounded-xl px-4 py-3.5"
            >
              <Text className="text-sm font-semibold text-[#F3F4F6]">
                Düz Taban (Flat Base)
              </Text>

              {/* Tasarımdaki Terracotta Pill Switch */}
              <View
                className={`w-12 h-7 rounded-full p-1 justify-center ${
                  isFlatBase
                    ? "bg-[#DF754B] items-end"
                    : "bg-[#262C36] items-start"
                }`}
              >
                <View className="w-5 h-5 rounded-full bg-[#0E1116]" />
              </View>
            </TouchableOpacity>
          </ScrollView>

          {/* Sabit Alt CTA Butonu */}
          <View className="px-4 pt-3 pb-4 border-t border-[#1D222B] bg-[#0E1116]">
            <TouchableOpacity
              activeOpacity={0.85}
              disabled={loading}
              onPress={handleSubmit}
              className={`w-full py-4 rounded-full items-center justify-center flex-row gap-2 ${
                loading ? "bg-[#DF754B]/60" : "bg-[#DF754B]"
              }`}
            >
              {loading ? (
                <ActivityIndicator color="#0E1116" />
              ) : (
                <Text className="text-base font-bold text-[#0E1116]">
                  1:1 Profil Çıkar
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
