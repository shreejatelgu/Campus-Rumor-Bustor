import type { AiAnalysis, CredibilityVerdict, PublicTag } from "@/types";

interface ClaudeAnalysisResponse {
  aiSuggestedTag:      string;
  riskScore:           number;
  aiConfidence:        number;
  credibilityScore:    number;
  credibilityVerdict:  string;
  reasoning:           string;
  redFlags:            string[];
  supportingFactors:   string[];
  recommendedAction:   string;
}

const VALID_TAGS = ["Under Investigation", "Verified", "False", "Misleading"] as const;
const VALID_VERDICTS: CredibilityVerdict[] = [
  "Likely True", "Possibly True", "Unverifiable", "Possibly False", "Likely False",
];

export async function analyzeRumor(
  title:          string,
  description:    string,
  category?:      string,
  location?:      string,
  mentionedName?: string
): Promise<AiAnalysis> {
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      return await analyzeWithClaude(title, description, category, location, mentionedName);
    } catch (err) {
      console.error("[aiTagger] Claude analysis failed, falling back to keyword:", err);
    }
  } else {
    console.warn("[aiTagger] ANTHROPIC_API_KEY not set — using keyword fallback");
  }
  return keywordAnalysis(title, description);
}

async function analyzeWithClaude(
  title:          string,
  description:    string,
  category?:      string,
  location?:      string,
  mentionedName?: string
): Promise<AiAnalysis> {
  const prompt = `You are an expert investigative journalist and fact-checker.
Analyze the rumor below using a weighted evidence model.

REPORT DETAILS:
Title: ${title}
Category: ${category ?? "General"}
Location: ${location ?? "Not specified"}
Mentioned Person: ${mentionedName ?? "None"}
Description: ${description}

Step 1 — Calculate Credibility Score (0–100) using this weightage:
- Specificity        (+30 pts): Mentions specific times, dates, or room numbers?
- Direct Witness     (+20 pts): Reporter claims to have seen it vs "I heard"?
- Corroboration      (+20 pts): Story is internally consistent and logical?
- Evidence Mentioned (+30 pts): Report references existing photographic/physical proof?
- Deductions: Hearsay language (−20), Vague timelines (−20), Emotional/biased language (−15)

Step 2 — Assign Credibility Verdict:
- 85+:   Likely True
- 65–84: Possibly True
- 40–64: Unverifiable
- 20–39: Possibly False
- <20:   Likely False

Return ONLY a valid JSON object with no markdown, no preamble:
{
  "aiSuggestedTag": "Under Investigation" | "Verified" | "False" | "Misleading",
  "riskScore": <integer 0–100, severity if true>,
  "aiConfidence": <float 0.0–1.0, confidence in this analysis>,
  "credibilityScore": <integer 0–100>,
  "credibilityVerdict": "Likely True" | "Possibly True" | "Unverifiable" | "Possibly False" | "Likely False",
  "reasoning": "<2–3 sentence explanation>",
  "redFlags": ["<string>"],
  "supportingFactors": ["<string>"],
  "recommendedAction": "<one sentence for the editorial team>"
}`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type":      "application/json",
      "x-api-key":         process.env.ANTHROPIC_API_KEY!,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model:      "claude-sonnet-4-5",
      max_tokens: 800,
      messages:   [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Anthropic API ${response.status}: ${err}`);
  }

  const data = await response.json() as { content: { type: string; text: string }[] };
  const rawText  = data.content.filter(b => b.type === "text").map(b => b.text).join("").trim();
  const jsonText = rawText.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "").trim();
  const parsed   = JSON.parse(jsonText) as ClaudeAnalysisResponse;

  const aiSuggestedTag: Exclude<PublicTag, null> =
    (VALID_TAGS as readonly string[]).includes(parsed.aiSuggestedTag)
      ? (parsed.aiSuggestedTag as Exclude<PublicTag, null>)
      : "Under Investigation";

  const credibilityVerdict: CredibilityVerdict =
    VALID_VERDICTS.includes(parsed.credibilityVerdict as CredibilityVerdict)
      ? (parsed.credibilityVerdict as CredibilityVerdict)
      : "Unverifiable";

  return {
    aiSuggestedTag,
    riskScore:          Math.max(0, Math.min(100, Math.round(parsed.riskScore ?? 50))),
    aiConfidence:       Math.max(0, Math.min(1,   parsed.aiConfidence ?? 0.5)),
    credibilityScore:   Math.max(0, Math.min(100, Math.round(parsed.credibilityScore ?? 50))),
    credibilityVerdict,
    reasoning:          parsed.reasoning?.slice(0, 500)    ?? "",
    redFlags:           (parsed.redFlags         ?? []).slice(0, 4).map(String),
    supportingFactors:  (parsed.supportingFactors ?? []).slice(0, 3).map(String),
    recommendedAction:  parsed.recommendedAction?.slice(0, 200) ?? "",
  };
}

// ─── Keyword fallback ─────────────────────────────────────────
function keywordAnalysis(title: string, description: string): AiAnalysis {
  const fullText = `${title} ${description}`.toLowerCase();

  let credScore = 40;
  let riskScore = 10;
  const redFlags:   string[] = [];
  const boosters:   string[] = [];

  // Specificity boosters
  const specificityMarkers: RegExp[] = [
    /\bat \d{1,2}:\d{2}\b/,
    /\broom \d{2,4}\b/,
    /\bfloor \d\b/,
    /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/,
  ];
  specificityMarkers.forEach((re) => {
    if (re.test(fullText)) {
      credScore += 15;
      boosters.push("Contains specific environmental details");
    }
  });

  if (/\bi (saw|witnessed)\b/.test(fullText)) {
    credScore += 10;
    boosters.push("First-hand account language");
  }

  // Hearsay drainers
  const hearsayMarkers = ["i heard", "someone said", "apparently", "allegedly", "people are saying"];
  hearsayMarkers.forEach((word) => {
    if (fullText.includes(word)) {
      credScore -= 15;
      redFlags.push(`Hearsay marker: "${word}"`);
    }
  });

  if ((fullText.match(/!/g)?.length ?? 0) > 3) {
    credScore -= 10;
    redFlags.push("Excessive punctuation / high emotional tone");
  }

  // Risk keywords
  const highRiskWords = ["assault", "weapon", "drug", "theft", "arrest", "abuse", "harassment"];
  highRiskWords.forEach((word) => {
    if (fullText.includes(word)) riskScore += 25;
  });

  credScore = Math.max(5,   Math.min(95,  credScore));
  riskScore = Math.max(0,   Math.min(100, riskScore));

  const credibilityVerdict: CredibilityVerdict =
    credScore >= 85 ? "Likely True"
    : credScore >= 65 ? "Possibly True"
    : credScore >= 40 ? "Unverifiable"
    : credScore >= 20 ? "Possibly False"
    : "Likely False";

  return {
    aiSuggestedTag:      "Under Investigation",
    riskScore,
    aiConfidence:        0.4,
    credibilityScore:    credScore,
    credibilityVerdict,
    reasoning:           "Keyword-based analysis (AI unavailable). Confidence is low — awaiting human review.",
    redFlags:            redFlags.slice(0, 3),
    supportingFactors:   boosters.slice(0, 3),
    recommendedAction:   "Awaiting human moderator verification.",
  };
}

// ─── Heat score ───────────────────────────────────────────────
export function calculateHeatScore(rumor: {
  views:         number;
  pollVotes:     number;
  responseCount: number;
  createdAt:     Date | string;
}): number {
  const ageHours     = (Date.now() - new Date(rumor.createdAt).getTime()) / 3_600_000;
  const recencyBoost = Math.max(0, 20 * (1 - ageHours / 48));
  return parseFloat(
    (rumor.views * 0.1 + rumor.pollVotes * 0.5 + rumor.responseCount * 1.0 + recencyBoost).toFixed(2)
  );
}