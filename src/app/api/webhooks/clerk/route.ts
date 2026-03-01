import { NextRequest, NextResponse } from "next/server";
import { Webhook } from "svix";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/lib/models";

export async function POST(req: NextRequest) {
  const secret = process.env.CLERK_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "No webhook secret" }, { status: 500 });

  const svix_id = req.headers.get("svix-id");
  const svix_timestamp = req.headers.get("svix-timestamp");
  const svix_signature = req.headers.get("svix-signature");
  if (!svix_id || !svix_timestamp || !svix_signature) {
    return NextResponse.json({ error: "Missing svix headers" }, { status: 400 });
  }

  const body = await req.text();
  const wh = new Webhook(secret);

  let event: { type: string; data: Record<string, unknown> };
  try {
    event = wh.verify(body, { "svix-id": svix_id, "svix-timestamp": svix_timestamp, "svix-signature": svix_signature }) as typeof event;
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  await connectDB();
  const d = event.data as { id: string; email_addresses: { email_address: string }[]; first_name?: string; last_name?: string; public_metadata?: { role?: string } };
  const email = d.email_addresses?.[0]?.email_address ?? "";
  const name = `${d.first_name ?? ""} ${d.last_name ?? ""}`.trim() || email.split("@")[0];
  const role = (d.public_metadata?.role === "admin" ? "admin" : "user") as "user" | "admin";

  if (event.type === "user.created") {
    await User.create({ clerkId: d.id, name, email, role });
  } else if (event.type === "user.updated") {
    await User.findOneAndUpdate({ clerkId: d.id }, { name, email, role }, { upsert: true });
  } else if (event.type === "user.deleted") {
    await User.findOneAndDelete({ clerkId: d.id });
  }

  return NextResponse.json({ ok: true });
}
