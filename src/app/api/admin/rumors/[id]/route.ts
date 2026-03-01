import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/mongodb";
import { Rumor } from "@/lib/models";

async function requireAdmin() {
  const { userId } = auth();
  if (!userId) return null;
  const user = await currentUser();
  return user?.publicMetadata?.role === "admin" ? userId : null;
}

// PATCH /api/admin/rumors/[id]
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const adminId = await requireAdmin();
  if (!adminId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await connectDB();
  const { publicTag, moderatorNote, verificationSources } = await req.json();

  const rumor = await Rumor.findByIdAndUpdate(
    params.id,
    { publicTag: publicTag ?? null, moderatorNote, verificationSources, reviewedBy: adminId, reviewedAt: new Date() },
    { new: true }
  ).lean();

  if (!rumor) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ rumor });
}
