import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "../src/components/back-button";
import { PrimaryButton } from "../src/components/primary-button";
import { professions } from "../src/data/mock";
import { createEmptyDraft, type AdminScenarioDraft, useContentCatalog } from "../src/store/content-store";
import { palette } from "../src/theme/palette";

function slugify(value: string) {
  return value
    .toLocaleLowerCase("tr-TR")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function cloneToDraft(item: Omit<AdminScenarioDraft, "adminSource" | "workflowStatus" | "updatedAt">) {
  return {
    ...item,
    id: `draft-${Date.now()}`,
    slug: item.slug.endsWith("-taslak") ? item.slug : `${item.slug}-taslak`,
    title: item.title.includes("Taslak") ? item.title : `${item.title} · Taslak`,
    adminSource: "draft" as const,
    workflowStatus: "draft" as const,
    updatedAt: new Date().toISOString(),
  };
}

export default function AdminScenarioEditorScreen() {
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const { getDraftBySlug, getAdminScenarioBySlug, saveDraft, deleteDraft, publishDraft, publishDraftToSupabase, source } =
    useContentCatalog();

  const [draft, setDraft] = useState<AdminScenarioDraft>(createEmptyDraft());
  const [originalSlug, setOriginalSlug] = useState<string | null>(null);
  const [gainsText, setGainsText] = useState("");
  const [stepsText, setStepsText] = useState("");
  const [firstStepsText, setFirstStepsText] = useState("");
  const [headingsText, setHeadingsText] = useState("");
  const [secondaryCompetenciesText, setSecondaryCompetenciesText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const existingDraft = getDraftBySlug(slug);
    if (existingDraft) {
      setDraft(existingDraft);
      setOriginalSlug(existingDraft.slug);
      setGainsText(existingDraft.kazanimlar.join("\n"));
      setFirstStepsText(existingDraft.ilkAdimlar.join("\n"));
      setHeadingsText(existingDraft.degerlendirmeBasliklari.join("\n"));
      setSecondaryCompetenciesText((existingDraft.secondaryCompetencies ?? []).join("\n"));
      setStepsText(JSON.stringify(existingDraft.sessionSteps, null, 2));
      return;
    }

    const existingScenario = getAdminScenarioBySlug(slug);
    if (existingScenario) {
      const cloned = cloneToDraft(existingScenario);
      setDraft(cloned);
      setOriginalSlug(null);
      setGainsText(cloned.kazanimlar.join("\n"));
      setFirstStepsText(cloned.ilkAdimlar.join("\n"));
      setHeadingsText(cloned.degerlendirmeBasliklari.join("\n"));
      setSecondaryCompetenciesText((cloned.secondaryCompetencies ?? []).join("\n"));
      setStepsText(JSON.stringify(cloned.sessionSteps, null, 2));
      return;
    }

    const empty = createEmptyDraft();
    setDraft(empty);
    setOriginalSlug(null);
    setGainsText("");
    setFirstStepsText("");
    setHeadingsText("");
    setSecondaryCompetenciesText((empty.secondaryCompetencies ?? []).join("\n"));
    setStepsText(JSON.stringify(empty.sessionSteps, null, 2));
  }, [getAdminScenarioBySlug, getDraftBySlug, slug]);

  const setField = <K extends keyof AdminScenarioDraft>(key: K, value: AdminScenarioDraft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const syncAndSave = async (
    workflowStatus: AdminScenarioDraft["workflowStatus"],
    options?: { navigate?: boolean; successMessage?: string },
  ) => {
    try {
      setError(null);
      setNotice(null);

      if (!draft.title.trim() || !draft.summary.trim() || !draft.briefing.trim()) {
        setError("Başlık, özet ve briefing alanları zorunlu.");
        return null;
      }

      const parsedSteps = JSON.parse(stepsText) as AdminScenarioDraft["sessionSteps"];
      if (!Array.isArray(parsedSteps) || parsedSteps.length === 0) {
        setError("Adım yapısı geçerli bir dizi olmalı ve en az bir adım içermeli.");
        return null;
      }

      const profession = professions.find((item) => item.slug === draft.professionSlug);
      const nextSlug = draft.slug.trim() || slugify(draft.title);
      if (!nextSlug) {
        setError("Geçerli bir slug üretilemedi.");
        return null;
      }

      const nextDraft: AdminScenarioDraft = {
        ...draft,
        slug: nextSlug,
        profession: profession?.title ?? draft.profession,
        kazanimlar: gainsText.split("\n").map((item) => item.trim()).filter(Boolean),
        ilkAdimlar: firstStepsText.split("\n").map((item) => item.trim()).filter(Boolean),
        degerlendirmeBasliklari: headingsText.split("\n").map((item) => item.trim()).filter(Boolean),
        secondaryCompetencies: secondaryCompetenciesText.split("\n").map((item) => item.trim()).filter(Boolean),
        sessionSteps: parsedSteps,
        workflowStatus,
        updatedAt: new Date().toISOString(),
      };

      if (originalSlug && originalSlug !== nextDraft.slug) {
        await deleteDraft(originalSlug);
      }

      await saveDraft(nextDraft);
      if (workflowStatus === "published-local") {
        await publishDraft(nextDraft.slug);
      }

      setOriginalSlug(nextDraft.slug);
      setDraft(nextDraft);
      setNotice(
        options?.successMessage ??
          (workflowStatus === "published-local"
            ? "Vaka yerel katalogda yayına alındı."
            : workflowStatus === "ready"
              ? "Vaka yayına hazır olarak kaydedildi."
              : "Taslak kaydedildi."),
      );

      if (options?.navigate !== false) {
        router.replace({ pathname: "/admin-vaka/[slug]", params: { slug: nextDraft.slug } });
      }
      return nextDraft.slug;
    } catch {
      setError("Adım JSON alanı okunamadı. Lütfen geçerli JSON kullan.");
      return null;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <BackButton onPress={() => router.back()} />
          <Text style={styles.topMeta}>Editör</Text>
        </View>

        <View style={styles.hero}>
          <Text style={styles.title}>Vaka editörü</Text>
          <Text style={styles.subtitle}>
            Bu ekran yeni vaka taslağı oluşturmak, mevcut bir vakayı editöryel kopyaya çevirmek ve taslağı kontrollü
            bir iş akışıyla yayına hazırlamak için kullanılır.
          </Text>
        </View>

        {notice ? (
          <View style={styles.noticeCard}>
            <Text style={styles.noticeText}>{notice}</Text>
          </View>
        ) : null}

        {error ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.metaStrip}>
          <MetaPill label={`Durum: ${getWorkflowLabel(draft.workflowStatus)}`} />
          <MetaPill label={`Kaynak: ${source === "supabase" ? "Supabase bağlı" : "Yerel çalışma"}`} />
        </View>

        <FieldCard label="Başlık">
          <TextInput value={draft.title} onChangeText={(value) => setField("title", value)} style={styles.input} />
        </FieldCard>

        <FieldCard label="Slug">
          <TextInput value={draft.slug} onChangeText={(value) => setField("slug", value)} style={styles.input} />
        </FieldCard>

        <FieldCard label="Uzmanlık alanı">
          <View style={styles.chipWrap}>
            {professions.map((profession) => (
              <Pressable
                key={profession.slug}
                onPress={() => {
                  setField("professionSlug", profession.slug);
                  setField("profession", profession.title);
                }}
                style={({ pressed }) => [
                  styles.chip,
                  draft.professionSlug === profession.slug && styles.chipActive,
                  pressed && styles.chipPressed,
                ]}
              >
                <Text style={[styles.chipText, draft.professionSlug === profession.slug && styles.chipTextActive]}>
                  {profession.title}
                </Text>
              </Pressable>
            ))}
          </View>
        </FieldCard>

        <View style={styles.inlineGrid}>
          <FieldCard label="Süre">
            <TextInput value={draft.duration} onChangeText={(value) => setField("duration", value)} style={styles.input} />
          </FieldCard>
          <FieldCard label="Zorluk">
            <TextInput
              value={draft.difficulty}
              onChangeText={(value) => setField("difficulty", value)}
              style={styles.input}
            />
          </FieldCard>
        </View>

        <FieldCard label="Format">
          <TextInput value={draft.format} onChangeText={(value) => setField("format", value)} style={styles.input} />
        </FieldCard>

        <View style={styles.inlineGrid}>
          <FieldCard label="Track key">
            <TextInput value={draft.trackKey} onChangeText={(value) => setField("trackKey", value)} style={styles.input} />
          </FieldCard>
          <FieldCard label="Seviye">
            <TextInput
              value={String(draft.level)}
              onChangeText={(value) => setField("level", Number(value.replace(/[^0-9]/g, "")) || 1)}
              style={styles.input}
            />
          </FieldCard>
        </View>

        <View style={styles.inlineGrid}>
          <FieldCard label="Ana yetkinlik">
            <TextInput
              value={draft.primaryCompetency}
              onChangeText={(value) => setField("primaryCompetency", value)}
              style={styles.input}
            />
          </FieldCard>
          <FieldCard label="Derinlik">
            <TextInput
              value={draft.estimatedDepth}
              onChangeText={(value) =>
                setField(
                  "estimatedDepth",
                  value === "kisa" || value === "derin" ? value : "orta",
                )
              }
              style={styles.input}
            />
          </FieldCard>
        </View>

        <FieldCard label="Özet">
          <TextInput value={draft.summary} onChangeText={(value) => setField("summary", value)} multiline style={styles.textarea} />
        </FieldCard>

        <FieldCard label="Hedef">
          <TextInput value={draft.hedef} onChangeText={(value) => setField("hedef", value)} multiline style={styles.textarea} />
        </FieldCard>

        <FieldCard label="Sürpriz kırılım">
          <TextInput
            value={draft.surprise}
            onChangeText={(value) => setField("surprise", value)}
            multiline
            style={styles.textarea}
          />
        </FieldCard>

        <FieldCard label="Briefing">
          <TextInput
            value={draft.briefing}
            onChangeText={(value) => setField("briefing", value)}
            multiline
            style={styles.largeTextarea}
          />
        </FieldCard>

        <FieldCard label="Kazanımlar (satır satır)">
          <TextInput value={gainsText} onChangeText={setGainsText} multiline style={styles.textarea} />
        </FieldCard>

        <FieldCard label="İlk adımlar (satır satır)">
          <TextInput value={firstStepsText} onChangeText={setFirstStepsText} multiline style={styles.textarea} />
        </FieldCard>

        <FieldCard label="Değerlendirme başlıkları (satır satır)">
          <TextInput value={headingsText} onChangeText={setHeadingsText} multiline style={styles.textarea} />
        </FieldCard>

        <FieldCard label="İkincil yetkinlikler (satır satır)">
          <TextInput value={secondaryCompetenciesText} onChangeText={setSecondaryCompetenciesText} multiline style={styles.textarea} />
        </FieldCard>

        <FieldCard label="Adım yapısı JSON">
          <TextInput
            value={stepsText}
            onChangeText={setStepsText}
            multiline
            textAlignVertical="top"
            style={styles.codeArea}
          />
          <Text style={styles.helperText}>
            Her adım için `id`, `title`, `prompt`, `type`, `helper`, `responseHint` ve gerekiyorsa `options`
            alanlarını kullan.
          </Text>
        </FieldCard>

        <FieldCard label="Final koçluk metni">
          <TextInput
            value={draft.finalCoaching}
            onChangeText={(value) => setField("finalCoaching", value)}
            multiline
            style={styles.largeTextarea}
          />
        </FieldCard>

        <FieldCard label="Değişiklik notu">
          <TextInput
            value={draft.changeNote ?? ""}
            onChangeText={(value) => setField("changeNote", value)}
            multiline
            style={styles.textarea}
          />
        </FieldCard>

        <View style={styles.ctaBlock}>
          <PrimaryButton
            label="Taslak kaydet"
            onPress={() => syncAndSave("draft", { navigate: false, successMessage: "Taslak kaydedildi." })}
          />
          <PrimaryButton
            label="Yayına hazır kaydet"
            secondary
            onPress={() =>
              syncAndSave("ready", { navigate: false, successMessage: "Vaka yayına hazır olarak işaretlendi." })
            }
          />
          <PrimaryButton
            label="Yerelde yayınla"
            secondary
            onPress={() =>
              syncAndSave("published-local", { navigate: false, successMessage: "Vaka yerel katalogda yayınlandı." })
            }
          />
          {source === "supabase" ? (
            <PrimaryButton
              label="Supabase'e yayınla"
              secondary
              onPress={async () => {
                const nextSlug = await syncAndSave("ready", {
                  navigate: false,
                  successMessage: "Taslak Supabase yayını için hazırlandı.",
                });
                if (!nextSlug) {
                  return;
                }
                const result = await publishDraftToSupabase(nextSlug);
                if (result.ok) {
                  setNotice("Vaka Supabase kataloguna başarıyla gönderildi.");
                  router.replace("/admin-vakalar");
                } else {
                  setError(result.message ?? "Supabase yayını başarısız oldu.");
                }
              }}
            />
          ) : null}
          <PrimaryButton
            label="Detay ekranına dön"
            secondary
            onPress={() => router.replace({ pathname: "/admin-vaka/[slug]", params: { slug: draft.slug || slug || "" } })}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function FieldCard({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.fieldCard}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

function MetaPill({ label }: { label: string }) {
  return (
    <View style={styles.metaPill}>
      <Text style={styles.metaPillText}>{label}</Text>
    </View>
  );
}

function getWorkflowLabel(status: AdminScenarioDraft["workflowStatus"]) {
  switch (status) {
    case "published-local":
      return "Yerelde yayınlandı";
    case "ready":
      return "Yayına hazır";
    case "draft":
    default:
      return "Taslak";
  }
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: palette.canvas },
  content: { padding: 20, paddingBottom: 40, gap: 16 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  topMeta: { color: palette.accentDeep, fontSize: 13, fontWeight: "800" },
  hero: { gap: 10 },
  title: { color: palette.ink, fontSize: 30, lineHeight: 36, fontWeight: "800" },
  subtitle: { color: palette.muted, fontSize: 15, lineHeight: 22 },
  noticeCard: {
    borderRadius: 18,
    backgroundColor: "#effcf6",
    borderWidth: 1,
    borderColor: "#b7ebd0",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  noticeText: { color: "#087443", fontSize: 13, lineHeight: 19, fontWeight: "700" },
  errorCard: {
    borderRadius: 18,
    backgroundColor: "#fff1ec",
    borderWidth: 1,
    borderColor: "#ffd2c2",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  errorText: { color: "#b42318", fontSize: 13, lineHeight: 19, fontWeight: "700" },
  metaStrip: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  metaPill: {
    borderRadius: 999,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.line,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  metaPillText: { color: palette.accentDeep, fontSize: 12, fontWeight: "800" },
  fieldCard: {
    borderRadius: 22,
    backgroundColor: palette.surfaceRaised,
    borderWidth: 1,
    borderColor: palette.line,
    padding: 16,
    gap: 10,
  },
  fieldLabel: { color: palette.ink, fontSize: 15, fontWeight: "800" },
  input: {
    borderRadius: 14,
    backgroundColor: palette.surface,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: palette.ink,
    fontSize: 14,
  },
  textarea: {
    minHeight: 110,
    borderRadius: 14,
    backgroundColor: palette.surface,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: palette.ink,
    fontSize: 14,
    lineHeight: 20,
  },
  largeTextarea: {
    minHeight: 150,
    borderRadius: 14,
    backgroundColor: palette.surface,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: palette.ink,
    fontSize: 14,
    lineHeight: 20,
  },
  codeArea: {
    minHeight: 220,
    borderRadius: 14,
    backgroundColor: "#fff6ea",
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: palette.ink,
    fontSize: 13,
    lineHeight: 19,
  },
  helperText: { color: palette.muted, fontSize: 12, lineHeight: 18 },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.line,
  },
  chipActive: { backgroundColor: palette.badge, borderColor: palette.heroBorder },
  chipPressed: { opacity: 0.9 },
  chipText: { color: palette.inkSoft, fontSize: 13, fontWeight: "700" },
  chipTextActive: { color: palette.accentDeep },
  inlineGrid: { flexDirection: "row", gap: 12 },
  ctaBlock: { gap: 10 },
});
