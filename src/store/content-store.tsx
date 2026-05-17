import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";

import {
  featuredCases,
  type FeaturedCase,
  normalizeVisibleCopy,
} from "../data/mock";
import { getBackendMode } from "../lib/backend";
import { supabase } from "../lib/supabase";

const DRAFT_STORAGE_KEY = "skillcase-admin-scenario-drafts";

type TrackHistoryEntry = {
  competencyScores: Array<{
    label: string;
    score: number;
    maxScore: number;
  }>;
};

export type ContentTrackLevel = {
  title: string;
  caseSlug: string;
  hedef: string;
  level: number;
  estimatedDepth: FeaturedCase["estimatedDepth"];
};

export type ContentTrack = {
  id: string;
  title: string;
  subtitle: string;
  focus: string;
  profession: string;
  professionSlug: string;
  levels: ContentTrackLevel[];
};

type PublishedScenarioRecord = {
  scenario_id: string;
  scenario_version_id: string;
  version_number: number;
  change_note: string | null;
  published_at: string | null;
  slug: string;
  profession: string;
  profession_slug: string;
  title: string;
  summary: string;
  duration: string;
  difficulty: string;
  format: string;
  hedef: string;
  surprise: string;
  kazanimlar: string[];
  briefing: string;
  ilk_adimlar: string[];
  degerlendirme_basliklari: string[];
  session_steps: FeaturedCase["sessionSteps"];
  final_coaching: string;
  track_key: string;
  level: number;
  primary_competency: string;
  secondary_competencies: string[];
  estimated_depth: "kisa" | "orta" | "derin";
};

export type DraftWorkflowStatus = "draft" | "ready" | "published-local";

export type AdminScenarioDraft = FeaturedCase & {
  adminSource: "draft";
  workflowStatus: DraftWorkflowStatus;
  updatedAt: string;
};

export type AdminScenarioItem =
  | (FeaturedCase & {
      adminSource: "catalog";
      workflowStatus: "live";
      updatedAt?: string;
    })
  | AdminScenarioDraft;

type ContentCatalogContextValue = {
  loading: boolean;
  source: "fallback" | "supabase";
  scenarios: FeaturedCase[];
  tracks: ContentTrack[];
  adminCatalog: AdminScenarioItem[];
  drafts: AdminScenarioDraft[];
  refreshCatalog: () => Promise<void>;
  saveDraft: (draft: AdminScenarioDraft) => Promise<void>;
  deleteDraft: (slug: string) => Promise<void>;
  publishDraft: (slug: string) => Promise<void>;
  publishDraftToSupabase: (slug: string) => Promise<{ ok: boolean; message?: string; versionNumber?: number }>;
  getDraftBySlug: (slug?: string | null) => AdminScenarioDraft | undefined;
  getAdminScenarioBySlug: (slug?: string | null) => AdminScenarioItem | undefined;
  getCaseBySlug: (slug?: string | null) => FeaturedCase | undefined;
  getCasesByProfession: (professionSlug?: string | null) => FeaturedCase[];
  getRelatedCases: (slug?: string | null, limit?: number) => FeaturedCase[];
  getRecommendedCase: (attemptedSlugs?: string[]) => FeaturedCase;
  getRecommendedTrackForHistory: (
    history?: TrackHistoryEntry[],
    attemptedSlugs?: string[],
  ) => ContentTrack;
  getTrackByCaseSlugSafe: (caseSlug?: string | null) => ContentTrack | undefined;
};

const ContentCatalogContext = createContext<ContentCatalogContextValue | null>(null);

function mapPublishedScenarioRecord(record: PublishedScenarioRecord): FeaturedCase {
  return normalizeVisibleCopy({
    id: record.scenario_id,
    slug: record.slug,
    profession: record.profession,
    professionSlug: record.profession_slug,
    title: record.title,
    summary: record.summary,
    duration: record.duration,
    difficulty: record.difficulty,
    format: record.format,
    hedef: record.hedef,
    surprise: record.surprise,
    kazanimlar: record.kazanimlar,
    briefing: record.briefing,
    ilkAdimlar: record.ilk_adimlar,
    degerlendirmeBasliklari: record.degerlendirme_basliklari,
    sessionSteps: record.session_steps,
    finalCoaching: record.final_coaching,
    trackKey: record.track_key,
    level: record.level,
    primaryCompetency: record.primary_competency,
    secondaryCompetencies: record.secondary_competencies,
    estimatedDepth: record.estimated_depth,
    scenarioId: record.scenario_id,
    scenarioVersionId: record.scenario_version_id,
    versionNumber: record.version_number,
    changeNote: record.change_note,
    publishedAt: record.published_at,
  });
}

function toCatalogAdminItem(item: FeaturedCase): AdminScenarioItem {
  return {
    ...item,
    adminSource: "catalog",
    workflowStatus: "live",
  };
}

function stripDraftMetadata(draft: AdminScenarioDraft): FeaturedCase {
  const { adminSource: _adminSource, workflowStatus: _workflowStatus, updatedAt: _updatedAt, ...rest } = draft;
  return rest;
}

function buildPublicScenarios(baseScenarios: FeaturedCase[], drafts: AdminScenarioDraft[]) {
  const publishedDrafts = drafts.filter((item) => item.workflowStatus === "published-local");
  const publishedMap = new Map(publishedDrafts.map((item) => [item.slug, item]));

  const merged = baseScenarios.map((scenario) => {
    const override = publishedMap.get(scenario.slug);
    return override ? stripDraftMetadata(override) : scenario;
  });

  const extraDrafts = publishedDrafts
    .filter((draft) => !baseScenarios.some((scenario) => scenario.slug === draft.slug))
    .map(stripDraftMetadata);

  return [...merged, ...extraDrafts];
}

function buildAdminCatalog(baseScenarios: FeaturedCase[], drafts: AdminScenarioDraft[]) {
  const baseMap = new Map(baseScenarios.map((item) => [item.slug, toCatalogAdminItem(item)]));

  drafts.forEach((draft) => {
    baseMap.set(draft.slug, draft);
  });

  return Array.from(baseMap.values()).sort((a, b) => a.title.localeCompare(b.title, "tr-TR"));
}

function buildScenarioContentPayload(item: FeaturedCase) {
  return {
    title: item.title,
    summary: item.summary,
    duration: item.duration,
    difficulty: item.difficulty,
    format: item.format,
    hedef: item.hedef,
    surprise: item.surprise,
    kazanimlar: item.kazanimlar,
    briefing: item.briefing,
    ilkAdimlar: item.ilkAdimlar,
    degerlendirmeBasliklari: item.degerlendirmeBasliklari,
    sessionSteps: item.sessionSteps,
    finalCoaching: item.finalCoaching,
    trackKey: item.trackKey,
    level: item.level,
    primaryCompetency: item.primaryCompetency,
    secondaryCompetencies: item.secondaryCompetencies,
    estimatedDepth: item.estimatedDepth,
  };
}

function humanizeDepth(depth: FeaturedCase["estimatedDepth"]) {
  if (depth === "kisa") {
    return "kısa";
  }

  if (depth === "derin") {
    return "derin";
  }

  return "orta";
}

function toTitleCase(value: string) {
  return value
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toLocaleUpperCase("tr-TR") + part.slice(1))
    .join(" ");
}

function buildTracksFromScenarios(scenarios: FeaturedCase[]): ContentTrack[] {
  const grouped = new Map<string, FeaturedCase[]>();

  scenarios.forEach((scenario) => {
    const trackKey = scenario.trackKey ?? `track-${scenario.professionSlug}-${scenario.slug}`;
    const items = grouped.get(trackKey) ?? [];
    items.push(scenario);
    grouped.set(trackKey, items);
  });

  return Array.from(grouped.entries())
    .map(([trackKey, items]) => {
      const sorted = items
        .slice()
        .map((item) => ({
          ...item,
          level: item.level ?? 1,
          estimatedDepth: item.estimatedDepth ?? "orta",
        }))
        .sort((a, b) => a.level - b.level);
      const firstItem = {
        ...sorted[0],
        primaryCompetency: sorted[0].primaryCompetency ?? "karar kalitesi",
        secondaryCompetencies: sorted[0].secondaryCompetencies ?? [],
      };
      const focusSet = new Set<string>([
        firstItem.primaryCompetency ?? "karar kalitesi",
        ...(firstItem.secondaryCompetencies ?? []).filter(Boolean),
      ]);

      return {
        id: trackKey,
        title: `${firstItem.profession} · ${toTitleCase(firstItem.primaryCompetency)}`,
        subtitle: `${sorted.length} vaka ile ${humanizeDepth(firstItem.estimatedDepth)} yoğunlukta kademeli pratik hattı.`,
        focus: Array.from(focusSet).join(", "),
        profession: firstItem.profession,
        professionSlug: firstItem.professionSlug,
        levels: sorted.map((item) => ({
          title: `Seviye ${item.level} · ${item.title}`,
          caseSlug: item.slug,
          hedef: item.hedef,
          level: item.level,
          estimatedDepth: item.estimatedDepth,
        })),
      } satisfies ContentTrack;
    })
    .sort((a, b) => a.title.localeCompare(b.title, "tr-TR"));
}

function getFallbackTrack(tracks: ContentTrack[], attemptedSlugs: string[]) {
  return (
    tracks.find((track) => track.levels.some((level) => !attemptedSlugs.includes(level.caseSlug))) ??
    tracks[0]
  );
}

export function createEmptyDraft(): AdminScenarioDraft {
  return {
    id: `draft-${Date.now()}`,
    slug: "",
    profession: "Sağlık",
    professionSlug: "healthcare",
    title: "",
    summary: "",
    duration: "10 dk",
    difficulty: "Orta",
    format: "Hibrit",
    hedef: "",
    surprise: "",
    kazanimlar: [],
    briefing: "",
    ilkAdimlar: [],
    degerlendirmeBasliklari: [],
    sessionSteps: [
      {
        id: "step-1",
        title: "",
        prompt: "",
        type: "choice",
        helper: "",
        responseHint: "",
        options: [
          { id: "option-1", label: "", outcome: "", puanEtkisi: "orta", score: 3 },
          { id: "option-2", label: "", outcome: "", puanEtkisi: "yüksek", score: 5 },
        ],
      },
    ],
    finalCoaching: "",
    trackKey: "track-healthcare-escalation",
    level: 1,
    primaryCompetency: "klinik muhakeme",
    secondaryCompetencies: ["erken eskalasyon"],
    estimatedDepth: "orta",
    changeNote: "İlk taslak oluşturuldu.",
    adminSource: "draft",
    workflowStatus: "draft",
    updatedAt: new Date().toISOString(),
  };
}

export function ContentCatalogProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<"fallback" | "supabase">("fallback");
  const [baseScenarios, setBaseScenarios] = useState<FeaturedCase[]>(featuredCases);
  const [drafts, setDrafts] = useState<AdminScenarioDraft[]>([]);
  const backendMode = getBackendMode();

  const persistDrafts = async (nextDrafts: AdminScenarioDraft[]) => {
    setDrafts(nextDrafts);
    await AsyncStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(nextDrafts));
  };

  const refreshCatalog = async () => {
    setLoading(true);

    try {
      const storedDraftsRaw = await AsyncStorage.getItem(DRAFT_STORAGE_KEY);
      const storedDrafts = storedDraftsRaw ? (JSON.parse(storedDraftsRaw) as AdminScenarioDraft[]) : [];
      setDrafts(storedDrafts);

      if (backendMode !== "supabase" || !supabase) {
        setBaseScenarios(featuredCases);
        setSource("fallback");
        return;
      }

      const { data, error } = await supabase
        .from("published_scenarios")
        .select(
          "scenario_id, scenario_version_id, version_number, change_note, published_at, slug, profession, profession_slug, title, summary, duration, difficulty, format, hedef, surprise, kazanimlar, briefing, ilk_adimlar, degerlendirme_basliklari, session_steps, final_coaching, track_key, level, primary_competency, secondary_competencies, estimated_depth",
        )
        .order("profession_slug", { ascending: true })
        .order("level", { ascending: true })
        .returns<PublishedScenarioRecord[]>();

      if (error || !data || data.length === 0) {
        setBaseScenarios(featuredCases);
        setSource("fallback");
        return;
      }

      setBaseScenarios(data.map(mapPublishedScenarioRecord));
      setSource("supabase");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshCatalog();
  }, [backendMode]);

  const scenarios = useMemo(() => buildPublicScenarios(baseScenarios, drafts), [baseScenarios, drafts]);
  const tracks = useMemo(
    () => buildTracksFromScenarios(scenarios).map((track) => normalizeVisibleCopy(track)),
    [scenarios],
  );
  const adminCatalog = useMemo(() => buildAdminCatalog(baseScenarios, drafts), [baseScenarios, drafts]);

  const value = useMemo<ContentCatalogContextValue>(() => {
    const getDraftBySlug = (slug?: string | null) => drafts.find((item) => item.slug === slug);
    const getAdminScenarioBySlug = (slug?: string | null) => adminCatalog.find((item) => item.slug === slug);
    const getCaseBySlug = (slug?: string | null) => scenarios.find((item) => item.slug === slug);

    const getTrackByCaseSlugSafe = (caseSlug?: string | null) => {
      if (!caseSlug) {
        return undefined;
      }

      return tracks.find((track) => track.levels.some((level) => level.caseSlug === caseSlug));
    };

    const getCasesByProfession = (professionSlug?: string | null) =>
      scenarios.filter((item) => item.professionSlug === professionSlug);

    const getRelatedCases = (slug?: string | null, limit = 2) => {
      const currentCase = getCaseBySlug(slug);

      if (!currentCase) {
        return scenarios.slice(0, limit);
      }

      const sameTrack = scenarios.filter(
        (item) => item.slug !== currentCase.slug && item.trackKey === currentCase.trackKey,
      );

      if (sameTrack.length >= limit) {
        return sameTrack.slice(0, limit);
      }

      const sameProfession = scenarios.filter(
        (item) => item.slug !== currentCase.slug && item.professionSlug === currentCase.professionSlug,
      );

      const fallback = scenarios.filter(
        (item) => item.slug !== currentCase.slug && item.professionSlug !== currentCase.professionSlug,
      );

      return [...sameTrack, ...sameProfession, ...fallback]
        .filter((item, index, array) => array.findIndex((candidate) => candidate.slug === item.slug) === index)
        .slice(0, limit);
    };

    const getRecommendedCase = (attemptedSlugs: string[] = []) => {
      const remaining = scenarios.filter((item) => !attemptedSlugs.includes(item.slug));
      return remaining[0] ?? scenarios[0] ?? featuredCases[0];
    };

    const getRecommendedTrackForHistory = (
      history: TrackHistoryEntry[] = [],
      attemptedSlugs: string[] = [],
    ) => {
      if (tracks.length === 0) {
        return normalizeVisibleCopy(buildTracksFromScenarios(featuredCases)[0]);
      }

      const weakestCompetency = history
        .flatMap((entry) => entry.competencyScores)
        .sort((a, b) => a.score / a.maxScore - b.score / b.maxScore)[0];

      if (!weakestCompetency) {
        return getFallbackTrack(tracks, attemptedSlugs);
      }

      const normalizedWeakness = weakestCompetency.label.toLocaleLowerCase("tr-TR");
      const rankedTracks = tracks
        .map((track) => {
          const normalizedFocus = `${track.title} ${track.focus}`.toLocaleLowerCase("tr-TR");
          const matchScore = normalizedFocus.includes(normalizedWeakness)
            ? 3
            : normalizedWeakness
                .split(" ")
                .filter(Boolean)
                .some((part) => normalizedFocus.includes(part))
              ? 1
              : 0;
          const hasOpenLevel = track.levels.some((level) => !attemptedSlugs.includes(level.caseSlug));

          return { track, matchScore, hasOpenLevel };
        })
        .sort((a, b) => {
          if (b.matchScore !== a.matchScore) {
            return b.matchScore - a.matchScore;
          }

          if (a.hasOpenLevel !== b.hasOpenLevel) {
            return a.hasOpenLevel ? -1 : 1;
          }

          return a.track.title.localeCompare(b.track.title, "tr-TR");
        });

      return rankedTracks[0]?.track ?? getFallbackTrack(tracks, attemptedSlugs);
    };

    const saveDraft = async (draft: AdminScenarioDraft) => {
      const nextDrafts = drafts.some((item) => item.slug === draft.slug)
        ? drafts.map((item) => (item.slug === draft.slug ? draft : item))
        : [draft, ...drafts];

      await persistDrafts(nextDrafts);
    };

    const deleteDraft = async (slug: string) => {
      await persistDrafts(drafts.filter((item) => item.slug !== slug));
    };

    const publishDraft = async (slug: string) => {
      const nextDrafts = drafts.map((item) =>
        item.slug === slug
          ? {
              ...item,
              workflowStatus: "published-local" as const,
              updatedAt: new Date().toISOString(),
            }
          : item,
      );

      await persistDrafts(nextDrafts);
    };

    const publishDraftToSupabase = async (slug: string) => {
      const targetDraft = drafts.find((item) => item.slug === slug);
      if (!targetDraft) {
        return { ok: false, message: "Yayınlanacak taslak bulunamadı." };
      }

      if (!supabase || backendMode !== "supabase") {
        return { ok: false, message: "Supabase bağlantısı aktif değil." };
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        return { ok: false, message: "Supabase oturumu bulunamadı." };
      }

      const scenarioPayload = {
        slug: targetDraft.slug,
        profession: targetDraft.profession,
        profession_slug: targetDraft.professionSlug,
        title: targetDraft.title,
        summary: targetDraft.summary,
        duration: targetDraft.duration,
        difficulty: targetDraft.difficulty,
        format: targetDraft.format,
        track_key: targetDraft.trackKey,
        level: targetDraft.level,
        primary_competency: targetDraft.primaryCompetency,
        secondary_competencies: targetDraft.secondaryCompetencies,
        estimated_depth: targetDraft.estimatedDepth,
      };

      const { data: existingScenario, error: scenarioLookupError } = await supabase
        .from("scenarios")
        .select("id, current_version_id")
        .eq("slug", targetDraft.slug)
        .maybeSingle<{ id: string; current_version_id: string | null }>();

      if (scenarioLookupError) {
        return { ok: false, message: scenarioLookupError.message };
      }

      let scenarioId = existingScenario?.id ?? null;

      if (!scenarioId) {
        const { data: insertedScenario, error: insertScenarioError } = await supabase
          .from("scenarios")
          .insert(scenarioPayload)
          .select("id")
          .single<{ id: string }>();

        if (insertScenarioError || !insertedScenario) {
          return { ok: false, message: insertScenarioError?.message ?? "Senaryo kaydı oluşturulamadı." };
        }

        scenarioId = insertedScenario.id;
      } else {
        const { error: updateScenarioError } = await supabase
          .from("scenarios")
          .update(scenarioPayload)
          .eq("id", scenarioId);

        if (updateScenarioError) {
          return { ok: false, message: updateScenarioError.message };
        }
      }

      const { data: latestVersionData, error: latestVersionError } = await supabase
        .from("scenario_versions")
        .select("version_number")
        .eq("scenario_id", scenarioId)
        .order("version_number", { ascending: false })
        .limit(1)
        .returns<Array<{ version_number: number }>>();

      if (latestVersionError) {
        return { ok: false, message: latestVersionError.message };
      }

      const nextVersionNumber = (latestVersionData?.[0]?.version_number ?? 0) + 1;

      await supabase
        .from("scenario_versions")
        .update({ status: "archived" })
        .eq("scenario_id", scenarioId)
        .eq("status", "published");

      const { data: insertedVersion, error: insertVersionError } = await supabase
        .from("scenario_versions")
        .insert({
          scenario_id: scenarioId,
          version_number: nextVersionNumber,
          status: "published",
          content_json: buildScenarioContentPayload(targetDraft),
          change_note: targetDraft.changeNote ?? "Mobil editörden yayımlandı.",
          created_by: session.user.id,
        })
        .select("id, version_number")
        .single<{ id: string; version_number: number }>();

      if (insertVersionError || !insertedVersion) {
        return { ok: false, message: insertVersionError?.message ?? "Senaryo sürümü oluşturulamadı." };
      }

      const { error: finalizeScenarioError } = await supabase
        .from("scenarios")
        .update({
          current_version_id: insertedVersion.id,
          published_at: new Date().toISOString(),
        })
        .eq("id", scenarioId);

      if (finalizeScenarioError) {
        return { ok: false, message: finalizeScenarioError.message };
      }

      const nextDrafts = drafts.filter((item) => item.slug !== slug);
      await persistDrafts(nextDrafts);
      await refreshCatalog();
      return { ok: true, versionNumber: insertedVersion.version_number };
    };

    return {
      loading,
      source,
      scenarios,
      tracks,
      adminCatalog,
      drafts,
      refreshCatalog,
      saveDraft,
      deleteDraft,
      publishDraft,
      publishDraftToSupabase,
      getDraftBySlug,
      getAdminScenarioBySlug,
      getCaseBySlug,
      getCasesByProfession,
      getRelatedCases,
      getRecommendedCase,
      getRecommendedTrackForHistory,
      getTrackByCaseSlugSafe,
    };
  }, [adminCatalog, backendMode, drafts, loading, scenarios, source, tracks]);

  return <ContentCatalogContext.Provider value={value}>{children}</ContentCatalogContext.Provider>;
}

export function useContentCatalog() {
  const context = useContext(ContentCatalogContext);
  if (!context) {
    throw new Error("useContentCatalog must be used inside ContentCatalogProvider");
  }

  return context;
}
