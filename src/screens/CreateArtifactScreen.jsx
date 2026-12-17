import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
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
import ArtifactPhotoCard from "../Components/ArtifactPhotoCard";
import ArtifactMeasureForm from "../Components/ArtifactMeasureForm";
import GuidedCameraModal from "../Components/GuidedCameraModal";

const INITIAL_FORM = {
  inventoryCode: "",
  innerHeightMm: "",
  rimThicknessMm: "",
  neckThicknessMm: "",
  bellyThicknessMm: "",
  isFlatBase: true,
};

const parseOptionalNumber = (raw) =>
  raw.trim() ? parseFloat(raw.replace(",", ".")) : null;

export default function CreateArtifactScreen({ navigation }) {
  const [photo, setPhoto] = useState(null); // { uri, fieldOfView }
  const [form, setForm] = useState(INITIAL_FORM);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const updateField = (key, value) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleCameraCapture = ({ photoUri, fieldOfView }) => {
    setPhoto({ uri: photoUri, fieldOfView: fieldOfView ?? null });
    setCameraOpen(false);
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
      setPhoto({ ...result.assets[0], fieldOfView: null });
    }
  };

  const buildValidatedPayload = () => {
    if (!photo) {
      Alert.alert(
        "Eksik Bilgi",
        "Lütfen seramik fotoğrafı çek veya galeriden seç.",
      );
      return null;
    }

    if (
      !form.inventoryCode.trim() ||
      !form.innerHeightMm.trim() ||
      !form.rimThicknessMm.trim()
    ) {
      Alert.alert(
        "Eksik Bilgi",
        "Envanter kodu, iç derinlik ve ağız cidar kalınlığı zorunludur.",
      );
      return null;
    }

    const innerHeightMm = parseOptionalNumber(form.innerHeightMm);
    const rimThicknessMm = parseOptionalNumber(form.rimThicknessMm);
    const neckThicknessMm = parseOptionalNumber(form.neckThicknessMm);
    const bellyThicknessMm = parseOptionalNumber(form.bellyThicknessMm);

    const nums = [
      innerHeightMm,
      rimThicknessMm,
      neckThicknessMm,
      bellyThicknessMm,
    ];
    if (nums.some((n) => n !== null && Number.isNaN(n))) {
      Alert.alert(
        "Geçersiz Ölçü",
        "Lütfen ölçüm alanlarına geçerli sayılar gir.",
      );
      return null;
    }

    return {
      inventoryCode: form.inventoryCode.trim(),
      innerHeightMm,
      rimThicknessMm,
      neckThicknessMm,
      bellyThicknessMm,
      isFlatBase: form.isFlatBase,
      fieldOfView: photo.fieldOfView ?? null,
    };
  };

  const handleSubmit = async () => {
    const payload = buildValidatedPayload();
    if (!payload) return;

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
    <SafeAreaView
      className="flex-1 bg-[#111317]"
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
          <ArtifactPhotoCard
            photo={photo}
            onClear={() => setPhoto(null)}
            onOpenCamera={() => setCameraOpen(true)}
            onOpenGallery={pickFromGallery}
          />

          <ArtifactMeasureForm form={form} onChange={updateField} />
        </ScrollView>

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

      <GuidedCameraModal
        visible={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCapture={handleCameraCapture}
      />
    </SafeAreaView>
  );
}
