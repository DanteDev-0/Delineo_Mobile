import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import {
  Camera,
  useCameraDevice,
  useCameraFormat,
  useCameraPermission,
} from "react-native-vision-camera";

import useSpiritLevel from "../Hooks/useSpiritLevel";
import SpiritLevelBar from "./SpiritLevelBar";
import CameraGuideOverlay from "./CameraGuideOverlay";
import { validateFrame } from "../Api/artifactApi";

const VALIDATE_INTERVAL_MS = 750;

const toFileUri = (path) =>
  path?.startsWith("file://") ? path : `file://${path}`;

export default function GuidedCameraModal({ visible, onClose, onCapture }) {
  const { width } = useWindowDimensions();
  const cameraRef = useRef(null);
  const inFlightRef = useRef(false);
  const [isCameraReady, setIsCameraReady] = useState(false);

  const device = useCameraDevice("back");
  const format = useCameraFormat(device, [
    { photoAspectRatio: 4 / 3 },
    { photoResolution: { width: 2560, height: 1920 } },
  ]);
  const { hasPermission, requestPermission } = useCameraPermission();

  const level = useSpiritLevel(visible);

  const [validation, setValidation] = useState({
    isValid: false,
    message: "Kağıdı sağ çerçeveye oturt",
    detectedMarkerCount: 0,
  });
  const [capturing, setCapturing] = useState(false);

  // Modal açılınca kamera izni iste
  useEffect(() => {
    if (!visible) {
      setIsCameraReady(false);
      return;
    }
    if (!hasPermission) {
      requestPermission();
    }
  }, [visible, hasPermission, requestPermission]);

  // Telefon dik değilse validasyonu anında kilitle
  useEffect(() => {
    if (!level.isLevel) {
      setValidation((prev) =>
        prev.isValid
          ? { isValid: false, message: level.hint, detectedMarkerCount: 0 }
          : prev,
      );
    }
  }, [level.isLevel, level.hint]);

  // Sadece telefon dik tutulduğunda periyodik frame doğrulaması yap
  useEffect(() => {
    if (
      !visible ||
      !hasPermission ||
      !device ||
      !isCameraReady ||
      !level.isLevel ||
      capturing
    ) {
      return undefined;
    }

    let cancelled = false;

    const tick = async () => {
      if (inFlightRef.current || !cameraRef.current || cancelled) return;

      inFlightRef.current = true;
      try {
        const snap = await cameraRef.current.takeSnapshot({ quality: 45 });
        if (cancelled) return;

        const res = await validateFrame(toFileUri(snap.path));
        if (!cancelled && res) {
          setValidation({
            isValid: Boolean(res.isValid),
            message: res.message || "Hizala",
            detectedMarkerCount: res.detectedMarkerCount ?? 0,
          });
        }
      } catch (err) {
        console.log("VALIDATE HATA:", err?.code, err?.message || err);
        if (!cancelled) {
          setValidation((prev) => ({
            ...prev,
            isValid: false,
            message: "Doğrulama bekleniyor...",
          }));
        }
      }
    };

    tick();
    const timer = setInterval(tick, VALIDATE_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [visible, hasPermission, device, isCameraReady, level.isLevel, capturing]);

  const canCapture = level.isLevel && validation.isValid && !capturing;
  const statusMessage = !level.isLevel ? level.hint : validation.message;

  const handleCapture = async () => {
    if (!canCapture || !cameraRef.current) return;

    try {
      setCapturing(true);
      const photo = await cameraRef.current.takePhoto({
        enableShutterSound: false,
      });

      onCapture({
        photoUri: toFileUri(photo.path),
        fieldOfView: format?.fieldOfView ?? null,
      });
    } catch (err) {
      Alert.alert("Çekim Hatası", err?.message || "Fotoğraf çekilemedi.");
    } finally {
      setCapturing(false);
    }
  };

  // 4:3 yatay önizleme yüksekliği — FrameValidator ile birebir oran eşleşmesi
  const viewportHeight = Math.round(width * (4 / 3));

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <SafeAreaView className="flex-1 bg-[#0B0E13] justify-between">
        {/* Üst Bar: Kapat + Su Terazisi */}
        <View className="flex-row items-center justify-between px-4 pt-2 pb-3">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onClose}
            className="w-10 h-10 rounded-xl bg-[#161B22] border border-[#262C36] justify-center items-center"
          >
            <Ionicons name="close" size={20} color="#F3F4F6" />
          </TouchableOpacity>

          <SpiritLevelBar
            rollDeg={level.rollDeg}
            pitchDeg={level.pitchDeg}
            isRollOk={level.isRollOk}
            isPitchOk={level.isPitchOk}
            isLevel={level.isLevel}
          />

          {/* Hizalama dengeleyicisi */}
          <View className="w-10" />
        </View>

        {/* Orta Alan: Kamera + İki Kutu Kılavuzu */}
        <View className="flex-1 justify-center">
          {!hasPermission ? (
            <View className="items-center px-6">
              <Ionicons name="camera-outline" size={44} color="#8B949E" />
              <Text className="text-sm text-[#F3F4F6] font-semibold mt-3">
                Kamera izni gerekiyor
              </Text>
              <TouchableOpacity
                onPress={requestPermission}
                className="mt-4 px-5 py-2.5 rounded-full bg-[#DF754B]"
              >
                <Text className="text-xs font-bold text-[#0E1116]">
                  İzin Ver
                </Text>
              </TouchableOpacity>
            </View>
          ) : !device ? (
            <View className="items-center">
              <ActivityIndicator size="large" color="#DF754B" />
              <Text className="text-xs text-[#8B949E] mt-2">
                Kamera başlatılıyor...
              </Text>
            </View>
          ) : (
            <View
              style={{ width, height: viewportHeight }}
              className="relative overflow-hidden bg-black border-y border-[#1D222B]"
            >
              <Camera
                ref={cameraRef}
                style={{ flex: 1 }}
                device={device}
                isActive={visible}
                photo={true}
                androidPreviewViewType="texture-view"
                onInitialized={() => setIsCameraReady(true)}
              />

              <CameraGuideOverlay
                isReady={canCapture}
                isArucoValid={level.isLevel && validation.isValid}
                statusMessage={statusMessage}
                detectedMarkers={validation.detectedMarkerCount}
              />
            </View>
          )}
        </View>

        {/* Alt Bar: Kilitli / Hazır Deklanşör */}
        <View className="items-center pb-6 pt-4">
          <Text className="text-[11px] text-[#8B949E] mb-4">
            {canCapture
              ? "Hizalama tamamlandı, çekebilirsin"
              : "Her iki kutu yeşil olmadan çekim kilitlidir"}
          </Text>

          <TouchableOpacity
            activeOpacity={0.85}
            disabled={!canCapture}
            onPress={handleCapture}
            style={{
              borderColor: canCapture ? "#22C55E" : "#374151",
            }}
            className="w-20 h-20 rounded-full border-[3px] justify-center items-center"
          >
            <View
              style={{
                backgroundColor: canCapture ? "#DF754B" : "#1F242D",
              }}
              className="w-16 h-16 rounded-full justify-center items-center"
            >
              {capturing ? (
                <ActivityIndicator size="small" color="#0E1116" />
              ) : !canCapture ? (
                <Ionicons name="lock-closed" size={22} color="#6B7280" />
              ) : null}
            </View>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}
