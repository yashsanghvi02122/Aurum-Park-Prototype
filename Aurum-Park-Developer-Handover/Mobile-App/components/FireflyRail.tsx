import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
    Animated,
    Easing,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

const headingFont = Platform.OS === "ios" ? "Didot" : undefined;

const dots = [
  { size: 18, color: "#BFA07A" },
  { size: 13, color: "#CBB59A" },
  { size: 9, color: "#E1D2BF" },
  { size: 6, color: "#F1E7DA" },
];

export default function FireflyRail() {
  const float = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: 1,
          duration: 2600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(float, {
          toValue: 0,
          duration: 2600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(glow, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [float, glow]);

  const translateY = float.interpolate({
    inputRange: [0, 1],
    outputRange: [-8, 8],
  });

  const opacity = glow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.55, 1],
  });

  const scale = glow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1.08],
  });

  return (
    <Pressable style={styles.wrapper} onPress={() => router.push("/lounge" as any)}>
      <Animated.View
        style={[
          styles.lightColumn,
          {
            opacity,
            transform: [{ translateY }, { scale }],
          },
        ]}
      >
        {dots.map((dot, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              {
                width: dot.size,
                height: dot.size,
                backgroundColor: dot.color,
                shadowColor: dot.color,
              },
            ]}
          />
        ))}
      </Animated.View>

      <Animated.View style={[styles.textBlock, { opacity }]}>
        <Text style={styles.title}>Lounge</Text>
        <Text style={styles.subtitle}>alerts</Text>
        <Text style={styles.subtitle}>logs</Text>
        <Text style={styles.subtitle}>contact</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 4,
    top: "38%",
    zIndex: 50,
    alignItems: "flex-start",
  },
  lightColumn: {
    alignItems: "center",
    paddingLeft: 4,
  },
  dot: {
    borderRadius: 999,
    marginVertical: 7,
    shadowOpacity: 1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
  },
  textBlock: {
    marginTop: 10,
    marginLeft: 2,
  },
  title: {
    color: "#E7DED2",
    fontFamily: headingFont,
    fontSize: 16,
    fontWeight: "600",
  },
  subtitle: {
    color: "#9A8C80",
    fontSize: 10,
    letterSpacing: 0.7,
    marginTop: 2,
  },
});