import { FeaturedCase } from "../data/mock";

type AnswerMap = Record<string, string>;

export type AttemptStepScore = {
  stepId: string;
  stepType: "choice" | "open";
  selectedOptionId?: string | null;
  freeText?: string | null;
  scoreDelta: number;
};

export type SessionReport = {
  totalScore: number;
  maxScore: number;
  percentage: number;
  summaryTone: string;
  strengths: string[];
  improvements: string[];
  criticalMisses: string[];
  nextFocus: string;
  competencyScores: Array<{
    label: string;
    score: number;
    maxScore: number;
  }>;
};

function scoreOpenAnswer(answer: string) {
  const trimmed = answer.trim();
  if (!trimmed) {
    return 0;
  }

  if (trimmed.length >= 180) {
    return 5;
  }

  if (trimmed.length >= 120) {
    return 4;
  }

  if (trimmed.length >= 70) {
    return 3;
  }

  if (trimmed.length >= 30) {
    return 2;
  }

  return 1;
}

export function buildAttemptSteps(item: FeaturedCase, answers: AnswerMap): AttemptStepScore[] {
  return item.sessionSteps.map((step) => {
    if (step.type === "choice") {
      const selected = step.options?.find((option) => option.label === answers[step.id]);
      return {
        stepId: step.id,
        stepType: "choice" as const,
        selectedOptionId: selected?.id ?? null,
        freeText: null,
        scoreDelta: selected?.score ?? 0,
      };
    }

    const freeText = answers[step.id] ?? "";
    return {
      stepId: step.id,
      stepType: "open" as const,
      selectedOptionId: null,
      freeText,
      scoreDelta: scoreOpenAnswer(freeText),
    };
  });
}

export function buildSessionReport(item: FeaturedCase, answers: AnswerMap): SessionReport {
  let totalScore = 0;
  let maxScore = 0;

  const competencyScores = item.degerlendirmeBasliklari.map((label) => ({
    label,
    score: 0,
    maxScore: 5,
  }));

  item.sessionSteps.forEach((step, index) => {
    maxScore += 5;

    if (step.type === "choice") {
      const selected = step.options?.find((option) => option.label === answers[step.id]);
      const stepScore = selected?.score ?? 0;
      totalScore += stepScore;
      competencyScores[index % competencyScores.length].score += stepScore;
      return;
    }

    const stepScore = scoreOpenAnswer(answers[step.id] ?? "");
    totalScore += stepScore;
    competencyScores[index % competencyScores.length].score += stepScore;
  });

  const percentage = maxScore ? Math.round((totalScore / maxScore) * 100) : 0;

  const strengths =
    percentage >= 75
      ? [
          "Önceliklendirme ve karar sıralaması güçlü görünüyor.",
          "Yanıtlarında profesyonel ton ve amaç netliği korunmuş.",
        ]
      : [
          "Temel vaka akışını takip edebildiğin görülüyor.",
          "Belirsizliği fark edip yanıt üretmeye çalışmışsın.",
        ];

  const improvements =
    percentage >= 75
      ? [
          "Bir sonraki aşamada daha kısa ama daha keskin iletişim varyasyonları deneyebilirsin.",
          "Açık yanıtlarında sayısal veya zamanlama odaklı detayları artırmak skoru yükseltir.",
        ]
      : [
          "Kritik karar anlarında gerekçeyi daha görünür kılmak gerekiyor.",
          "Açık yanıt bölümlerinde risk, zamanlama ve sonraki adım yapısını daha net kurmalısın.",
        ];

  const weakestCompetency = competencyScores
    .slice()
    .sort((a, b) => a.score / a.maxScore - b.score / b.maxScore)[0];

  const criticalMisses =
    percentage >= 80
      ? [
          "Temel çerçeve güçlü olsa da ikinci derece sonuçları daha erken adlandırmak performansı derinleştirir.",
          "Kararının etkisini bir sonraki paydaş üzerine nasıl yansıtacağını daha görünür kurabilirsin.",
        ]
      : percentage >= 60
        ? [
            "İlk karar mantığı kuruluyor ancak riskin neden şimdi kritikleştiği daha erken söylenmeli.",
            "Bazı yanıtlar savunulabilir olsa da öncelik sırası yeterince keskin görünmüyor.",
          ]
        : [
            "Kararlarının gerekçesi ile sahadaki risk düzeyi arasında daha net bir bağ kurulması gerekiyor.",
            "Belirsizlik anlarında veri, zaman ve paydaş etkisini aynı çerçevede toplamakta zorlanmış görünüyorsun.",
          ];

  const nextFocus = weakestCompetency?.label
    ? `${weakestCompetency.label} başlığında daha keskin tekrar önerilir. Bir sonraki vakada özellikle bu boyutu erken görünür kılmaya odaklan.`
    : "Bir sonraki vakada karar gerekçesi, zaman baskısı ve paydaş etkisini aynı çerçevede kurmaya odaklan.";

  const summaryTone =
    percentage >= 85 ? "Çok güçlü performans" : percentage >= 65 ? "Sağlam başlangıç" : "Gelişim alanı belirgin";

  return {
    totalScore,
    maxScore,
    percentage,
    summaryTone,
    strengths,
    improvements,
    criticalMisses,
    nextFocus,
    competencyScores,
  };
}
