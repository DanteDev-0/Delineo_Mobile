import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  StatusBar,
  Modal,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { SvgXml } from "react-native-svg";

import { getArtifactById, deleteArtifact } from "../Api/artifactApi";

// API bağlanana kadar ekranı doğrudan önizlemek için temsili veri
const MOCK_ARTIFACT = {
  id: 1,
  inventoryCode: "TR-2026-014",
  createdAt: "16.12.2026",
  outerHeightMm: 198.2,
  rimDiameterMm: 55.8,
  maxBellyDiameterMm: 94.6,
  baseDiameterMm: 48.6,
  innerHeightMm: 185.0,
  scale: "1:2",
  svgContent: null, // Backend'den gelen <svg>...</svg> metni buraya düşecek
  originalPhotoUrl: null,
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

export default function ArtifactDetailScreen({ navigation, route }) {
  // Detay ekranına başka ekrandan obje gönderilirse onu, yoksa mock veriyi kullan
  const [artifact, setArtifact] = useState(route?.params?.artifact || null);
  const [deleting, setDeleting] = useState(false);

  const [activeTab, setActiveTab] = useState("svg"); // "svg" | "photo"
  const [isFullScreen, setIsFullScreen] = useState(false);

  const { width } = useWindowDimensions();
  const canvasWidth = width - 32; // px-4 (16 + 16)
  const a4Height = canvasWidth * (297 / 210);

  useEffect(() => {
    const id = route?.params?.id;
    if (!id) return;
    if (artifact?.svgContent) return; // Liste ekranından SVG zaten geldiyse tekrar istek atma

    getArtifactById(id)
      .then(setArtifact)
      .catch((err) => Alert.alert("Hata", err.message));
  }, [route?.params?.id]);

  const handleDelete = () => {
    if (!artifact?.id || deleting) return;
    Alert.alert(
      "Eseri Sil",
      `${artifact.inventoryCode} kaydını silmek istediğine emin misin?`,
      [
        { text: "Vazgeç", style: "cancel" },
        {
          text: "Sil",
          style: "destructive",
          onPress: async () => {
            try {
              setDeleting(true);
              await deleteArtifact(artifact.id);
              navigation.goBack();
            } catch (err) {
              Alert.alert("Silinemedi", err.message);
            } finally {
              setDeleting(false);
            }
          },
        },
      ],
    );
  };

  const handleExportStub = (actionName) => {
    Alert.alert(
      actionName,
      "Bu özellik backend bağlantısından sonra eklenecek.",
    );
  };

  const renderSvgCanvas = (targetWidth, targetHeight) => {
    if (artifact.svgContent) {
      return (
        <SvgXml
          xml={artifact.svgContent}
          width={targetWidth}
          height={targetHeight}
        />
      );
    }

    return (
      <View
        style={{ width: targetWidth, height: targetHeight }}
        className="justify-center items-center p-6"
      >
        <View className="w-full h-full border border-gray-300 justify-center items-center">
          <Ionicons name="document-text-outline" size={48} color="#9CA3AF" />
          <Text className="text-sm font-semibold text-gray-500 mt-3">
            A4 Teknik Çizim (SVG)
          </Text>
          <Text className="text-xs text-gray-400 font-mono mt-1">
            {artifact.inventoryCode} • Ölçek {artifact.scale || "1:2"}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-[#0E1116]">
      <StatusBar barStyle="light-content" backgroundColor="#0E1116" />

      {/* Üst Bar */}
      <View className="flex-row items-center justify-between px-4 py-3.5">
        <View className="flex-row items-center flex-1 mr-3">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => navigation?.goBack()}
            className="w-10 h-10 rounded-xl bg-[#161B22] border border-[#262C36] justify-center items-center mr-3.5"
          >
            <Ionicons name="arrow-back" size={20} color="#F3F4F6" />
          </TouchableOpacity>
          <Text
            numberOfLines={1}
            className="text-[20px] font-bold text-[#F3F4F6] tracking-tight flex-1"
          >
            {artifact.inventoryCode}
          </Text>
        </View>

        <View className="flex-row items-center gap-2.5">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => handleExportStub("Paylaş")}
            className="w-10 h-10 rounded-xl bg-[#161B22] border border-[#262C36] justify-center items-center"
          >
            <Ionicons name="share-outline" size={19} color="#F3F4F6" />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleDelete}
            className="w-10 h-10 rounded-xl bg-[#161B22] border border-[#262C36] justify-center items-center"
          >
            <Ionicons name="trash-outline" size={19} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>

      <View className="h-[1px] bg-[#1D222B]" />

      <ScrollView
        className="flex-1 px-4 pt-4"
        contentContainerStyle={{ paddingBottom: 28 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Segmented Control */}
        <View className="flex-row bg-[#131820] border border-[#262C36] rounded-full p-1 mb-4">
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setActiveTab("svg")}
            className={`flex-1 py-2.5 rounded-full items-center ${
              activeTab === "svg" ? "bg-[#1E242D]" : "bg-transparent"
            }`}
          >
            <Text
              className={`text-xs font-semibold ${
                activeTab === "svg" ? "text-[#F3F4F6]" : "text-[#8B949E]"
              }`}
            >
              Teknik Çizim (SVG)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setActiveTab("photo")}
            className={`flex-1 py-2.5 rounded-full items-center ${
              activeTab === "photo" ? "bg-[#1E242D]" : "bg-transparent"
            }`}
          >
            <Text
              className={`text-xs font-semibold ${
                activeTab === "photo" ? "text-[#F3F4F6]" : "text-[#8B949E]"
              }`}
            >
              Orijinal Fotoğraf
            </Text>
          </TouchableOpacity>
        </View>

        {/* Çizim / Orijinal Fotoğraf Tuvali */}
        <View className="bg-white rounded-2xl overflow-hidden mb-6 relative">
          {activeTab === "svg" ? (
            renderSvgCanvas(canvasWidth, Math.min(a4Height, 440))
          ) : artifact.originalPhotoUrl ? (
            <Image
              source={{ uri: artifact.originalPhotoUrl }}
              style={{ width: canvasWidth, height: 380 }}
              resizeMode="contain"
              className="bg-[#161B22]"
            />
          ) : (
            <View
              style={{ width: canvasWidth, height: 380 }}
              className="bg-[#161B22] justify-center items-center"
            >
              <Ionicons name="image-outline" size={44} color="#6E7681" />
              <Text className="text-xs text-[#8B949E] mt-2">
                Orijinal fotoğraf henüz yüklenmedi
              </Text>
            </View>
          )}

          {/* Sağ Alt: Yakınlaştır / Tam Ekran Butonu */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setIsFullScreen(true)}
            className="absolute bottom-3 right-3 flex-row items-center bg-[#232830]/95 px-3.5 py-2 rounded-full gap-1.5"
          >
            <Ionicons name="scan-outline" size={14} color="#F3F4F6" />
            <Text className="text-xs font-semibold text-[#F3F4F6]">
              Yakınlaştır / Tam Ekran
            </Text>
          </TouchableOpacity>
        </View>

        {/* Hesaplanan Ölçüler */}
        <Text className="text-base font-bold text-[#F3F4F6] mb-3">
          Hesaplanan Ölçüler
        </Text>

        <View className="gap-3">
          <View className="flex-row gap-3">
            <MetricTile
              label="Dış Yükseklik"
              value={
                artifact.outerHeightMm != null
                  ? `${artifact.outerHeightMm} mm`
                  : "-"
              }
            />
            <MetricTile
              label="Ağız Çapı"
              value={
                artifact.rimDiameterMm != null
                  ? `${artifact.rimDiameterMm} mm`
                  : "-"
              }
            />
          </View>

          <View className="flex-row gap-3">
            <MetricTile
              label="Maks. Gövde Çapı"
              value={
                artifact.maxBellyDiameterMm != null
                  ? `${artifact.maxBellyDiameterMm} mm`
                  : "-"
              }
            />
            <MetricTile
              label="Taban Çapı"
              value={
                artifact.baseDiameterMm != null
                  ? `${artifact.baseDiameterMm} mm`
                  : "-"
              }
            />
          </View>

          <View className="flex-row gap-3">
            <MetricTile
              label="İç Derinlik"
              value={
                artifact.innerHeightMm != null
                  ? `${artifact.innerHeightMm} mm`
                  : "-"
              }
            />
            <MetricTile label="Ölçek" value={artifact.scale || "1:2"} />
          </View>
        </View>
      </ScrollView>

      {/* Sabit Alt Aksiyon Çubuğu */}
      <View className="flex-row gap-3 px-4 pt-3 pb-4 border-t border-[#1D222B] bg-[#0E1116]">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => handleExportStub("SVG İndir")}
          className="flex-1 py-3.5 rounded-full border border-[#2B323D] bg-[#161B22] items-center justify-center"
        >
          <Text className="text-sm font-bold text-[#F3F4F6]">SVG İndir</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => handleExportStub("Paylaş / PDF")}
          className="flex-1 py-3.5 rounded-full bg-[#DF754B] items-center justify-center"
        >
          <Text className="text-sm font-bold text-[#0E1116]">Paylaş / PDF</Text>
        </TouchableOpacity>
      </View>

      {/* Tam Ekran Önizleme Modalı */}
      <Modal
        visible={isFullScreen}
        animationType="fade"
        transparent={false}
        onRequestClose={() => setIsFullScreen(false)}
      >
        <SafeAreaView className="flex-1 bg-[#0E1116]">
          <View className="flex-row items-center justify-between px-4 py-3 border-b border-[#1D222B]">
            <Text className="text-base font-bold text-[#F3F4F6] font-mono">
              {artifact.inventoryCode}
            </Text>
            <TouchableOpacity
              onPress={() => setIsFullScreen(false)}
              className="w-9 h-9 rounded-xl bg-[#161B22] border border-[#262C36] justify-center items-center"
            >
              <Ionicons name="close" size={20} color="#F3F4F6" />
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: "center",
              alignItems: "center",
              padding: 12,
            }}
          >
            <View className="bg-white rounded-xl overflow-hidden">
              {activeTab === "svg" ? (
                renderSvgCanvas(width - 24, (width - 24) * (297 / 210))
              ) : artifact.originalPhotoUrl ? (
                <Image
                  source={{ uri: artifact.originalPhotoUrl }}
                  style={{ width: width - 24, height: (width - 24) * 1.3 }}
                  resizeMode="contain"
                />
              ) : null}
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}
