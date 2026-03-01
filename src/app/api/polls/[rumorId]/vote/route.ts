import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/mongodb";
import { PollVote, Rumor } from "@/lib/models";
import { calculateHeatScore } from "@/lib/aiTagger";

export async function POST(req: NextRequest, { params }: { params: { rumorId: string } }) {
  // 1. Authenticate via Clerk
  const { userId } = auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const { rumorId } = params;

    // 2. Fetch the Rumor
    const rumor = await Rumor.findById(rumorId);
    if (!rumor) {
      return NextResponse.json({ error: "Rumor not found" }, { status: 404 });
    }

    // 3. Logic for "Pending Review" vs Restricted Tags
    // Treat null/empty as "Pending Review" so voting remains open
    const currentTag = rumor.publicTag?.trim() || "Pending Review";
    const blockedTags = ["Under Investigation", "Removed"];

    if (blockedTags.includes(currentTag)) {
      return NextResponse.json(
        { error: `Voting is closed while status is: ${currentTag}` }, 
        { status: 400 }
      );
    }

    // 4. Prevent Double Voting
    // IMPORTANT: Since rumorId is now a String in the Schema, 
    // we query it directly as a string.
    const existing = await PollVote.findOne({ 
      rumorId: rumorId, 
      voterClerkId: userId 
    });

    if (existing) {
      return NextResponse.json({ error: "Already voted" }, { status: 409 });
    }

    // 5. Parse and Validate Vote
    const body = await req.json();
    const { vote } = body;

    if (!["true", "false", "unsure"].includes(vote)) {
      return NextResponse.json({ error: "Invalid vote value" }, { status: 400 });
    }

    // 6. Database Transaction (Save Vote & Update Rumor)
    // Create the vote document
    await PollVote.create({ 
      rumorId: rumorId, 
      voterClerkId: userId, 
      vote 
    });

    // Update the Rumor's aggregate count
    rumor.pollVotes = (rumor.pollVotes || 0) + 1;
    
    // Recalculate Virality Score
    if (typeof calculateHeatScore === "function") {
       rumor.heatScore = calculateHeatScore(rumor);
    }
    
    await rumor.save();

    return NextResponse.json({ ok: true });

  } catch (err: any) {
    console.error("VOTE_PROCESSING_ERROR:", err);
    return NextResponse.json(
      { error: "Database update failed", details: err.message }, 
      { status: 500 }
    );
  }
}