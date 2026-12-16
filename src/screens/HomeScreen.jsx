import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { SvgXml } from "react-native-svg";
import { getArtifacts } from "../Api/artifactApi";
import ErrorModal from "../Components/ErrorModal";

export default function HomeScreen({ navigation }) {
  const [artifacts, setArtifacts] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadArtifacts = useCallback(async (isPullRefresh = false) => {
    try {
      setError(null);
      if (isPullRefresh) setRefreshing(true);
      else setLoading(true);

      const data = await getArtifacts();
      setArtifacts(data);
    } catch (err) {
      setError(err.message || "Sunucuya bağlanılamadı.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadArtifacts(false);
    }, [loadArtifacts]),
  );

  const filteredData = artifacts.filter((item) =>
    item.inventoryCode.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const renderArtifactCard = ({ item }) => (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={() =>
        navigation.navigate("ArtifactDetail", { id: item.id, artifact: item })
      }
      className="flex-row items-center bg-surface-container rounded-lg border border-outline p-3.5 mb-3"
    >
      {/* Sol: Gerçek SVG varsa çizim önizlemesi, yoksa temsili kutu */}
      <View className="w-[74px] h-[74px] rounded-md bg-canvas-white justify-center items-center mr-3.5 overflow-hidden p-1">
        {item.svgContent ? (
          <SvgXml xml={item.svgContent} width={66} height={66} />
        ) : (
          <>
            <Ionicons name="shapes" size={32} color="#000000" />
            <Text className="text-[10px] font-bold text-ink-black mt-0.5 font-mono">
              SVG
            </Text>
          </>
        )}
      </View>

      {/* Sağ: Envanter kodu, tarih ve ölçü rozetleri */}
      <View className="flex-1 justify-center">
        <View className="flex-row justify-between items-center mb-2.5">
          <Text
            numberOfLines={1}
            className="text-base font-bold text-white flex-1 mr-2"
          >
            {item.inventoryCode}
          </Text>
          <Text className="text-xs text-[#8B949E] font-mono">
            {item.createdAtFormatted}
          </Text>
        </View>

        <View className="flex-row flex-wrap gap-2">
          <View className="bg-surface-high rounded-sm px-2.5 py-1 border border-outline-variant">
            <Text className="text-[11px] font-medium text-[#F3F4F6] font-mono">
              Y: {item.outerHeightMm != null ? `${item.outerHeightMm} mm` : "-"}
            </Text>
          </View>
          <View className="bg-surface-high rounded-sm px-2.5 py-1 border border-outline-variant">
            <Text className="text-[11px] font-medium text-[#F3F4F6] font-mono">
              Ağız Ø:{" "}
              {item.rimDiameterMm != null ? `${item.rimDiameterMm} mm` : "-"}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#111317" }}>
      <SafeAreaView
        style={{ flex: 1, backgroundColor: "#111317" }}
        edges={["top", "left", "right", "bottom"]}
      >
        <StatusBar barStyle="light-content" backgroundColor="#111317" />

        {/* Üst Bar */}
        <View className="flex-row justify-between items-center px-4 pt-2 pb-3">
          <View>
            <Text className="text-[24px] font-bold text-white tracking-tight">
              Delineo
            </Text>
            <Text className="text-xs text-[#8B949E] mt-0.5">
              Seramik Profil Arşivi
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => loadArtifacts(true)}
            className="w-11 h-11 rounded-md bg-surface-high border border-outline-variant justify-center items-center"
          >
            <Ionicons name="refresh" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View className="h-[1px] bg-outline" />

        {/* Ana İçerik */}
        <View className="flex-1 px-4 pt-4">
          {/* Arama Kutusu */}
          <View className="flex-row items-center bg-surface-container rounded-md border border-outline px-3.5 h-12 mb-4">
            <Ionicons
              name="search"
              size={20}
              color="#C9D1D9"
              style={{ marginRight: 10 }}
            />
            <TextInput
              className="flex-1 text-white text-sm"
              placeholder="Envanter kodu ara..."
              placeholderTextColor="#8B949E"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {loading ? (
            <View className="flex-1 justify-center items-center">
              <ActivityIndicator size="large" color="#D96B43" />
              <Text className="text-xs text-[#8B949E] mt-3">
                Arşiv yükleniyor...
              </Text>
            </View>
          ) : error ? (
            <View className="flex-1 justify-center items-center px-6">
              <Ionicons
                name="cloud-offline-outline"
                size={44}
                color="#FF5449"
              />
              <Text className="text-sm font-semibold text-white mt-3 text-center">
                Backend bağlantısı kurulamadı
              </Text>
              <Text className="text-xs text-[#8B949E] mt-1 text-center font-mono">
                {error}
              </Text>
              <TouchableOpacity
                onPress={() => loadArtifacts(false)}
                className="mt-4 bg-surface-high border border-outline-variant px-5 py-2.5 rounded-full"
              >
                <Text className="text-xs font-semibold text-white">
                  Tekrar Dene
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              data={filteredData}
              keyExtractor={(item) => String(item.id)}
              renderItem={renderArtifactCard}
              contentContainerStyle={{ paddingBottom: 110, flexGrow: 1 }}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={() => loadArtifacts(true)}
                  tintColor="#D96B43"
                  colors={["#D96B43"]}
                />
              }
              ListEmptyComponent={
                <View className="flex-1 justify-center items-center py-16">
                  <Ionicons name="archive-outline" size={42} color="#6E7681" />
                  <Text className="text-sm text-[#8B949E] mt-3">
                    Henüz kayıtlı eser yok.
                  </Text>
                </View>
              }
            />
          )}
        </View>

        {/* Sağ Alt FAB */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigation.navigate("CreateArtifact")}
          className="absolute right-5 bottom-8 flex-row items-center bg-primary px-6 py-4 rounded-full gap-2.5"
        >
          <Ionicons name="camera" size={24} color="#000000" />
          <Text className="text-[16px] font-bold text-ink-black">
            Yeni Çizim
          </Text>
        </TouchableOpacity>
        <ErrorModal
          visible={Boolean(error)}
          title="Bağlantı Hatası"
          message={error}
          onClose={() => setError(null)}
          onRetry={() => loadArtifacts(false)}
        />
      </SafeAreaView>
    </View>
  );
}
