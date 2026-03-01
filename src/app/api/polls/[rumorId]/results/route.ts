import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { PollVote } from "@/lib/models";

// GET /api/polls/[rumorId]/results
export async function GET(_req: NextRequest, { params }: { params: { rumorId: string } }) {
  await connectDB();
  const results = await PollVote.aggregate([
    { $match: { rumorId: params.rumorId } },
    { $group: { _id: "$vote", count: { $sum: 1 } } },
  ]);
  const total = results.reduce((s, r) => s + r.count, 0);
  return NextResponse.json({ results, total });
}
