import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Pressable,
  ScrollView,
  Alert,
  StatusBar,
  Modal,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { getArtifactById, deleteArtifact } from "../Api/artifactApi";
import {
  exportArtifactSvg,
  printArtifactA4,
  shareArtifactPdf,
} from "../utils/artifactExport";
import ZoomableCanvas from "../Components/ZoomableCanvas";
import ArtifactSvgCanvas from "../Components/ArtifactSvgCanvas";
import ArtifactMeasuresGrid from "../Components/ArtifactMeasuresGrid";

export default function ArtifactDetailScreen({ navigation, route }) {
  const [artifact, setArtifact] = useState(route?.params?.artifact || null);
  const [loading, setLoading] = useState(!route?.params?.artifact);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(null); // "svg" | "pdf" | "print" | null
  const [isFullScreen, setIsFullScreen] = useState(false);

  const { width } = useWindowDimensions();
  const canvasWidth = width - 32; // px-4 (16 + 16)
  const a4Height = Math.round(canvasWidth * (297 / 210));
  const fullA4Height = Math.round(width * (297 / 210));

  useEffect(() => {
    const id = route?.params?.id ?? route?.params?.artifact?.id;
    if (!id) {
      setLoading(false);
      return;
    }

    const hasDetails =
      Boolean(artifact?.svgContent) &&
      Boolean(artifact?.calculatedArtifactMeasures);
    if (hasDetails) {
      setLoading(false);
      return;
    }

    setLoading(true);
    getArtifactById(id)
      .then(setArtifact)
      .catch((err) => Alert.alert("Hata", err.message))
      .finally(() => setLoading(false));
  }, [route?.params?.id]);

  if (loading || !artifact) {
    return (
      <SafeAreaView className="flex-1 bg-[#0E1116] justify-center items-center">
        <ActivityIndicator size="large" color="#DF754B" />
        <Text className="text-xs text-[#8B949E] mt-3">Eser yükleniyor...</Text>
      </SafeAreaView>
    );
  }

  const scaleLabel =
    artifact.calculatedArtifactMeasures?.scale ?? artifact.scale ?? "1:2";

  const runExport = async (type, action) => {
    if (exporting) return;
    try {
      setExporting(type);
      await action(artifact);
    } catch (err) {
      Alert.alert("İşlem Başarısız", err?.message || "Bir hata oluştu.");
    } finally {
      setExporting(null);
    }
  };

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
            disabled={Boolean(exporting)}
            onPress={() => runExport("pdf", shareArtifactPdf)}
            className="w-10 h-10 rounded-xl bg-[#161B22] border border-[#262C36] justify-center items-center"
          >
            {exporting === "pdf" ? (
              <ActivityIndicator size="small" color="#F3F4F6" />
            ) : (
              <Ionicons name="share-outline" size={19} color="#F3F4F6" />
            )}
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
        {/* Teknik Çizim (SVG) Tuvali */}
        <View className="rounded-2xl overflow-hidden border border-[#262C36] mb-6 bg-[#161B22]">
          <Pressable onPress={() => setIsFullScreen(true)} className="bg-white">
            <ArtifactSvgCanvas
              svgContent={artifact.svgContent}
              inventoryCode={artifact.inventoryCode}
              scaleLabel={scaleLabel}
              width={canvasWidth}
              height={a4Height}
            />
          </Pressable>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setIsFullScreen(true)}
            className="flex-row items-center justify-between px-4 py-2.5 bg-[#161B22] border-t border-[#262C36]"
          >
            <Text className="text-xs text-[#8B949E]">
              Detaylı incelemek için dokun
            </Text>
            <View className="flex-row items-center gap-1.5">
              <Ionicons name="scan-outline" size={14} color="#DF754B" />
              <Text className="text-xs font-semibold text-[#F3F4F6]">
                Tam Ekran / Yakınlaştır
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Hesaplanan Ölçüler */}
        <ArtifactMeasuresGrid artifact={artifact} scaleLabel={scaleLabel} />
      </ScrollView>

      {/* Sabit Alt Aksiyon Çubuğu */}
      <View className="flex-row gap-3 px-4 pt-3 pb-4 border-t border-[#1D222B] bg-[#0E1116]">
        <TouchableOpacity
          activeOpacity={0.8}
          disabled={Boolean(exporting)}
          onPress={() => runExport("svg", exportArtifactSvg)}
          className="flex-1 py-3.5 rounded-full border border-[#2B323D] bg-[#161B22] flex-row items-center justify-center gap-2"
        >
          {exporting === "svg" ? (
            <ActivityIndicator size="small" color="#F3F4F6" />
          ) : (
            <>
              <Ionicons name="download-outline" size={17} color="#F3F4F6" />
              <Text className="text-sm font-bold text-[#F3F4F6]">
                SVG İndir
              </Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          disabled={Boolean(exporting)}
          onPress={() => runExport("print", printArtifactA4)}
          className="flex-1 py-3.5 rounded-full bg-[#DF754B] flex-row items-center justify-center gap-2"
        >
          {exporting === "print" ? (
            <ActivityIndicator size="small" color="#0E1116" />
          ) : (
            <>
              <Ionicons name="print-outline" size={17} color="#0E1116" />
              <Text className="text-sm font-bold text-[#0E1116]">
                Yazdır / PDF
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Tam Ekran CAD Görüntüleyici */}
      <Modal
        visible={isFullScreen}
        animationType="fade"
        transparent={false}
        onRequestClose={() => setIsFullScreen(false)}
      >
        <SafeAreaView className="flex-1 bg-[#0B0E13]">
          <View className="flex-row items-center justify-between px-4 py-2.5 bg-[#11161D] border-b border-[#1D222B]">
            <View>
              <Text className="text-sm font-bold text-[#F3F4F6] font-mono">
                {artifact.inventoryCode}
              </Text>
              <Text className="text-[11px] text-[#8B949E]">
                Teknik Çizim • Ölçek {scaleLabel}
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => setIsFullScreen(false)}
              className="w-9 h-9 rounded-xl bg-[#161B22] border border-[#262C36] justify-center items-center"
            >
              <Ionicons name="close" size={20} color="#F3F4F6" />
            </TouchableOpacity>
          </View>

          <ZoomableCanvas
            baseWidth={width}
            baseHeight={fullA4Height}
            renderContent={(w, h) => (
              <ArtifactSvgCanvas
                svgContent={artifact.svgContent}
                inventoryCode={artifact.inventoryCode}
                scaleLabel={scaleLabel}
                width={w}
                height={h}
              />
            )}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}
