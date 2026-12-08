import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
    Animated,
    Easing,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

const headingFont = Platform.OS === "ios" ? "Didot" : undefined;

export default function HologramMumbaiMap() {
  const scan = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const drift = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(scan, {
        toValue: 1,
        duration: 2800,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(drift, {
          toValue: 1,
          duration: 4200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(drift, {
          toValue: 0,
          duration: 4200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [scan, pulse, drift]);

  const scanMove = scan.interpolate({
    inputRange: [0, 1],
    outputRange: [-240, 540],
  });

  const glowScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.9, 1.22],
  });

  const glowOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.55, 1],
  });

  const mapDrift = drift.interpolate({
    inputRange: [0, 1],
    outputRange: [-5, 5],
  });

  return (
    <ScrollView
      style={styles.shell}
      contentContainerStyle={styles.shellContent}
      maximumZoomScale={3}
      minimumZoomScale={1}
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      bouncesZoom
    >
      <Animated.View
        style={[
          styles.canvas,
          {
            transform: [{ translateY: mapDrift }],
          },
        ]}
      >
        <View style={styles.floor} />

        <View style={[styles.cityBlock, styles.blockOne]} />
        <View style={[styles.cityBlock, styles.blockTwo]} />
        <View style={[styles.cityBlock, styles.blockThree]} />
        <View style={[styles.cityBlock, styles.blockFour]} />
        <View style={[styles.cityBlock, styles.blockFive]} />
        <View style={[styles.cityBlock, styles.blockSix]} />
        <View style={[styles.cityBlock, styles.blockSeven]} />

        <View style={[styles.routeLine, styles.routeOne]} />
        <View style={[styles.routeLine, styles.routeTwo]} />
        <View style={[styles.routeLine, styles.routeThree]} />
        <View style={[styles.routeLine, styles.routeFour]} />

        <Animated.View
          style={[
            styles.scanLine,
            {
              transform: [{ translateY: scanMove }],
            },
          ]}
        />

        <View style={[styles.particle, styles.particleOne]} />
        <View style={[styles.particle, styles.particleTwo]} />
        <View style={[styles.particle, styles.particleThree]} />
        <View style={[styles.particle, styles.particleFour]} />

        <Pressable
          style={styles.pinCard}
          onPress={() => router.push("/branch" as any)}
        >
          <Animated.View
            style={[
              styles.pinGlow,
              {
                opacity: glowOpacity,
                transform: [{ scale: glowScale }],
              },
            ]}
          />

          <Text style={styles.pinTitle}>Pali Vintage</Text>
          <Text style={styles.pinSub}>20th Road, Bandra West</Text>
        </Pressable>

        <Text style={styles.mapLabel}>MUMBAI</Text>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  shell: {
    height: 530,
    borderRadius: 32,
    overflow: "hidden",
    backgroundColor: "#061018",
    borderWidth: 1,
    borderColor: "rgba(90, 220, 255, 0.22)",
  },
  shellContent: {
    alignItems: "center",
    justifyContent: "center",
  },
  canvas: {
    width: 350,
    height: 530,
    position: "relative",
    backgroundColor: "#061018",
  },
  floor: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 42,
    height: 210,
    borderWidth: 1,
    borderColor: "rgba(90, 220, 255, 0.22)",
    transform: [{ skewX: "-18deg" }],
    backgroundColor: "rgba(30, 150, 190, 0.05)",
  },
  cityBlock: {
    position: "absolute",
    backgroundColor: "rgba(78, 213, 255, 0.13)",
    borderWidth: 1,
    borderColor: "rgba(105, 230, 255, 0.34)",
    shadowColor: "#65E8FF",
    shadowOpacity: 0.65,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  blockOne: {
    width: 82,
    height: 210,
    top: 70,
    left: 42,
    transform: [{ rotate: "-13deg" }],
    borderRadius: 18,
  },
  blockTwo: {
    width: 98,
    height: 250,
    top: 88,
    left: 118,
    transform: [{ rotate: "8deg" }],
    borderRadius: 20,
  },
  blockThree: {
    width: 76,
    height: 180,
    top: 160,
    right: 50,
    transform: [{ rotate: "18deg" }],
    borderRadius: 18,
  },
  blockFour: {
    width: 64,
    height: 150,
    top: 275,
    left: 74,
    transform: [{ rotate: "20deg" }],
    borderRadius: 16,
  },
  blockFive: {
    width: 118,
    height: 120,
    top: 320,
    left: 142,
    transform: [{ rotate: "-8deg" }],
    borderRadius: 22,
  },
  blockSix: {
    width: 44,
    height: 120,
    top: 370,
    left: 44,
    transform: [{ rotate: "-16deg" }],
    borderRadius: 14,
  },
  blockSeven: {
    width: 46,
    height: 90,
    top: 410,
    left: 96,
    transform: [{ rotate: "18deg" }],
    borderRadius: 12,
  },
  routeLine: {
    position: "absolute",
    height: 1,
    backgroundColor: "rgba(118, 235, 255, 0.42)",
    shadowColor: "#65E8FF",
    shadowOpacity: 0.9,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  routeOne: {
    width: 260,
    top: 190,
    left: 45,
    transform: [{ rotate: "21deg" }],
  },
  routeTwo: {
    width: 230,
    top: 260,
    left: 70,
    transform: [{ rotate: "-18deg" }],
  },
  routeThree: {
    width: 210,
    top: 350,
    left: 60,
    transform: [{ rotate: "9deg" }],
  },
  routeFour: {
    width: 190,
    top: 420,
    left: 82,
    transform: [{ rotate: "-26deg" }],
  },
  scanLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 82,
    backgroundColor: "rgba(96, 229, 255, 0.11)",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "rgba(116, 240, 255, 0.28)",
  },
  particle: {
    position: "absolute",
    width: 7,
    height: 7,
    borderRadius: 999,
    backgroundColor: "#74F0FF",
    shadowColor: "#74F0FF",
    shadowOpacity: 1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
  particleOne: { top: 120, left: 86 },
  particleTwo: { top: 236, right: 76 },
  particleThree: { top: 336, left: 150 },
  particleFour: { top: 430, right: 118 },
  pinCard: {
    position: "absolute",
    top: 138,
    left: 76,
    width: 170,
    padding: 14,
    borderRadius: 20,
    backgroundColor: "rgba(3, 13, 19, 0.82)",
    borderWidth: 1,
    borderColor: "rgba(120, 238, 255, 0.56)",
  },
  pinGlow: {
    position: "absolute",
    top: -11,
    left: -11,
    width: 25,
    height: 25,
    borderRadius: 999,
    backgroundColor: "#74F0FF",
    shadowColor: "#74F0FF",
    shadowOpacity: 1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
  },
  pinTitle: {
    color: "#DFFAFF",
    fontSize: 19,
    fontFamily: headingFont,
    fontWeight: "600",
  },
  pinSub: {
    color: "#8CCFDB",
    marginTop: 6,
    lineHeight: 18,
  },
  mapLabel: {
    position: "absolute",
    bottom: 18,
    alignSelf: "center",
    color: "rgba(211, 250, 255, 0.72)",
    letterSpacing: 7,
    fontSize: 15,
    fontFamily: headingFont,
    fontWeight: "600",
  },
});