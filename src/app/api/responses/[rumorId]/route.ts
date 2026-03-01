import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/mongodb";
import { RumorResponse, Rumor } from "@/lib/models";
import { calculateHeatScore } from "@/lib/aiTagger";

// GET /api/responses/[rumorId]
export async function GET(_req: NextRequest, { params }: { params: { rumorId: string } }) {
  await connectDB();
  const responses = await RumorResponse.find({ rumorId: params.rumorId }).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ responses });
}

// POST /api/responses/[rumorId]
export async function POST(req: NextRequest, { params }: { params: { rumorId: string } }) {
  const { userId } = auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const rumor = await Rumor.findById(params.rumorId);
  if (!rumor) return NextResponse.json({ error: "Rumor not found" }, { status: 404 });

  const user = await currentUser();
  const responderName = user?.firstName
    ? `${user.firstName} ${user.lastName ?? ""}`.trim()
    : user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] ?? "Anonymous";

  const { responseText } = await req.json();
  if (!responseText?.trim()) return NextResponse.json({ error: "Response text required" }, { status: 400 });

  // Check if this user is the mentioned person
  const isOfficialVictimResponse =
    !!rumor.mentionedName &&
    responderName.toLowerCase().trim() === rumor.mentionedName.toLowerCase().trim();

  const response = await RumorResponse.create({
    rumorId: params.rumorId,
    responderClerkId: userId,
    responderName,
    responseText: responseText.trim(),
    isOfficialVictimResponse,
  });

  rumor.responseCount += 1;
  rumor.heatScore = calculateHeatScore(rumor);
  await rumor.save();

  return NextResponse.json({ response }, { status: 201 });
}
