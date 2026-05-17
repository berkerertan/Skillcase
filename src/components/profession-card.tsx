import { Feather } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Profession } from "../data/mock";
import { palette } from "../theme/palette";

type ProfessionCardProps = {
  profession: Profession;
  caseCount?: number;
  onPress?: () => void;
};

export function ProfessionCard({ profession, caseCount, onPress }: ProfessionCardProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
      <View style={styles.header}>
        <View style={styles.iconWrap}>
          <Feather name="briefcase" size={18} color={palette.accentDeep} />
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{caseCount ?? profession.cases} vaka</Text>
        </View>
      </View>

      <Text style={styles.title}>{profession.title}</Text>
      <Text style={styles.subtitle}>{profession.subtitle}</Text>

      <View style={styles.footer}>
        <Text style={styles.focusLabel}>Odak</Text>
        <Text style={styles.focusValue}>{profession.focus}</Text>
      </View>
      <View style={styles.bottomMeta}>
        <Text style={styles.durum}>{profession.durum}</Text>
        <Feather name="arrow-up-right" size={16} color={palette.accentDeep} />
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
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.badge,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: palette.surface,
  },
  badgeText: {
    color: palette.accentDeep,
    fontSize: 12,
    fontWeight: "700",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: palette.ink,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: palette.muted,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bottomMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  focusLabel: {
    fontSize: 12,
    color: palette.muted,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  focusValue: {
    fontSize: 13,
    color: palette.inkSoft,
    fontWeight: "700",
  },
  durum: {
    fontSize: 12,
    color: palette.success,
    fontWeight: "700",
  },
});
