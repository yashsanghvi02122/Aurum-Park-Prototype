import React from "react";
import { StyleSheet, View } from "react-native";

export default function ObsidianBackground({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <View style={styles.root}>
      <View style={styles.slateBase} />

      <View style={[styles.slab, styles.slabOne]} />
      <View style={[styles.slab, styles.slabTwo]} />
      <View style={[styles.slab, styles.slabThree]} />

      <View style={[styles.vein, styles.veinOne]} />
      <View style={[styles.vein, styles.veinTwo]} />
      <View style={[styles.vein, styles.veinThree]} />
      <View style={[styles.vein, styles.veinFour]} />
      <View style={[styles.vein, styles.veinFive]} />

      <View style={styles.matteVeil} />

      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#050506",
    overflow: "hidden",
  },
  slateBase: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#070708",
  },
  slab: {
    position: "absolute",
    backgroundColor: "rgba(22, 25, 27, 0.38)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.025)",
  },
  slabOne: {
    width: 360,
    height: 240,
    top: 70,
    left: -70,
    borderRadius: 42,
    transform: [{ rotate: "-12deg" }],
  },
  slabTwo: {
    width: 420,
    height: 300,
    top: 310,
    right: -150,
    borderRadius: 56,
    transform: [{ rotate: "18deg" }],
  },
  slabThree: {
    width: 380,
    height: 260,
    bottom: -70,
    left: -110,
    borderRadius: 48,
    transform: [{ rotate: "9deg" }],
  },
  vein: {
    position: "absolute",
    height: 1,
    backgroundColor: "rgba(230, 220, 205, 0.055)",
  },
  veinOne: {
    width: 260,
    top: 155,
    left: -30,
    transform: [{ rotate: "-18deg" }],
  },
  veinTwo: {
    width: 210,
    top: 245,
    right: -40,
    transform: [{ rotate: "28deg" }],
  },
  veinThree: {
    width: 320,
    top: 500,
    left: -90,
    transform: [{ rotate: "13deg" }],
  },
  veinFour: {
    width: 260,
    bottom: 160,
    right: -45,
    transform: [{ rotate: "-22deg" }],
  },
  veinFive: {
    width: 180,
    bottom: 70,
    left: 50,
    transform: [{ rotate: "34deg" }],
  },
  matteVeil: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.42)",
  },
  content: {
    flex: 1,
  },
});