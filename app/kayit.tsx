import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PrimaryButton } from "../src/components/primary-button";
import { getBackendLabel } from "../src/lib/backend";
import { useAppSession } from "../src/store/app-session";
import { palette } from "../src/theme/palette";

export default function RegisterScreen() {
  const router = useRouter();
  const { register, continueAsDeveloper, appSettings, backendMode } = useAppSession();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async () => {
    setError("");
    const result = await register({ fullName, email, password });
    if (!result.ok) {
      setError(result.message ?? "Kayıt tamamlanamadı.");
      return;
    }

    router.replace(result.route ?? "/panel");
  };

  const bypass = async () => {
    setError("");
    const route = await continueAsDeveloper();
    router.replace(route);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>Skillcase</Text>
          <Text style={styles.title}>Yeni profil oluştur</Text>
          <Text style={styles.subtitle}>
            Oluşturduğun hesapla oturum raporlarını ve ilerleme geçmişini kalıcı hale getireceğiz.
          </Text>
        </View>

        <View style={styles.stateCard}>
          <Text style={styles.stateLabel}>Backend</Text>
          <Text style={styles.stateValue}>{getBackendLabel(backendMode)}</Text>
          <Text style={styles.stateSubtext}>
            {appSettings.registrationOpen
              ? "Yeni kullanıcı kabul ediliyor."
              : "Yeni kullanıcı kaydı şu anda kapalı."}
          </Text>
        </View>

        <View style={styles.form}>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder="Ad soyad"
            placeholderTextColor="#9ca3af"
            style={styles.input}
          />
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
          <PrimaryButton label="Profili oluştur" onPress={submit} />
          <PrimaryButton label="Geliştirme modu ile devam et" secondary onPress={bypass} />
          <PrimaryButton label="Giriş ekranına dön" secondary onPress={() => router.push("/giris")} />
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
  stateCard: {
    borderRadius: 20,
    backgroundColor: palette.badge,
    padding: 16,
    gap: 6,
  },
  stateLabel: {
    color: palette.accentDeep,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  stateValue: {
    color: palette.ink,
    fontSize: 18,
    fontWeight: "800",
  },
  stateSubtext: {
    color: palette.inkSoft,
    fontSize: 14,
    lineHeight: 20,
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
});
