import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PrimaryButton } from "../src/components/primary-button";
import { useAppSession } from "../src/store/app-session";
import { useContentCatalog } from "../src/store/content-store";
import { palette } from "../src/theme/palette";

export default function AdminScreen() {
  const router = useRouter();
  const { currentUser, allUsers, appSettings, toggleAppSetting, clearUserHistory, removeUser, logout } =
    useAppSession();
  const { scenarios, source, refreshCatalog, loading } = useContentCatalog();
  const [refreshing, setRefreshing] = useState(false);

  const metrics = useMemo(() => {
    const nonAdminUsers = allUsers.filter((user) => user.role !== "admin");
    const totalSessions = nonAdminUsers.reduce((sum, user) => sum + (Array.isArray(user.history) ? user.history.length : 0), 0);
    const averageScoreBase = nonAdminUsers.flatMap((user) => (Array.isArray(user.history) ? user.history : []));
    const averageScore = averageScoreBase.length
      ? Math.round(averageScoreBase.reduce((sum, item) => sum + item.percentage, 0) / averageScoreBase.length)
      : 0;

    return {
      totalUsers: nonAdminUsers.length,
      totalSessions,
      averageScore,
    };
  }, [allUsers]);

  const recentUsers = allUsers
    .filter((user) => user.role !== "admin")
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

  const publishedByProfession = useMemo(() => {
    const groups = new Map<string, number>();
    scenarios.forEach((scenario) => {
      groups.set(scenario.profession, (groups.get(scenario.profession) ?? 0) + 1);
    });
    return Array.from(groups.entries());
  }, [scenarios]);

  const handleRefreshCatalog = async () => {
    setRefreshing(true);
    try {
      await refreshCatalog();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <View>
              <Text style={styles.eyebrow}>Admin Paneli</Text>
              <Text style={styles.title}>Skillcase kontrol merkezi</Text>
            </View>
            <View style={styles.adminBadge}>
              <Feather name="shield" size={15} color={palette.accentDeep} />
              <Text style={styles.adminBadgeText}>{currentUser?.fullName ?? "Admin"}</Text>
            </View>
          </View>
          <Text style={styles.subtitle}>
            Bu alan vaka oynatma ekranlarından ayrıdır. Amaç uygulama ayarlarını, kullanıcı akışını ve içerik
            altyapısının durumunu tek yüz üzerinden yönetmek.
          </Text>
        </View>

        <View style={styles.metricBand}>
          <MetricCard label="Kullanıcı" value={`${metrics.totalUsers}`} helper="admin hariç" />
          <MetricCard label="Toplam oturum" value={`${metrics.totalSessions}`} helper="kaydedilmiş deneme" />
          <MetricCard label="Ortalama skor" value={`${metrics.averageScore}`} helper="tüm kullanıcılar" />
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Uygulama kontrolleri</Text>
          <ControlRow
            title="Bakım modu"
            description="Giriş ekranında durum göstergesi olarak görünür; operasyonel testlerde kullanılabilir."
            value={appSettings.maintenanceMode}
            onValueChange={() => toggleAppSetting("maintenanceMode")}
          />
          <ControlRow
            title="Yeni kullanıcı kaydı"
            description="Kapandığında kayıt ekranı yeni kullanıcı oluşturmaz."
            value={appSettings.registrationOpen}
            onValueChange={() => toggleAppSetting("registrationOpen")}
          />
          <ControlRow
            title="İçgörü paneli"
            description="Admin yüzünde operasyon metriklerini görünür tutar."
            value={appSettings.insightsPanelEnabled}
            onValueChange={() => toggleAppSetting("insightsPanelEnabled")}
          />
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Vaka kataloğu</Text>
            <Pressable
              onPress={handleRefreshCatalog}
              style={({ pressed }) => [styles.refreshButton, pressed && styles.refreshButtonPressed]}
            >
              <Feather name="refresh-cw" size={14} color={palette.accentDeep} />
              <Text style={styles.refreshText}>{refreshing || loading ? "Yenileniyor" : "Yenile"}</Text>
            </Pressable>
          </View>

          <View style={styles.catalogMetaRow}>
            <View style={styles.catalogBadge}>
              <Text style={styles.catalogBadgeText}>
                Kaynak: {source === "supabase" ? "Supabase" : "Fallback katalog"}
              </Text>
            </View>
            <Text style={styles.catalogCount}>{scenarios.length} yayın vakası</Text>
          </View>

          <Text style={styles.sectionHint}>
            Bu kart, backend tarafındaki `scenarios` tablosunun gerçekten dolu olup olmadığını hızlıca görmek için var.
          </Text>

          <View style={styles.catalogStats}>
            {publishedByProfession.map(([profession, count]) => (
              <View key={profession} style={styles.catalogStatCard}>
                <Text style={styles.catalogStatLabel}>{profession}</Text>
                <Text style={styles.catalogStatValue}>{count}</Text>
              </View>
            ))}
          </View>

          <View style={styles.previewList}>
            {scenarios.slice(0, 3).map((scenario) => (
              <Pressable
                key={scenario.id}
                onPress={() => router.push({ pathname: "/admin-vaka/[slug]", params: { slug: scenario.slug } })}
                style={({ pressed }) => [styles.previewCard, pressed && styles.previewCardPressed]}
              >
                <View style={styles.previewHeader}>
                  <Text style={styles.previewProfession}>{scenario.profession}</Text>
                  <Text style={styles.previewMeta}>
                    {scenario.difficulty} · {scenario.duration}
                  </Text>
                </View>
                <Text style={styles.previewTitle}>{scenario.title}</Text>
                <Text style={styles.previewSummary}>{scenario.summary}</Text>
              </Pressable>
            ))}
          </View>

          <PrimaryButton
            label="Vaka yönetimine git"
            secondary
            onPress={() => router.push("/admin-vakalar")}
          />
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Kullanıcı kontrolü</Text>
          {recentUsers.length === 0 ? (
            <Text style={styles.emptyText}>Henüz yönetilecek kayıtlı kullanıcı yok.</Text>
          ) : (
            recentUsers.map((user) => (
              <View key={user.id} style={styles.userCard}>
                <View style={styles.userTop}>
                  <View style={styles.userCopy}>
                    <Text style={styles.userName}>{user.fullName}</Text>
                    <Text style={styles.userMeta}>
                      {user.email} · {user.role === "developer" ? "Geliştirme modu" : "Standart kullanıcı"}
                    </Text>
                  </View>
                    <Text style={styles.userScore}>{Array.isArray(user.history) ? user.history.length : 0} oturum</Text>
                </View>

                <View style={styles.userActions}>
                  <PrimaryButton
                    label="Geçmişi temizle"
                    secondary
                    onPress={() => clearUserHistory(user.id)}
                    style={styles.userActionButton}
                  />
                  <PrimaryButton
                    label="Kullanıcıyı sil"
                    secondary
                    onPress={() => removeUser(user.id)}
                    style={styles.userActionButton}
                  />
                </View>
              </View>
            ))
          )}
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Oturum notu</Text>
          <Text style={styles.noteText}>
            Admin paneli şu aşamada uygulama kontrolü ve içerik gözlemi için kullanılıyor. Bir sonraki fazda aynı alan,
            gerçek içerik oluşturma ve yayın akışına da açılabilir.
          </Text>
        </View>

        <PrimaryButton label="Admin oturumunu kapat" secondary onPress={logout} />
      </ScrollView>
    </SafeAreaView>
  );
}

function MetricCard({ label, value, helper }: { label: string; value: string; helper: string }) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricHelper}>{helper}</Text>
    </View>
  );
}

function ControlRow({
  title,
  description,
  value,
  onValueChange,
}: {
  title: string;
  description: string;
  value: boolean;
  onValueChange: () => void;
}) {
  return (
    <View style={styles.controlRow}>
      <View style={styles.controlCopy}>
        <Text style={styles.controlTitle}>{title}</Text>
        <Text style={styles.controlDescription}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        thumbColor={value ? "#fff7ed" : "#ffffff"}
        trackColor={{ false: "#e5d4be", true: palette.accent }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: palette.canvas },
  content: { padding: 20, paddingBottom: 40, gap: 18 },
  hero: {
    borderRadius: 26,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.heroBorder,
    padding: 22,
    gap: 12,
  },
  heroTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12 },
  eyebrow: { color: palette.accentDeep, fontSize: 12, fontWeight: "800", textTransform: "uppercase" },
  title: { marginTop: 6, color: palette.ink, fontSize: 28, lineHeight: 34, fontWeight: "800" },
  subtitle: { color: palette.inkSoft, fontSize: 14, lineHeight: 21 },
  adminBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: palette.badge,
  },
  adminBadgeText: { color: palette.accentDeep, fontSize: 12, fontWeight: "800" },
  metricBand: { flexDirection: "row", gap: 12 },
  metricCard: { flex: 1, borderRadius: 20, backgroundColor: palette.surface, padding: 16, gap: 6 },
  metricLabel: { color: palette.muted, fontSize: 12, fontWeight: "700" },
  metricValue: { color: palette.ink, fontSize: 26, fontWeight: "800" },
  metricHelper: { color: palette.accentDeep, fontSize: 12, fontWeight: "700" },
  sectionCard: {
    borderRadius: 24,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    padding: 18,
    gap: 14,
  },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  sectionTitle: { color: palette.ink, fontSize: 19, fontWeight: "800" },
  sectionHint: { color: palette.muted, fontSize: 13, lineHeight: 19 },
  refreshButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 999,
    backgroundColor: palette.badge,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  refreshButtonPressed: { opacity: 0.88 },
  refreshText: { color: palette.accentDeep, fontSize: 12, fontWeight: "800" },
  catalogMetaRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  catalogBadge: { borderRadius: 999, backgroundColor: palette.surface, paddingHorizontal: 12, paddingVertical: 8 },
  catalogBadgeText: { color: palette.ink, fontSize: 12, fontWeight: "700" },
  catalogCount: { color: palette.accentDeep, fontSize: 13, fontWeight: "800" },
  catalogStats: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  catalogStatCard: { minWidth: 100, borderRadius: 18, backgroundColor: palette.surface, padding: 14, gap: 6 },
  catalogStatLabel: { color: palette.muted, fontSize: 12, fontWeight: "700" },
  catalogStatValue: { color: palette.ink, fontSize: 18, fontWeight: "800" },
  previewList: { gap: 10 },
  previewCard: { borderRadius: 18, backgroundColor: palette.surface, padding: 16, gap: 6 },
  previewCardPressed: { opacity: 0.9 },
  previewHeader: { flexDirection: "row", justifyContent: "space-between", gap: 12, alignItems: "center" },
  previewProfession: { color: palette.accentDeep, fontSize: 11, fontWeight: "800", textTransform: "uppercase" },
  previewMeta: { color: palette.muted, fontSize: 12, fontWeight: "700" },
  previewTitle: { color: palette.ink, fontSize: 15, fontWeight: "800" },
  previewSummary: { color: palette.inkSoft, fontSize: 13, lineHeight: 19 },
  controlRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 16, paddingVertical: 4 },
  controlCopy: { flex: 1, gap: 4 },
  controlTitle: { color: palette.ink, fontSize: 15, fontWeight: "800" },
  controlDescription: { color: palette.muted, fontSize: 13, lineHeight: 19 },
  emptyText: { color: palette.muted, fontSize: 14, lineHeight: 20 },
  userCard: { borderRadius: 18, backgroundColor: palette.surface, padding: 16, gap: 12 },
  userTop: { flexDirection: "row", justifyContent: "space-between", gap: 12, alignItems: "flex-start" },
  userCopy: { flex: 1, gap: 4 },
  userName: { color: palette.ink, fontSize: 15, fontWeight: "800" },
  userMeta: { color: palette.muted, fontSize: 13, lineHeight: 19 },
  userScore: { color: palette.accentDeep, fontSize: 13, fontWeight: "800" },
  userActions: { flexDirection: "row", gap: 10 },
  userActionButton: { flex: 1 },
  noteText: { color: palette.inkSoft, fontSize: 14, lineHeight: 21 },
});
