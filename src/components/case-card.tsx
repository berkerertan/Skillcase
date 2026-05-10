import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { FeaturedCase } from "../data/mock";
import { palette } from "../theme/palette";

type CaseCardProps = {
  item: FeaturedCase;
  onPress?: () => void;
};

export function CaseCard({ item, onPress }: CaseCardProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
      <View style={styles.topRow}>
        <Text style={styles.profession}>{item.profession}</Text>
        <View style={styles.metaRow}>
          <MaterialCommunityIcons name="clock-time-four-outline" size={15} color={palette.muted} />
          <Text style={styles.metaText}>{item.duration}</Text>
        </View>
      </View>

      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.summary}>{item.summary}</Text>

      <View style={styles.tagRow}>
        <Text style={styles.format}>{item.format}</Text>
        <Text style={styles.stepMeta}>{item.sessionSteps.length} adım</Text>
      </View>

      <View style={styles.goalBox}>
        <MaterialCommunityIcons name="bullseye-arrow" size={16} color={palette.accentDeep} />
        <Text style={styles.goalText}>{item.hedef}</Text>
      </View>

      <View style={styles.bottomRow}>
        <View style={styles.levelBadge}>
          <Text style={styles.levelText}>{item.difficulty}</Text>
        </View>
        <MaterialCommunityIcons name="arrow-top-right" size={18} color={palette.accentDeep} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    padding: 18,
    gap: 12,
  },
  cardPressed: {
    opacity: 0.92,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  profession: {
    color: palette.accentDeep,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: "600",
  },
  title: {
    color: palette.ink,
    fontSize: 18,
    fontWeight: "700",
  },
  summary: {
    color: palette.muted,
    fontSize: 14,
    lineHeight: 21,
  },
  tagRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  format: {
    color: palette.accentDeep,
    fontSize: 12,
    fontWeight: "700",
  },
  stepMeta: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  goalBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    borderRadius: 16,
    backgroundColor: palette.surface,
    padding: 14,
  },
  goalText: {
    flex: 1,
    color: palette.inkSoft,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "600",
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  levelBadge: {
    backgroundColor: palette.badge,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  levelText: {
    fontSize: 12,
    fontWeight: "700",
    color: palette.accentDeep,
  },
});
