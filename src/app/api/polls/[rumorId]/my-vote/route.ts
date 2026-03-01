import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/mongodb";
import { PollVote } from "@/lib/models";

// GET /api/polls/[rumorId]/my-vote
export async function GET(_req: NextRequest, { params }: { params: { rumorId: string } }) {
  const { userId } = auth();
  if (!userId) return NextResponse.json({ vote: null });

  await connectDB();
  const v = await PollVote.findOne({ rumorId: params.rumorId, voterClerkId: userId }).lean();
  return NextResponse.json({ vote: v?.vote ?? null });
}
