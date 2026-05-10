import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PrimaryButton } from "../src/components/primary-button";
import { useAppSession } from "../src/store/app-session";
import { palette } from "../src/theme/palette";

export default function LoginScreen() {
  const router = useRouter();
  const { login, continueAsDeveloper, continueAsAdmin, appSettings } = useAppSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async () => {
    setError("");
    const result = await login({ email, password });
    if (!result.ok) {
      setError(result.message ?? "Giriş yapılamadı.");
      return;
    }

    router.replace(result.route ?? "/panel");
  };

  const bypass = async () => {
    setError("");
    const route = await continueAsDeveloper();
    router.replace(route);
  };

  const adminBypass = async () => {
    setError("");
    const route = await continueAsAdmin();
    router.replace(route);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>Skillcase</Text>
          <Text style={styles.title}>Hesabına giriş yap</Text>
          <Text style={styles.subtitle}>
            Simülasyon geçmişini, puan kırılımlarını ve ilerleme akışını kaldığın yerden aç.
          </Text>
        </View>

        <View style={styles.statusBand}>
          <View style={styles.statusChip}>
            <Text style={styles.statusLabel}>Kayıt durumu</Text>
            <Text style={styles.statusValue}>{appSettings.registrationOpen ? "Açık" : "Kapalı"}</Text>
          </View>
          <View style={styles.statusChip}>
            <Text style={styles.statusLabel}>Bakım modu</Text>
            <Text style={styles.statusValue}>{appSettings.maintenanceMode ? "Aktif" : "Pasif"}</Text>
          </View>
        </View>

        <View style={styles.form}>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="E-posta"
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor="#9ca3af"
            style={styles.input}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Şifre"
            secureTextEntry
            placeholderTextColor="#9ca3af"
            style={styles.input}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <PrimaryButton label="Giriş yap" onPress={submit} />
          <PrimaryButton label="Geliştirme modu ile devam et" secondary onPress={bypass} />
          <PrimaryButton label="Test admin paneli" secondary onPress={adminBypass} />
          <PrimaryButton label="Hesap oluştur" secondary onPress={() => router.push("/kayit")} />
        </View>

        <View style={styles.adminInfo}>
          <Text style={styles.adminInfoTitle}>Hızlı test erişimi</Text>
          <Text style={styles.adminInfoText}>
            Aynı ekrandan admin panelini açabilirsin. Test için eklenen bu giriş, kullanıcı akışından ayrı bir kontrol
            yüzü sunar.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: palette.canvas },
  content: { padding: 20, paddingBottom: 40, gap: 22, justifyContent: "center", flexGrow: 1 },
  hero: { gap: 10 },
  eyebrow: {
    fontSize: 13,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    color: palette.accentDeep,
  },
  title: { color: palette.ink, fontSize: 32, lineHeight: 38, fontWeight: "800" },
  subtitle: { color: palette.muted, fontSize: 15, lineHeight: 22 },
  statusBand: {
    flexDirection: "row",
    gap: 12,
  },
  statusChip: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: palette.surface,
    padding: 14,
    gap: 6,
  },
  statusLabel: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  statusValue: {
    color: palette.accentDeep,
    fontSize: 16,
    fontWeight: "800",
  },
  form: {
    borderRadius: 24,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    padding: 18,
    gap: 12,
  },
  input: {
    minHeight: 54,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.surface,
    paddingHorizontal: 16,
    color: palette.ink,
    fontSize: 15,
  },
  error: { color: "#b91c1c", fontSize: 13, lineHeight: 19, fontWeight: "700" },
  adminInfo: {
    borderRadius: 22,
    backgroundColor: palette.badge,
    padding: 18,
    gap: 8,
  },
  adminInfoTitle: {
    color: palette.accentDeep,
    fontSize: 13,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  adminInfoText: {
    color: palette.inkSoft,
    fontSize: 14,
    lineHeight: 20,
  },
});
