import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/mongodb";
import { Rumor } from "@/lib/models";
import { analyzeRumor, calculateHeatScore } from "@/lib/aiTagger";

// ─────────────────────────────────────────────────────────────
// GET /api/rumors
// ─────────────────────────────────────────────────────────────
export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = req.nextUrl;
    const sort     = searchParams.get("sort") ?? "heat";
    const category = searchParams.get("category");
    const tag      = searchParams.get("tag");
    const search   = searchParams.get("search");
    const limit    = Math.min(parseInt(searchParams.get("limit") ?? "50"), 100);
    const page     = parseInt(searchParams.get("page") ?? "1");

    const query: Record<string, unknown> = { publicTag: { $ne: "Removed" } };
    if (category) query.category = category;
    if (tag === "null") query.publicTag = null;
    else if (tag) query.publicTag = tag;
    if (search) {
      query.$or = [
        { title:       { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const sortMap: Record<string, Record<string, 1 | -1>> = {
      heat:  { heatScore: -1 },
      new:   { createdAt: -1 },
      views: { views: -1 },
    };

    const [rumors, total] = await Promise.all([
      Rumor.find(query)
        .sort(sortMap[sort] ?? sortMap.heat)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Rumor.countDocuments(query),
    ]);

    const serialised = rumors.map((r) => ({
      ...r,
      _id:       r._id.toString(),
      createdAt: r.createdAt?.toString(),
      updatedAt: r.updatedAt?.toString(),
    }));

    return NextResponse.json({ rumors: serialised, total, page });
  } catch (err) {
    console.error("[GET /api/rumors]", err);
    return NextResponse.json({ error: "Failed to fetch rumors" }, { status: 500 });
  }
}

// ─────────────────────────────────────────────────────────────
// POST /api/rumors
//
// Phase 1 (blocking, ~50ms): save rumor with aiAnalysisPending=true
//                             → respond immediately to client
// Phase 2 (background):      call Claude, patch the document
//                             → client polls /api/rumors/:id for updates
// ─────────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const { userId } = auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user  = await currentUser();
    const email = user?.emailAddresses?.[0]?.emailAddress ?? "";

    const domain = process.env.ALLOWED_EMAIL_DOMAIN;
    if (domain && email && !email.endsWith(`@${domain}`)) {
      return NextResponse.json(
        { error: `Only @${domain} email addresses are allowed` },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { title, description, category, location, mentionedName, isAnonymous } = body;

    if (!title?.trim() || !description?.trim() || !category) {
      return NextResponse.json(
        { error: "Title, description and category are required" },
        { status: 400 }
      );
    }

    await connectDB();

    const authorName = isAnonymous
      ? "Anonymous"
      : (`${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim() || email.split("@")[0] || "Reporter");

    // ── Phase 1: Save immediately with pending flag ────────────
    const rumor = await Rumor.create({
      authorClerkId:       userId,
      authorName,
      title:               title.trim(),
      description:         description.trim(),
      category,
      location:            location?.trim()     || null,
      mentionedName:       mentionedName?.trim() || null,
      isAnonymous:         !!isAnonymous,
      // Placeholder values — will be updated by Phase 2
      aiSuggestedTag:      null,
      riskScore:           0,
      aiConfidence:        0,
      credibilityScore:    null,
      credibilityVerdict:  null,
      reasoning:           null,
      redFlags:            [],
      supportingFactors:   [],
      recommendedAction:   null,
      aiAnalysisPending:   true,
      publicTag:           null,
      verificationSources: [],
      views:         0,
      pollVotes:     0,
      responseCount: 0,
      heatScore:     0,
    });

    rumor.heatScore = calculateHeatScore(rumor);
    await rumor.save();

    const rumorId = rumor._id.toString();

    // ── Phase 2: Background AI analysis (non-blocking) ─────────
    void (async () => {
      try {
        const analysis = await analyzeRumor(
          title, description, category, location, mentionedName
        );

        await Rumor.findByIdAndUpdate(rumorId, {
          aiSuggestedTag:    analysis.aiSuggestedTag,
          riskScore:         analysis.riskScore,
          aiConfidence:      analysis.aiConfidence,
          credibilityScore:  analysis.credibilityScore   ?? null,
          credibilityVerdict:analysis.credibilityVerdict ?? null,
          reasoning:         analysis.reasoning          ?? null,
          redFlags:          analysis.redFlags           ?? [],
          supportingFactors: analysis.supportingFactors  ?? [],
          recommendedAction: analysis.recommendedAction  ?? null,
          aiAnalysisPending: false,
        });

        console.log(`[ai] ✅ Analysis complete for rumor ${rumorId}`);
      } catch (aiErr) {
        console.error(`[ai] ❌ Analysis failed for rumor ${rumorId}:`, aiErr);
        // Mark as failed so UI can show fallback instead of spinning forever
        await Rumor.findByIdAndUpdate(rumorId, {
          aiAnalysisPending: false,
          aiAnalysisFailed:  true,
        }).catch(() => {});
      }
    })();

    // ── Respond immediately — client gets the rumor right away ─
    return NextResponse.json(
      {
        rumor: {
          ...rumor.toObject(),
          _id:       rumorId,
          createdAt: rumor.createdAt.toString(),
          updatedAt: rumor.updatedAt.toString(),
        },
        aiAnalysisPending: true,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/rumors]", err);
    return NextResponse.json({ error: "Failed to create rumor" }, { status: 500 });
  }
}