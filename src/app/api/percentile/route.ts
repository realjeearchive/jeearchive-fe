import { NextResponse } from "next/server";
import { z } from "zod";

const Q = z.object({
  examType: z.enum(["MAIN", "ADVANCED"]),
  score: z.coerce.number().int().min(-100).max(400),
  category: z.enum(["General","General_PwD","General_EWS","General_EWS_PwD","OBC_NCL","OBC_NCL_PwD","SC","SC_PwD","ST","ST_PwD"]).default("General"),
  year: z.coerce.number().int().min(2019).max(2100).default(2025),
});

// Newton School's predictor expects categories without the underscore-PwD
// suffix split out; map ours to theirs.
function toUpstreamCategory(category: string): string {
  return category.replace(/_/g, " ");
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const origin = req.headers.get("referer") || "";
  if (!origin.startsWith(url.origin)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const parsed = Q.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid input" }, { status: 400 });
  }
  const { examType, score, category, year } = parsed.data;

  let upstreamUrl = "";
  let payload: Record<string, unknown> = {};

  if (examType === "ADVANCED") {
    upstreamUrl = "https://my.newtonschool.co/rank-predictor/api/predict-jee-advanced-rank/";
    payload = { category: toUpstreamCategory(category), jee_advanced_score: score };
  } else {
    upstreamUrl = "https://my.newtonschool.co/rank-predictor/api/predict-jee-main-marks-percentile/";
    payload = { jee_main_score: score, year, category: toUpstreamCategory(category) };
  }

  try {
    const res = await fetch(upstreamUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error(`Percentile upstream error (${res.status}):`, errorText);
      return NextResponse.json({ error: "Prediction unavailable right now." }, { status: 502 });
    }

    const data = await res.json();
    return NextResponse.json(data, { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
  } catch (error) {
    console.error("Percentile proxy error:", error);
    return NextResponse.json({ error: "Prediction unavailable right now." }, { status: 500 });
  }
}
