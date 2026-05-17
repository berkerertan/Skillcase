import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";

import { BackendMode, getBackendMode } from "../lib/backend";
import { supabase } from "../lib/supabase";

type StoredState = {
  users: UserProfile[];
  currentUserId: string | null;
  appSettings?: AppSettings;
};

type SupabaseProfileRecord = {
  id: string;
  full_name: string;
  role: "member" | "admin";
  weekly_goal: number;
  favorite_case_slugs: string[];
  created_at: string;
};

type SupabaseScenarioAttemptRecord = {
  id: string;
  scenario_id: string | null;
  scenario_version_id: string | null;
  case_slug: string;
  case_title: string;
  profession: string;
  percentage: number;
  total_score: number;
  max_score: number;
  summary_tone: string;
  competency_scores: Array<{
    label: string;
    score: number;
    maxScore: number;
  }>;
  ai_feedback: Record<string, unknown> | null;
  completed_at: string;
};

export type UserRole = "member" | "developer" | "admin";

export type AppSettings = {
  maintenanceMode: boolean;
  registrationOpen: boolean;
  insightsPanelEnabled: boolean;
};

export type SessionAttemptStep = {
  stepId: string;
  stepType: "choice" | "open";
  selectedOptionId?: string | null;
  freeText?: string | null;
  scoreDelta: number;
};

export type SessionHistoryEntry = {
  id: string;
  scenarioId?: string | null;
  scenarioVersionId?: string | null;
  caseSlug: string;
  caseTitle: string;
  profession: string;
  percentage: number;
  totalScore: number;
  maxScore: number;
  summaryTone: string;
  completedAt: string;
  competencyScores: Array<{
    label: string;
    score: number;
    maxScore: number;
  }>;
  aiFeedback?: Record<string, unknown> | null;
  attemptSteps?: SessionAttemptStep[];
};

export type UserProfile = {
  id: string;
  fullName: string;
  email: string;
  password: string;
  createdAt: string;
  history: SessionHistoryEntry[];
  role: UserRole;
  isDeveloper?: boolean;
  favoriteCaseSlugs: string[];
  weeklyGoal: number;
};

type RegisterPayload = {
  fullName: string;
  email: string;
  password: string;
};

type LoginPayload = {
  email: string;
  password: string;
};

type AuthResult = {
  ok: boolean;
  message?: string;
  route?: "/panel" | "/admin";
};

type AppSessionContextValue = {
  loading: boolean;
  backendMode: BackendMode;
  currentUser: UserProfile | null;
  allUsers: UserProfile[];
  appSettings: AppSettings;
  register: (payload: RegisterPayload) => Promise<AuthResult>;
  login: (payload: LoginPayload) => Promise<AuthResult>;
  continueAsDeveloper: () => Promise<"/panel">;
  continueAsAdmin: () => Promise<"/admin">;
  logout: () => Promise<void>;
  saveSession: (entry: SessionHistoryEntry) => Promise<{ remoteId?: string | null }>;
  toggleFavoriteCase: (caseSlug: string) => Promise<void>;
  setWeeklyGoal: (goal: number) => Promise<void>;
  toggleAppSetting: (key: keyof AppSettings) => Promise<void>;
  clearUserHistory: (userId: string) => Promise<void>;
  removeUser: (userId: string) => Promise<void>;
};

const STORAGE_KEY = "skillcase-app-session";

const defaultSettings: AppSettings = {
  maintenanceMode: false,
  registrationOpen: true,
  insightsPanelEnabled: true,
};

const AppSessionContext = createContext<AppSessionContextValue | null>(null);

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function getRouteForRole(role: UserRole): "/panel" | "/admin" {
  return role === "admin" ? "/admin" : "/panel";
}

function mapAttemptRecord(record: SupabaseScenarioAttemptRecord): SessionHistoryEntry {
  return {
    id: record.id,
    scenarioId: record.scenario_id,
    scenarioVersionId: record.scenario_version_id,
    caseSlug: record.case_slug,
    caseTitle: record.case_title,
    profession: record.profession,
    percentage: record.percentage,
    totalScore: record.total_score,
    maxScore: record.max_score,
    summaryTone: record.summary_tone,
    competencyScores: record.competency_scores,
    aiFeedback: record.ai_feedback,
    completedAt: record.completed_at,
  };
}

function createLocalProfile({
  id,
  fullName,
  email,
  password,
  role = "member",
  isDeveloper,
}: {
  id: string;
  fullName: string;
  email: string;
  password: string;
  role?: UserRole;
  isDeveloper?: boolean;
}): UserProfile {
  return {
    id,
    fullName,
    email,
    password,
    createdAt: new Date().toISOString(),
    history: [],
    role,
    isDeveloper,
    favoriteCaseSlugs: [],
    weeklyGoal: 4,
  };
}

function normalizeUserProfile(user: Partial<UserProfile> & Pick<UserProfile, "id" | "email">): UserProfile {
  return {
    id: user.id,
    fullName: user.fullName ?? user.email.split("@")[0] ?? "Skillcase Kullanıcısı",
    email: user.email,
    password: user.password ?? "",
    createdAt: user.createdAt ?? new Date().toISOString(),
    history: Array.isArray(user.history) ? user.history : [],
    role: user.role ?? "member",
    isDeveloper: user.isDeveloper,
    favoriteCaseSlugs: Array.isArray(user.favoriteCaseSlugs) ? user.favoriteCaseSlugs : [],
    weeklyGoal: typeof user.weeklyGoal === "number" ? user.weeklyGoal : 4,
  };
}

async function syncSessionToSupabase(entry: SessionHistoryEntry) {
  if (!supabase || !process.env.EXPO_PUBLIC_SUPABASE_URL) {
    return { remoteId: null };
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    return { remoteId: null };
  }

  const response = await fetch(`${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/session-sync`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify(entry),
  });

  if (!response.ok) {
    throw new Error("Session sync failed");
  }

  const result = (await response.json()) as { ok?: boolean; attemptId?: string | null };
  return { remoteId: result.attemptId ?? null };
}

async function fetchSupabaseProfile(userId: string) {
  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, role, weekly_goal, favorite_case_slugs, created_at")
    .eq("id", userId)
    .maybeSingle<SupabaseProfileRecord>();

  if (error) {
    return null;
  }

  return data;
}

async function fetchSupabaseAttempts(userId: string) {
  if (!supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from("scenario_attempts")
    .select(
      "id, scenario_id, scenario_version_id, case_slug, case_title, profession, percentage, total_score, max_score, summary_tone, competency_scores, ai_feedback, completed_at",
    )
    .eq("user_id", userId)
    .order("completed_at", { ascending: false })
    .returns<SupabaseScenarioAttemptRecord[]>();

  if (error || !data) {
    return [];
  }

  return data.map(mapAttemptRecord);
}

async function upsertSupabaseProfile(profile: UserProfile) {
  if (!supabase || profile.role === "developer") {
    return;
  }

  await supabase.from("profiles").upsert({
    id: profile.id,
    full_name: profile.fullName,
    role: profile.role === "admin" ? "admin" : "member",
    weekly_goal: profile.weeklyGoal,
    favorite_case_slugs: profile.favoriteCaseSlugs,
  });
}

export function AppSessionProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [appSettings, setAppSettings] = useState<AppSettings>(defaultSettings);
  const backendMode = getBackendMode();

  const persist = async (
    nextUsers: UserProfile[],
    nextCurrentUserId: string | null,
    nextSettings: AppSettings = appSettings,
  ) => {
    const payload: StoredState = {
      users: nextUsers,
      currentUserId: nextCurrentUserId,
      appSettings: nextSettings,
    };

    setUsers(nextUsers);
    setCurrentUserId(nextCurrentUserId);
    setAppSettings(nextSettings);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  };

  const ensureSupabaseUser = async (payload: {
    id: string;
    email: string;
    fullName?: string;
    password?: string;
  }) => {
    const normalizedEmail = normalizeEmail(payload.email);
    const existingUser = users.find((user) => normalizeEmail(user.email) === normalizedEmail);
    const remoteProfile = await fetchSupabaseProfile(payload.id);
    const remoteHistory = await fetchSupabaseAttempts(payload.id);
    const resolvedRole: UserRole = remoteProfile?.role === "admin" ? "admin" : "member";

    if (existingUser) {
      const nextUsers = users.map((user) =>
        normalizeEmail(user.email) === normalizedEmail
          ? {
              ...user,
              id: payload.id,
              fullName: remoteProfile?.full_name ?? payload.fullName ?? user.fullName,
              role: resolvedRole,
              history: remoteHistory.length > 0 ? remoteHistory : user.history,
              weeklyGoal: remoteProfile?.weekly_goal ?? user.weeklyGoal,
              favoriteCaseSlugs: remoteProfile?.favorite_case_slugs ?? user.favoriteCaseSlugs,
            }
          : user,
      );

      await persist(nextUsers, payload.id);
      return nextUsers.find((user) => user.id === payload.id) ?? existingUser;
    }

    const newUser: UserProfile = {
      ...createLocalProfile({
        id: payload.id,
        fullName: remoteProfile?.full_name ?? payload.fullName ?? payload.email.split("@")[0],
        email: normalizedEmail,
        password: payload.password ?? "",
        role: resolvedRole,
      }),
      history: remoteHistory,
      weeklyGoal: remoteProfile?.weekly_goal ?? 4,
      favoriteCaseSlugs: remoteProfile?.favorite_case_slugs ?? [],
      createdAt: remoteProfile?.created_at ?? new Date().toISOString(),
    };

    await upsertSupabaseProfile(newUser);

    const nextUsers = [...users, newUser];
    await persist(nextUsers, newUser.id);
    return newUser;
  };

  useEffect(() => {
    async function hydrate() {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        const parsed = raw ? (JSON.parse(raw) as StoredState) : null;
        const normalizedStoredUsers = (parsed?.users ?? []).map((user) =>
          normalizeUserProfile(user as Partial<UserProfile> & Pick<UserProfile, "id" | "email">),
        );

        setUsers(normalizedStoredUsers);
        setCurrentUserId(parsed?.currentUserId ?? null);
        setAppSettings(parsed?.appSettings ?? defaultSettings);

        if (backendMode === "supabase" && supabase) {
          const {
            data: { session },
          } = await supabase.auth.getSession();

          if (session?.user) {
            const fullName =
              (session.user.user_metadata?.full_name as string | undefined) ??
              (session.user.email?.split("@")[0] ?? "Skillcase Kullanıcısı");
            const normalizedEmail = normalizeEmail(session.user.email ?? "");
            const initialUsers = normalizedStoredUsers;
            const remoteProfile = await fetchSupabaseProfile(session.user.id);
            const remoteHistory = await fetchSupabaseAttempts(session.user.id);
            const resolvedRole: UserRole = remoteProfile?.role === "admin" ? "admin" : "member";

            const existingUser = initialUsers.find((user) => normalizeEmail(user.email) === normalizedEmail);

            const nextUsers = existingUser
              ? initialUsers.map((user) =>
                  normalizeEmail(user.email) === normalizedEmail
                    ? {
                        ...user,
                        id: session.user.id,
                        fullName: remoteProfile?.full_name ?? fullName,
                        role: resolvedRole,
                        history: remoteHistory.length > 0 ? remoteHistory : user.history,
                        weeklyGoal: remoteProfile?.weekly_goal ?? user.weeklyGoal,
                        favoriteCaseSlugs: remoteProfile?.favorite_case_slugs ?? user.favoriteCaseSlugs,
                      }
                    : user,
                )
              : [
                  ...initialUsers,
                  {
                    ...createLocalProfile({
                      id: session.user.id,
                      fullName: remoteProfile?.full_name ?? fullName,
                      email: normalizedEmail,
                      password: "",
                      role: resolvedRole,
                    }),
                    history: remoteHistory,
                    weeklyGoal: remoteProfile?.weekly_goal ?? 4,
                    favoriteCaseSlugs: remoteProfile?.favorite_case_slugs ?? [],
                    createdAt: remoteProfile?.created_at ?? new Date().toISOString(),
                  },
                ];

            const currentProfile =
              nextUsers.find((user) => user.id === session.user.id) ??
              createLocalProfile({
                id: session.user.id,
                fullName,
                email: normalizedEmail,
                password: "",
                role: resolvedRole,
              });

            await upsertSupabaseProfile(currentProfile);

            await AsyncStorage.setItem(
              STORAGE_KEY,
              JSON.stringify({
                users: nextUsers,
                currentUserId: session.user.id,
                appSettings: parsed?.appSettings ?? defaultSettings,
              }),
            );

            setUsers(nextUsers);
            setCurrentUserId(session.user.id);
          }
        }
      } finally {
        setLoading(false);
      }
    }

    hydrate();
  }, [backendMode]);

  const currentUser = useMemo(
    () => users.find((user) => user.id === currentUserId) ?? null,
    [currentUserId, users],
  );

  const register = async ({ fullName, email, password }: RegisterPayload): Promise<AuthResult> => {
    const trimmedName = fullName.trim();
    const normalizedEmail = normalizeEmail(email);
    const trimmedPassword = password.trim();

    if (!appSettings.registrationOpen) {
      return { ok: false, message: "Yeni kayıtlar şu anda kapalı." };
    }

    if (!trimmedName || !normalizedEmail || !trimmedPassword) {
      return { ok: false, message: "Tüm alanları doldurman gerekiyor." };
    }

    if (backendMode === "supabase" && supabase) {
      const { error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password: trimmedPassword,
        options: {
          data: {
            full_name: trimmedName,
          },
        },
      });

      if (error) {
        return { ok: false, message: error.message };
      }

      const loginResult = await login({ email: normalizedEmail, password: trimmedPassword });
      if (!loginResult.ok) {
        return {
          ok: false,
          message:
            "Hesap oluşturuldu. Eğer e-posta doğrulaması açıksa önce hesabını doğrulayıp tekrar giriş yapman gerekebilir.",
        };
      }

      return loginResult;
    }

    const exists = users.some((user) => normalizeEmail(user.email) === normalizedEmail);
    if (exists) {
      return { ok: false, message: "Bu e-posta ile daha önce hesap oluşturulmuş." };
    }

    const newUser = createLocalProfile({
      id: `user-${Date.now()}`,
      fullName: trimmedName,
      email: normalizedEmail,
      password: trimmedPassword,
    });

    const nextUsers = [...users, newUser];
    await persist(nextUsers, newUser.id);
    return { ok: true, route: "/panel" };
  };

  const login = async ({ email, password }: LoginPayload): Promise<AuthResult> => {
    const normalizedEmail = normalizeEmail(email);
    const trimmedPassword = password.trim();

    if (backendMode === "supabase" && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password: trimmedPassword,
      });

      if (error || !data.user) {
        return { ok: false, message: error?.message ?? "Giriş doğrulanamadı." };
      }

      const ensuredUser = await ensureSupabaseUser({
        id: data.user.id,
        email: normalizedEmail,
        fullName:
          (data.user.user_metadata?.full_name as string | undefined) ??
          normalizedEmail.split("@")[0],
      });

      return { ok: true, route: getRouteForRole(ensuredUser.role) };
    }

    const user = users.find(
      (entry) => normalizeEmail(entry.email) === normalizedEmail && entry.password === trimmedPassword,
    );

    if (!user) {
      return { ok: false, message: "E-posta veya şifre eşleşmedi." };
    }

    await persist(users, user.id);
    return { ok: true, route: getRouteForRole(user.role) };
  };

  const continueAsDeveloper = async (): Promise<"/panel"> => {
    const existingDeveloper = users.find((user) => user.role === "developer");

    if (existingDeveloper) {
      await persist(users, existingDeveloper.id);
      return "/panel";
    }

    const developerUser = createLocalProfile({
      id: "developer-preview-user",
      fullName: "Geliştirme Modu",
      email: "dev@skillcase.local",
      password: "dev-mode",
      role: "developer",
      isDeveloper: true,
    });

    const nextUsers = [...users, developerUser];
    await persist(nextUsers, developerUser.id);
    return "/panel";
  };

  const continueAsAdmin = async (): Promise<"/admin"> => {
    const existingAdmin = users.find((user) => user.role === "admin");

    if (existingAdmin) {
      await persist(users, existingAdmin.id);
      return "/admin";
    }

    const adminUser = createLocalProfile({
      id: "admin-control-user",
      fullName: "Skillcase Admin",
      email: "admin@skillcase.local",
      password: "admin-mode",
      role: "admin",
    });

    const nextUsers = [...users, adminUser];
    await persist(nextUsers, adminUser.id);
    return "/admin";
  };

  const logout = async () => {
    if (backendMode === "supabase" && supabase && currentUser?.role !== "developer") {
      await supabase.auth.signOut();
    }

    await persist(users, null);
  };

  const saveSession = async (entry: SessionHistoryEntry) => {
    if (!currentUser || currentUser.role === "admin") {
      return { remoteId: null };
    }

    const nextUsers = users.map((user) =>
      user.id === currentUser.id
        ? {
            ...user,
            history: [entry, ...user.history],
          }
        : user,
    );

    await persist(nextUsers, currentUser.id);

    if (backendMode === "supabase" && currentUser.role === "member") {
      try {
        return await syncSessionToSupabase(entry);
      } catch {
        return { remoteId: null };
      }
    }

    return { remoteId: null };
  };

  const toggleFavoriteCase = async (caseSlug: string) => {
    if (!currentUser) {
      return;
    }

    const nextUsers = users.map((user) =>
      user.id === currentUser.id
        ? {
            ...user,
            favoriteCaseSlugs: user.favoriteCaseSlugs.includes(caseSlug)
              ? user.favoriteCaseSlugs.filter((item) => item !== caseSlug)
              : [caseSlug, ...user.favoriteCaseSlugs],
          }
        : user,
    );

    await persist(nextUsers, currentUser.id);

    const updatedUser = nextUsers.find((user) => user.id === currentUser.id);
    if (backendMode === "supabase" && updatedUser) {
      await upsertSupabaseProfile(updatedUser);
    }
  };

  const setWeeklyGoal = async (goal: number) => {
    if (!currentUser) {
      return;
    }

    const clampedGoal = Math.max(1, Math.min(12, goal));
    const nextUsers = users.map((user) =>
      user.id === currentUser.id
        ? {
            ...user,
            weeklyGoal: clampedGoal,
          }
        : user,
    );

    await persist(nextUsers, currentUser.id);

    const updatedUser = nextUsers.find((user) => user.id === currentUser.id);
    if (backendMode === "supabase" && updatedUser) {
      await upsertSupabaseProfile(updatedUser);
    }
  };

  const toggleAppSetting = async (key: keyof AppSettings) => {
    const nextSettings = {
      ...appSettings,
      [key]: !appSettings[key],
    };

    await persist(users, currentUserId, nextSettings);
  };

  const clearUserHistory = async (userId: string) => {
    const nextUsers = users.map((user) =>
      user.id === userId
        ? {
            ...user,
            history: [],
          }
        : user,
    );

    await persist(nextUsers, currentUserId);
  };

  const removeUser = async (userId: string) => {
    if (userId === currentUserId) {
      return;
    }

    const nextUsers = users.filter((user) => user.id !== userId);
    await persist(nextUsers, currentUserId);
  };

  const value: AppSessionContextValue = {
    loading,
    backendMode,
    currentUser,
    allUsers: users,
    appSettings,
    register,
    login,
    continueAsDeveloper,
    continueAsAdmin,
    logout,
    saveSession,
    toggleFavoriteCase,
    setWeeklyGoal,
    toggleAppSetting,
    clearUserHistory,
    removeUser,
  };

  return <AppSessionContext.Provider value={value}>{children}</AppSessionContext.Provider>;
}

export function useAppSession() {
  const context = useContext(AppSessionContext);
  if (!context) {
    throw new Error("useAppSession must be used inside AppSessionProvider");
  }

  return context;
}
