import { corsHeaders } from "../_shared/cors.ts";

type AiDebrief = {
  summary: string;
  strengths: string[];
  missedRisks: string[];
  betterApproach: string;
  nextFocus: string;
};

function buildMockFeedback(body: {
  scenarioTitle?: string;
  profession?: string;
  competencyScores?: Array<{ label: string; score: number; maxScore: number }>;
  totalScore?: number;
}) {
  const weakest =
    body.competencyScores?.slice().sort((a, b) => a.score / a.maxScore - b.score / b.maxScore)[0]?.label ??
    "karar kalitesi";

  const feedback: AiDebrief = {
    summary: `${body.profession ?? "Uzmanlık alanı"} için ${body.scenarioTitle ?? "bu vaka"} oturumunda ana tablo okunmuş; ancak özellikle ${weakest} başlığında daha görünür ve savunulabilir bir yaklaşım bekleniyor.`,
    strengths: [
      "Yanıtlarında profesyonel ton korunmuş görünüyor.",
      "Kararları yalnızca yüzeyde bırakmadan bağlamla ilişkilendirme çabası var.",
    ],
    missedRisks: [
      "İkinci derece sonuçlar daha erken adlandırılabilirdi.",
      "Paydaş etkisi ile zaman baskısı aynı cümlede daha net bağlanabilirdi.",
    ],
    betterApproach:
      "Daha güçlü yaklaşım, ilk değerlendirmede riski yeniden çerçevelemek ve sonraki adımı açık gerekçe ile savunmaktır.",
    nextFocus: `${weakest} başlığını bir sonraki vakada erken görünür kılman önerilir.`,
  };

  return feedback;
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const body = (await request.json()) as {
      scenarioTitle?: string;
      profession?: string;
      briefing?: string;
      steps?: Array<{ title: string; type: string; answer?: string }>;
      competencyScores?: Array<{ label: string; score: number; maxScore: number }>;
      totalScore?: number;
      userOpenResponses?: string[];
    };

    const apiKey = Deno.env.get("OPENAI_API_KEY");

    if (!apiKey) {
      return Response.json(
        {
          feedback: buildMockFeedback(body),
          mode: "mock",
        },
        { headers: corsHeaders },
      );
    }

    const prompt = `
Sen Skillcase için profesyonel bir debrief asistansın.
Alan: ${body.profession ?? "Bilinmiyor"}
Vaka: ${body.scenarioTitle ?? "Bilinmiyor"}
Briefing: ${body.briefing ?? "Yok"}
Toplam skor: ${body.totalScore ?? 0}
Yetkinlik skorları: ${JSON.stringify(body.competencyScores ?? [], null, 2)}
Adımlar ve yanıtlar: ${JSON.stringify(body.steps ?? [], null, 2)}
Açık yanıtlar: ${JSON.stringify(body.userOpenResponses ?? [], null, 2)}

Sadece geçerli JSON döndür.
JSON şeması:
{
  "summary": "string",
  "strengths": ["string", "string"],
  "missedRisks": ["string", "string"],
  "betterApproach": "string",
  "nextFocus": "string"
}
`;

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-5-mini",
        input: prompt,
      }),
    });

    const result = await response.json();
    const rawText = result.output_text as string | undefined;

    if (!rawText) {
      return Response.json(
        {
          feedback: buildMockFeedback(body),
          mode: "mock",
        },
        { headers: corsHeaders },
      );
    }

    let parsed: AiDebrief | null = null;
    try {
      parsed = JSON.parse(rawText) as AiDebrief;
    } catch {
      parsed = buildMockFeedback(body);
    }

    return Response.json({ feedback: parsed, mode: "live" }, { headers: corsHeaders });
  } catch (error) {
    return Response.json(
      {
        error: error instanceof Error ? error.message : "Bilinmeyen hata",
      },
      { status: 500, headers: corsHeaders },
    );
  }
});
