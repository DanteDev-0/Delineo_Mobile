import React, { useState, useRef, useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  PanResponder,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const RENDER_SCALE = 2; // Android'de SVG zoom yaparken yazıların keskin kalması için 2x çizim
const MIN_ZOOM = 1;
const MAX_ZOOM = 5;

export default function ZoomableCanvas({
  baseWidth,
  baseHeight,
  renderContent,
}) {
  const [viewport, setViewport] = useState({
    width: baseWidth,
    height: baseHeight,
  });
  const [zoomPercent, setZoomPercent] = useState(100);

  const zoomAnim = useRef(new Animated.Value(1)).current;
  const txAnim = useRef(new Animated.Value(0)).current;
  const tyAnim = useRef(new Animated.Value(0)).current;
  const effectiveScale = useRef(
    Animated.multiply(zoomAnim, 1 / RENDER_SCALE),
  ).current;

  const stateRef = useRef({
    zoom: 1,
    tx: 0,
    ty: 0,
    mode: "none", // "none" | "pan" | "pinch"
    startZoom: 1,
    startTx: 0,
    startTy: 0,
    startDist: 1,
    startMidX: 0,
    startMidY: 0,
    lastTap: 0,
  });

  const vpRef = useRef(viewport);
  vpRef.current = viewport;

  const clampOffset = (x, y, zoom) => {
    const vp = vpRef.current;
    const overflowX = baseWidth * zoom - vp.width;
    const overflowY = baseHeight * zoom - vp.height;
    const maxTx = overflowX > 0 ? overflowX / 2 + 24 : 0;
    const maxTy = overflowY > 0 ? overflowY / 2 + 24 : 0;

    return {
      x: Math.max(-maxTx, Math.min(maxTx, x)),
      y: Math.max(-maxTy, Math.min(maxTy, y)),
    };
  };

  const animateTo = (targetZoom, targetX = null, targetY = null) => {
    const clampedZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, targetZoom));
    const nextX =
      targetX !== null
        ? targetX
        : clampedZoom <= 1.01
          ? 0
          : stateRef.current.tx;
    const nextY =
      targetY !== null
        ? targetY
        : clampedZoom <= 1.01
          ? 0
          : stateRef.current.ty;
    const clamped = clampOffset(nextX, nextY, clampedZoom);

    stateRef.current.zoom = clampedZoom;
    stateRef.current.tx = clamped.x;
    stateRef.current.ty = clamped.y;
    setZoomPercent(Math.round(clampedZoom * 100));

    Animated.parallel([
      Animated.timing(zoomAnim, {
        toValue: clampedZoom,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(txAnim, {
        toValue: clamped.x,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(tyAnim, {
        toValue: clamped.y,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const getTouchDistance = (t0, t1) =>
    Math.hypot(t1.pageX - t0.pageX, t1.pageY - t0.pageY);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gs) =>
          Math.abs(gs.dx) > 2 ||
          Math.abs(gs.dy) > 2 ||
          gs.numberActiveTouches >= 2,

        onPanResponderGrant: (evt) => {
          const touches = evt.nativeEvent.touches;
          const s = stateRef.current;

          if (touches.length >= 2) {
            s.mode = "pinch";
            s.startDist = Math.max(getTouchDistance(touches[0], touches[1]), 1);
            s.startZoom = s.zoom;
            s.startTx = s.tx;
            s.startTy = s.ty;
            s.startMidX = (touches[0].pageX + touches[1].pageX) / 2;
            s.startMidY = (touches[0].pageY + touches[1].pageY) / 2;
            return;
          }

          const now = Date.now();
          if (now - s.lastTap < 260) {
            s.lastTap = 0;
            s.mode = "none";
            animateTo(s.zoom > 1.25 ? 1 : 2.5, 0, 0);
            return;
          }

          s.lastTap = now;
          s.mode = "pan";
          s.startTx = s.tx;
          s.startTy = s.ty;
        },

        onPanResponderMove: (evt, gs) => {
          const touches = evt.nativeEvent.touches;
          const s = stateRef.current;

          if (touches.length >= 2) {
            const dist = Math.max(getTouchDistance(touches[0], touches[1]), 1);
            const midX = (touches[0].pageX + touches[1].pageX) / 2;
            const midY = (touches[0].pageY + touches[1].pageY) / 2;

            if (s.mode !== "pinch") {
              s.mode = "pinch";
              s.startDist = dist;
              s.startZoom = s.zoom;
              s.startTx = s.tx;
              s.startTy = s.ty;
              s.startMidX = midX;
              s.startMidY = midY;
              return;
            }

            const nextZoom = Math.max(
              MIN_ZOOM,
              Math.min(MAX_ZOOM, s.startZoom * (dist / s.startDist)),
            );
            const clamped = clampOffset(
              s.startTx + (midX - s.startMidX),
              s.startTy + (midY - s.startMidY),
              nextZoom,
            );

            s.zoom = nextZoom;
            s.tx = clamped.x;
            s.ty = clamped.y;

            zoomAnim.setValue(nextZoom);
            txAnim.setValue(clamped.x);
            tyAnim.setValue(clamped.y);
            return;
          }

          if (s.mode === "pan" && touches.length === 1) {
            const clamped = clampOffset(
              s.startTx + gs.dx,
              s.startTy + gs.dy,
              s.zoom,
            );
            s.tx = clamped.x;
            s.ty = clamped.y;
            txAnim.setValue(clamped.x);
            tyAnim.setValue(clamped.y);
          }
        },

        onPanResponderRelease: () => {
          const s = stateRef.current;
          s.mode = "none";
          setZoomPercent(Math.round(s.zoom * 100));
        },

        onPanResponderTerminate: () => {
          stateRef.current.mode = "none";
        },
      }),
    [baseWidth, baseHeight],
  );

  return (
    <View className="flex-1 bg-[#0B0E13]">
      <View
        className="flex-1 overflow-hidden justify-center items-center"
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          setViewport({ width, height });
        }}
        {...panResponder.panHandlers}
      >
        <Animated.View
          style={{
            width: baseWidth * RENDER_SCALE,
            height: baseHeight * RENDER_SCALE,
            backgroundColor: "#FFFFFF",
            transform: [
              { translateX: txAnim },
              { translateY: tyAnim },
              { scale: effectiveScale },
            ],
          }}
        >
          {renderContent(baseWidth * RENDER_SCALE, baseHeight * RENDER_SCALE)}
        </Animated.View>
      </View>

      <View className="flex-row items-center justify-between px-4 py-3 bg-[#11161D] border-t border-[#1D222B]">
        <Text className="text-[11px] text-[#8B949E]">
          Çift dokun veya iki parmakla büyüt
        </Text>

        <View className="flex-row items-center gap-2">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => animateTo(stateRef.current.zoom - 0.75)}
            className="w-9 h-9 rounded-lg bg-[#161B22] border border-[#262C36] justify-center items-center"
          >
            <Ionicons name="remove" size={18} color="#F3F4F6" />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => animateTo(1, 0, 0)}
            className="px-3 h-9 rounded-lg bg-[#161B22] border border-[#262C36] justify-center items-center"
          >
            <Text className="text-xs font-mono font-bold text-[#F3F4F6]">
              %{zoomPercent}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => animateTo(stateRef.current.zoom + 0.75)}
            className="w-9 h-9 rounded-lg bg-[#161B22] border border-[#262C36] justify-center items-center"
          >
            <Ionicons name="add" size={18} color="#F3F4F6" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
