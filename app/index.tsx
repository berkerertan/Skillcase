import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PrimaryButton } from "../src/components/primary-button";
import { useAppSession } from "../src/store/app-session";
import { palette } from "../src/theme/palette";

const startingHighlights = [
  "Gerçek hayata yakın baskı ve belirsizlik anları",
  "Seçenekli kararlarla açık yanıtları birleştiren akış",
  "Yetkinlik bazlı profesyonel geri bildirim",
];

export default function LandingScreen() {
  const router = useRouter();
  const { currentUser } = useAppSession();

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <Text style={styles.wordmark}>Skillcase</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>mobil simülasyon platformu</Text>
          </View>
        </View>

        <LinearGradient colors={[palette.heroStart, palette.heroEnd]} style={styles.hero}>
          <View style={styles.heroCopy}>
            <Text style={styles.heroLabel}>Yapılandırılmış profesyonel pratik</Text>
            <Text style={styles.heroTitle}>Karar verme kasını gerçek baskı koşullarında geliştir.</Text>
            <Text style={styles.heroText}>
              Skillcase, birden fazla uzmanlık alanında dinamik vakalar sunar. Kullanıcı seçeneklerle
              ilerler, kritik anlarda açık yanıt verir, ardından puan ve profesyonel geri bildirim alır.
            </Text>
          </View>

          <View style={styles.heroCard}>
            <View style={styles.heroCardHeader}>
              <Text style={styles.heroCardTitle}>Başlangıç akışı</Text>
              <View style={styles.livePill}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>hazır</Text>
              </View>
            </View>

            {startingHighlights.map((item) => (
              <View key={item} style={styles.highlightRow}>
                <MaterialCommunityIcons name="check-circle-outline" size={18} color={palette.accentDeep} />
                <Text style={styles.highlightText}>{item}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>

        <View style={styles.actionBlock}>
          {currentUser ? (
            <>
              <PrimaryButton label="Uzmanlık alanlarını incele" onPress={() => router.push("/uzmanlik")} />
              <PrimaryButton label="Profili aç" secondary onPress={() => router.push("/profil")} />
            </>
          ) : (
            <>
              <PrimaryButton label="Hesap oluştur" onPress={() => router.push("/kayit")} />
              <PrimaryButton label="Giriş yap" secondary onPress={() => router.push("/giris")} />
            </>
          )}
        </View>

        <View style={styles.infoPanel}>
          <View style={styles.infoHeader}>
            <Feather name="target" size={18} color={palette.accentDeep} />
            <Text style={styles.infoTitle}>Bu ilk sürümde ne var?</Text>
          </View>
          <Text style={styles.infoText}>
            İki seviyeli deneyim kuruyoruz: önce alan seçimi ve vaka kütüphanesi, sonra simülasyon
            başlangıç brifingi. Bir sonraki katmanda karar adımları ve puan motoru daha da derinleşecek.
          </Text>
        </View>

        <View style={styles.flowPanel}>
          <Text style={styles.flowTitle}>İlk kullanıcı yolculuğu</Text>
          <View style={styles.flowStep}>
            <Text style={styles.flowIndex}>1</Text>
            <Text style={styles.flowText}>Uzmanlık alanını seç ve odak kütüphaneyi gör.</Text>
          </View>
          <View style={styles.flowStep}>
            <Text style={styles.flowIndex}>2</Text>
            <Text style={styles.flowText}>Vakayı incele, hedefleri ve sürpriz kırılımı anla.</Text>
          </View>
          <View style={styles.flowStep}>
            <Text style={styles.flowIndex}>3</Text>
            <Text style={styles.flowText}>Simülasyon brifingiyle ilk karar turuna hazırlan.</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.canvas,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 36,
    gap: 22,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  wordmark: {
    fontSize: 15,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    color: palette.accentDeep,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: palette.inkSoft,
    textTransform: "uppercase",
  },
  hero: {
    borderRadius: 30,
    padding: 22,
    gap: 20,
    borderWidth: 1,
    borderColor: palette.heroBorder,
  },
  heroCopy: {
    gap: 10,
  },
  heroLabel: {
    alignSelf: "flex-start",
    backgroundColor: palette.heroTag,
    color: palette.accentDeep,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    fontSize: 12,
    fontWeight: "800",
  },
  heroTitle: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "800",
    color: palette.ink,
  },
  heroText: {
    fontSize: 15,
    lineHeight: 22,
    color: palette.inkSoft,
  },
  heroCard: {
    backgroundColor: palette.surfaceRaised,
    borderRadius: 24,
    padding: 18,
    gap: 12,
  },
  heroCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  heroCardTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: palette.ink,
  },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: palette.heroTag,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 99,
    backgroundColor: palette.accent,
  },
  liveText: {
    fontSize: 12,
    fontWeight: "800",
    color: palette.accentDeep,
    textTransform: "uppercase",
  },
  highlightRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  highlightText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: palette.inkSoft,
  },
  actionBlock: {
    gap: 12,
  },
  infoPanel: {
    borderRadius: 24,
    padding: 20,
    gap: 10,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
  },
  infoHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: palette.ink,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 21,
    color: palette.muted,
  },
  flowPanel: {
    borderRadius: 24,
    padding: 20,
    gap: 14,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.line,
  },
  flowTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: palette.ink,
  },
  flowStep: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  flowIndex: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: palette.badge,
    color: palette.accentDeep,
    textAlign: "center",
    textAlignVertical: "center",
    fontSize: 13,
    fontWeight: "800",
    overflow: "hidden",
    paddingTop: 5,
  },
  flowText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: palette.inkSoft,
  },
});
