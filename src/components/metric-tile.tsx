import { StyleSheet, Text, View } from "react-native";

import { palette } from "../theme/palette";

type MetricTileProps = {
  label: string;
  value: string;
  helper: string;
};

export function MetricTile({ label, value, helper }: MetricTileProps) {
  return (
    <View style={styles.tile}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.helper}>{helper}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minHeight: 116,
    borderRadius: 20,
    padding: 16,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    justifyContent: "space-between",
  },
  label: {
    fontSize: 12,
    color: palette.muted,
    fontWeight: "600",
  },
  value: {
    fontSize: 28,
    color: palette.ink,
    fontWeight: "800",
  },
  helper: {
    fontSize: 13,
    color: palette.accentDeep,
    fontWeight: "700",
  },
});
