import { Feather } from "@expo/vector-icons";
import { Pressable, StyleSheet, ViewStyle } from "react-native";

import { palette } from "../theme/palette";

type BackButtonProps = {
  onPress?: () => void;
  style?: ViewStyle;
};

export function BackButton({ onPress, style }: BackButtonProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.button, style, pressed && styles.pressed]}>
      <Feather name="arrow-left" size={17} color={palette.inkSoft} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 253, 249, 0.84)",
    borderWidth: 1,
    borderColor: "rgba(239, 215, 187, 0.9)",
  },
  pressed: {
    opacity: 0.84,
    transform: [{ scale: 0.97 }],
  },
});
