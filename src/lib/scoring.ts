import { FeaturedCase } from "../data/mock";

type AnswerMap = Record<string, string>;

export type SessionReport = {
  totalScore: number;
  maxScore: number;
  percentage: number;
  summaryTone: string;
  strengths: string[];
  improvements: string[];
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

  const summaryTone =
    percentage >= 85 ? "Çok güçlü performans" : percentage >= 65 ? "Sağlam başlangıç" : "Gelişim alanı belirgin";

  return {
    totalScore,
    maxScore,
    percentage,
    summaryTone,
    strengths,
    improvements,
    competencyScores,
  };
}
