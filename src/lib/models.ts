import mongoose, { Schema, Document, Model } from "mongoose";

// ─────────────────────────────────────────────────────────────
// Safe model getter — prevents "Cannot overwrite model" errors
// in Next.js App Router where modules can be re-evaluated
// ─────────────────────────────────────────────────────────────
function getModel<T extends Document>(
  name: string,
  schema: Schema<T>
): Model<T> {
  return (mongoose.models[name] as Model<T>) || mongoose.model<T>(name, schema);
}

// ─── User ─────────────────────────────────────────────────────
export interface IUserDoc extends Document {
  clerkId: string;
  name: string;
  email: string;
  role: "user" | "admin";
}

const UserSchema = new Schema<IUserDoc>(
  {
    clerkId: { type: String, required: true, unique: true },
    name:    { type: String, required: true },
    email:   { type: String, required: true, unique: true },
    role:    { type: String, enum: ["user", "admin"], default: "user" },
  },
  { timestamps: true }
);

export const User = getModel<IUserDoc>("User", UserSchema);

// ─── Rumor ────────────────────────────────────────────────────
const VerificationSourceSchema = new Schema(
  { title: { type: String }, url: { type: String } },
  { _id: false }
);

export interface IRumorDoc extends Document {
  authorClerkId: string;
  authorName?: string;        // ← was missing, caused silent create failures
  title: string;
  description: string;
  category: string;
  location?: string;
  mentionedName?: string;
  isAnonymous: boolean;
  aiSuggestedTag: string | null;
  credibilityScore?: number | null;
  credibilityVerdict?: string | null;
  reasoning?: string | null;
  redFlags?: string[];
  supportingFactors?: string[];
  recommendedAction?: string | null;
  riskScore: number;
  aiConfidence: number;
  publicTag: string | null;
  moderatorNote?: string;
  verificationSources: { title: string; url: string }[];
  reviewedBy?: string;
  reviewedAt?: Date;
  views: number;
  pollVotes: number;
  responseCount: number;
  heatScore: number;
  createdAt: Date;
  updatedAt: Date;
}

const RumorSchema = new Schema<IRumorDoc>(
  {
    authorClerkId: { type: String, required: true, select: false },
    authorName:    { type: String, default: null },
    title:         { type: String, required: true, maxlength: 200 },
    description:   { type: String, required: true, maxlength: 2000 },
    category: {
      type: String,
      required: true,
      enum: [
        "Academic","Housing","Administration","Faculty",
        "Student Life","Sports","Finance","Other",
      ],
    },
    location:       { type: String, default: null },
    mentionedName:  { type: String, default: null },
    isAnonymous:    { type: Boolean, default: false },
    aiSuggestedTag: { type: String, default: null },
    riskScore:      { type: Number, default: 0, min: 0, max: 100 },
    aiConfidence:       { type: Number, default: 0, min: 0, max: 1 },
    credibilityScore:   { type: Number, default: null },
    credibilityVerdict: { type: String, default: null },
    reasoning:          { type: String, default: null },
    redFlags:           { type: [String], default: [] },
    supportingFactors:  { type: [String], default: [] },
    recommendedAction:  { type: String, default: null },
    publicTag:      { type: String, default: null },
    moderatorNote:  { type: String, default: null },
    verificationSources: { type: [VerificationSourceSchema], default: [] },
    reviewedBy:  { type: String, default: null },
    reviewedAt:  { type: Date,   default: null },
    views:         { type: Number, default: 0 },
    pollVotes:     { type: Number, default: 0 },
    responseCount: { type: Number, default: 0 },
    heatScore:     { type: Number, default: 0 },
  },
  { timestamps: true }
);

RumorSchema.index({ heatScore: -1 });
RumorSchema.index({ category: 1 });
RumorSchema.index({ publicTag: 1 });
RumorSchema.index({ createdAt: -1 });

export const Rumor = getModel<IRumorDoc>("Rumor", RumorSchema);

// ─── Response ────────────────────────────────────────────────
export interface IResponseDoc extends Document {
  rumorId: mongoose.Types.ObjectId;
  responderClerkId: string;
  responderName: string;
  responseText: string;
  isOfficialVictimResponse: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ResponseSchema = new Schema<IResponseDoc>(
  {
    rumorId:          { type: Schema.Types.ObjectId, ref: "Rumor", required: true },
    responderClerkId: { type: String, required: true },
    responderName:    { type: String, required: true },
    responseText:     { type: String, required: true, maxlength: 2000 },
    isOfficialVictimResponse: { type: Boolean, default: false },
  },
  { timestamps: true }
);

ResponseSchema.index({ rumorId: 1, createdAt: -1 });

export const RumorResponse = getModel<IResponseDoc>("RumorResponse", ResponseSchema);

// ─── Poll Vote ───────────────────────────────────────────────
export interface IPollVoteDoc extends Document {
  rumorId: mongoose.Types.ObjectId;
  voterClerkId: string;
  vote: "true" | "false" | "unsure";
  createdAt: Date;
}

const PollVoteSchema = new Schema<IPollVoteDoc>(
  {
    rumorId:      { type: Schema.Types.ObjectId, ref: "Rumor", required: true },
    voterClerkId: { type: String, required: true },
    vote:         { type: String, enum: ["true", "false", "unsure"], required: true },
  },
  { timestamps: true }
);

// Unique compound index — enforces one vote per user per rumor
PollVoteSchema.index({ rumorId: 1, voterClerkId: 1 }, { unique: true });

export const PollVote = getModel<IPollVoteDoc>("PollVote", PollVoteSchema);