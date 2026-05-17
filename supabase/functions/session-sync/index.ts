import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { corsHeaders } from "../_shared/cors.ts";

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

    const authHeader = request.headers.get("Authorization");
    if (!authHeader) {
      return Response.json({ error: "Authorization gerekli." }, { status: 401, headers: corsHeaders });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
      global: {
        headers: {
          Authorization: authHeader,
        },
      },
    });

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return Response.json({ error: "Kullanıcı doğrulanamadı." }, { status: 401, headers: corsHeaders });
    }

    const body = await request.json();
    const {
      scenarioId,
      scenarioVersionId,
      caseSlug,
      caseTitle,
      profession,
      percentage,
      totalScore,
      maxScore,
      summaryTone,
      competencyScores,
      aiFeedback,
      attemptSteps,
      completedAt,
    } = body;

    const { data: insertedAttempt, error: attemptError } = await supabase
      .from("scenario_attempts")
      .insert({
        user_id: user.id,
        scenario_id: scenarioId ?? null,
        scenario_version_id: scenarioVersionId ?? null,
        case_slug: caseSlug,
        case_title: caseTitle,
        profession,
        percentage,
        total_score: totalScore,
        max_score: maxScore,
        summary_tone: summaryTone,
        competency_scores: competencyScores,
        ai_feedback: aiFeedback ?? null,
        completed_at: completedAt,
      })
      .select("id")
      .single<{ id: string }>();

    if (attemptError || !insertedAttempt) {
      return Response.json({ error: attemptError?.message ?? "Attempt kaydı oluşturulamadı." }, { status: 400, headers: corsHeaders });
    }

    if (Array.isArray(attemptSteps) && attemptSteps.length > 0) {
      const normalizedSteps = attemptSteps.map((step) => ({
        attempt_id: insertedAttempt.id,
        step_id: step.stepId,
        step_type: step.stepType,
        selected_option_id: step.selectedOptionId ?? null,
        free_text: step.freeText ?? null,
        score_delta: step.scoreDelta ?? 0,
      }));

      const { error: stepError } = await supabase.from("attempt_steps").insert(normalizedSteps);
      if (stepError) {
        return Response.json({ error: stepError.message }, { status: 400, headers: corsHeaders });
      }
    }

    return Response.json({ ok: true, attemptId: insertedAttempt.id }, { headers: corsHeaders });
  } catch (error) {
    return Response.json(
      {
        error: error instanceof Error ? error.message : "Bilinmeyen hata",
      },
      { status: 500, headers: corsHeaders },
    );
  }
});
