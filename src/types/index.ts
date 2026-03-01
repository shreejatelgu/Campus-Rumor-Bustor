// ─── Enums ───────────────────────────────────────────────────
export type RumorCategory =
  | "Academic"
  | "Housing"
  | "Administration"
  | "Faculty"
  | "Student Life"
  | "Sports"
  | "Finance"
  | "Other";

export type PublicTag =
  | "Under Investigation"
  | "Verified"
  | "False"
  | "Misleading"
  | "Removed"
  | null;

export type PollVoteValue = "true" | "false" | "unsure";
export type UserRole = "user" | "admin";

// ─── AI Analysis (expanded) ───────────────────────────────────
export type CredibilityVerdict =
  | "Likely True"
  | "Possibly True"
  | "Unverifiable"
  | "Possibly False"
  | "Likely False";

export interface AiAnalysis {
  // Core fields (always present)
  aiSuggestedTag:  Exclude<PublicTag, null>;
  riskScore:       number;   // 0–100  — how harmful if true
  aiConfidence:    number;   // 0–1    — model confidence in its own analysis

  // Extended fields from Claude (present after AI analysis)
  credibilityScore?:   number;          // 0–100  — probability the rumor is true
  credibilityVerdict?: CredibilityVerdict;
  reasoning?:          string;          // 2–3 sentence plain-English explanation
  redFlags?:           string[];        // specific concerns the model spotted
  supportingFactors?:  string[];        // factors that lend credibility
  recommendedAction?:  string;          // editorial recommendation
}

// ─── DB Models ───────────────────────────────────────────────
export interface IUser {
  _id: string;
  clerkId: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface IVerificationSource {
  title: string;
  url: string;
}

export interface IRumor {
  _id: string;
  title: string;
  description: string;
  category: RumorCategory;
  location?: string;
  mentionedName?: string;
  isAnonymous: boolean;
  authorName?: string;

  // AI tagging
  aiSuggestedTag:      PublicTag;
  riskScore:           number;
  aiConfidence:        number;
  credibilityScore?:   number;
  credibilityVerdict?: CredibilityVerdict;
  reasoning?:          string;
  redFlags?:           string[];
  supportingFactors?:  string[];
  recommendedAction?:  string;

  // Admin moderation
  publicTag:             PublicTag;
  moderatorNote?:        string;
  verificationSources:   IVerificationSource[];
  reviewedBy?:           string;
  reviewedAt?:           string;

  // Engagement
  views:         number;
  pollVotes:     number;
  responseCount: number;
  heatScore:     number;

  createdAt: string;
  updatedAt: string;
}

export interface IRumorAdmin extends IRumor {
  authorClerkId: string;
}

export interface IResponse {
  _id: string;
  rumorId: string;
  responderClerkId: string;
  responderName: string;
  responseText: string;
  isOfficialVictimResponse: boolean;
  createdAt: string;
}

export interface IPollVote {
  _id: string;
  rumorId: string;
  voterClerkId: string;
  vote: PollVoteValue;
  createdAt: string;
}

// ─── API Payloads ────────────────────────────────────────────
export interface CreateRumorPayload {
  title: string;
  description: string;
  category: RumorCategory;
  location?: string;
  mentionedName?: string;
  isAnonymous: boolean;
}

export interface AdminUpdateRumorPayload {
  publicTag?: PublicTag;
  moderatorNote?: string;
  verificationSources?: IVerificationSource[];
}

export interface CreateResponsePayload {
  responseText: string;
}

export interface CastVotePayload {
  vote: PollVoteValue;
}

// ─── API Responses ───────────────────────────────────────────
export interface PaginatedRumors {
  rumors: IRumor[];
  total: number;
  page: number;
}

export interface PollResults {
  results: { _id: PollVoteValue; count: number }[];
  total: number;
}

export interface CategoryHeat {
  category: RumorCategory;
  heat: number;
  count: number;
}

export interface AdminStats {
  total: number;
  pendingReview: number;
  highRisk: number;
  byTag: { _id: PublicTag; count: number }[];
}