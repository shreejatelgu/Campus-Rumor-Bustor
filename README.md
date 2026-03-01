# 🗞️ Campus Rumor Buster

> **Truth · Accountability · Campus**  
> An AI-powered investigative journalism platform built for college campuses — where students file reports, Claude analyses credibility, and the community votes on truth.

---

## 📸 Screenshots

> *(Replace these placeholder paths with actual screenshots from your running app)*

| Dashboard | Rumor Detail | AI Analysis | Admin Panel |
|-----------|-------------|-------------|-------------|
| ![Dashboard](./screenshots/dashboard.png) | ![Detail](./screenshots/rumor-detail.png) | ![AI](./screenshots/ai-panel.png) | ![Admin](./screenshots/Admin.png) |

---

## 🧠 What Is This?

Campus Rumor Buster is a full-stack web application that lets students at a college submit rumors or reports anonymously or with attribution. Every report is automatically analysed by **Claude (claude-sonnet-4-5)** which returns:

- A **Credibility Score (0–100)** — probability the rumor is factually accurate
- A **Harm Risk Score (0–100)** — how dangerous the rumor is if true
- A **Credibility Verdict** — Likely True / Possibly True / Unverifiable / Possibly False / Likely False
- **Red Flags** — specific concerns spotted in the text
- **Supporting Factors** — what lends the report credibility
- An **Editorial Recommendation** — one sentence for the moderation team

Admins review reports and set a final public tag (Verified / False / Misleading / Removed). Community members can vote in a poll (True / False / Unsure) and post responses. If the person named in a report has an account, they can submit an **Official Response** which gets a ⚡ badge and is pinned at the top.

---

## ⚙️ Tech Stack — And Why Each Was Chosen

### Next.js 14 (App Router)
**Why:** Next.js App Router enables server components, which means the dashboard HTML arrives from the server already populated with data — no client-side waterfall, no blank page flash. The `Promise.all` pattern in the dashboard page runs authentication and the database query simultaneously, cutting ~200ms off every page load. File-based routing also means every API endpoint is colocated with the feature that uses it.

**Alternative considered:** Vite + Express. Rejected because it would require maintaining a separate API server, losing server component benefits, and handling SSR manually.

### TypeScript (Strict Mode)
**Why:** The project has ~35 files that pass data between server components, client components, API routes, and Mongoose models. Without TypeScript, a field rename in `models.ts` would silently break the admin panel, the AI panel, and the rumor card — and you wouldn't know until runtime. Strict mode catches `undefined` errors, missing fields on API responses, and wrong prop types at compile time. Every interface is defined once in `src/types/index.ts` and shared everywhere.

**Key example:** When we added `credibilityScore`, `credibilityVerdict`, `redFlags` and `supportingFactors` to the AI analysis, TypeScript immediately flagged every file that needed updating — 4 files caught automatically.

### MongoDB + Mongoose
**Why:** Campus rumors have variable structure — some have a mentioned person, some have a location, some have verification sources, some don't. A document database handles sparse fields naturally without nullable columns everywhere. Mongoose adds schema validation so malformed documents never reach the database. The `select: false` on `authorClerkId` means the reporter's identity is never accidentally leaked to the frontend.

**Indexing strategy:** Four indexes on the Rumor collection — `heatScore` (dashboard default sort), `category` (filter), `publicTag` (moderation filter), `createdAt` (newest sort). This keeps queries fast even with thousands of documents.

**Connection pooling:** A global cache (`global._mongooseCache`) reuses the MongoDB connection across API route invocations in Next.js. Without this, every API call would open a new connection, exhausting the Atlas free tier's 500 connection limit within minutes.

### Clerk (Authentication)
**Why:** Building auth from scratch means handling password hashing, session tokens, OAuth flows, email verification, and security patches forever. Clerk handles all of that plus provides a pre-built UI that was styled to match the dark newsroom aesthetic via the `appearance` prop. The `publicMetadata.role` field on Clerk users is how admin access is granted — no separate roles table needed.

**Domain restriction:** Clerk's allowlist feature restricts signups to `@indiraicem.ac.in` emails, ensuring only actual students can access the platform.

**LazyUserButton pattern:** Clerk's `UserButton` component requires the browser's `ClerkProvider` to be hydrated before it renders. On a server-rendered page, this caused a `ClerkProvider` error. The solution was `next/dynamic` with `ssr: false` — the component is completely skipped during server render and only loads in the browser after `requestIdleCallback` fires (when the browser is idle). This saved 240ms of main thread blocking on page load.

### Claude AI (claude-sonnet-4-5)
**Why:** Rule-based keyword matching (the original fallback) only catches surface patterns — it misses context, sarcasm, and compound claims. Claude reads the actual narrative and applies journalistic reasoning: is this internally consistent? Does the reporter claim direct witness? Are there specific verifiable details? This produces credibility scores that actually mean something.

**Two-phase architecture:** The AI call was originally blocking the API response — submit a rumor, wait 2-3 seconds for Claude, then get a response. This inflated LCP to 128 seconds. The fix was Phase 1 (save immediately, respond to client) and Phase 2 (run Claude in background, patch the document). The UI polls `/api/rumors/:id` every 2 seconds and shows an animated skeleton until the analysis arrives.

**Weighted scoring prompt:** The prompt instructs Claude to use a specific rubric — Specificity (+30pts), Direct Witness (+20pts), Corroboration (+20pts), Evidence Mentioned (+30pts), minus deductions for hearsay and emotional language. This makes scores consistent and explainable rather than a black box.

**Fallback:** If `ANTHROPIC_API_KEY` is not set, the system falls back to keyword analysis with a 0.4 confidence score. The app never crashes due to missing AI.

### Recharts
**Why:** The Hot Topics page needs a pie chart of rumors by category and a bar chart of heat scores. Recharts is React-native (no DOM manipulation), tree-shakeable, and has a straightforward API. The alternative (Chart.js) requires canvas manipulation and doesn't integrate as cleanly with React state.

---

## 🏗️ Architecture

```
┌────────────────────────────────────────────────────────────┐
│                        Browser                             │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │  Dashboard  │  │ Rumor Detail │  │   Submit Form    │   │
│  │  (SSR HTML) │  │  + AI Panel  │  │  (optimistic UI) │   │
│  └──────┬──────┘  └──────┬───────┘  └────────┬─────────┘   │
└─────────┼────────────────┼───────────────────┼─────────────┘
          │ HTTP           │ HTTP              │ HTTP POST
┌─────────▼────────────────▼───────────────────▼─────────────┐
│                    Next.js App Router                      │
│                                                            │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Server Components                      │   │
│  │  layout.tsx → Navbar → Ticker → DashboardPage       │   │
│  │  Promise.all(auth(), Rumor.find())                  │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                            │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                  API Routes                         │   │
│  │  POST /api/rumors    → Phase 1: save, return 201    │   │
│  │                      → Phase 2: Claude analysis     │   │
│  │  GET  /api/rumors    → filtered + paginated list    │   │
│  │  GET  /api/rumors/[id] → single rumor (for polling) │   │
│  │  POST /api/polls/[id]/vote → cast community vote    │   │
│  │  POST /api/responses/[id]  → post response          │   │
│  │  PATCH /api/admin/rumors/[id] → moderate            │   │
│  └─────────────────────────────────────────────────────┘   │
└──────────────────────────┬─────────────────────────────────┘
                           │
          ┌────────────────┼──────────────────┐
          │                │                  │
   ┌──────▼──────┐  ┌──────▼──────┐  ┌───────▼──────┐
   │  MongoDB    │  │   Clerk     │  │  Anthropic   │
   │   Atlas     │  │  (Auth +    │  │  Claude API  │
   │  (CRB DB)   │  │   Users)    │  │  (Analysis)  │
   └─────────────┘  └─────────────┘  └──────────────┘
```

---

## 📁 Project Structure

```
crb-next/
├── src/
│   ├── app/
│   │   ├── layout.tsx                    # Root layout — ClerkProvider + next/font
│   │   ├── globals.css                   # Dark newsroom theme + CSS variables
│   │   ├── page.tsx                      # Root redirect (auth → dashboard)
│   │   ├── sign-in/page.tsx              # Clerk SignIn styled
│   │   ├── sign-up/page.tsx              # Clerk SignUp styled
│   │   ├── (app)/                        # Protected route group
│   │   │   ├── layout.tsx                # App shell — auth guard
│   │   │   ├── dashboard/
│   │   │   │   ├── page.tsx              # SERVER: Promise.all(auth, DB query)
│   │   │   │   └── DashboardClient.tsx   # CLIENT: filters + grid (useTransition)
│   │   │   ├── submit/page.tsx           # Report submission form
│   │   │   ├── rumor/[id]/
│   │   │   │   ├── page.tsx              # SERVER: fetch rumor + responses
│   │   │   │   └── RumorDetailClient.tsx # CLIENT: polls, responses, AI panel
│   │   │   ├── hot-topics/page.tsx       # Recharts visualisations
│   │   │   └── admin/
│   │   │       ├── page.tsx              # SERVER: admin role check
│   │   │       └── AdminClient.tsx       # CLIENT: moderation panel
│   │   └── api/
│   │       ├── rumors/route.ts           # GET list, POST create + Phase 2 AI
│   │       ├── admin/rumors/route.ts     # Admin: GET all with authorClerkId
│   │       ├── admin/rumors/[id]/route.ts# PATCH: moderate rumor
│   │       ├── admin/stats/route.ts      # Dashboard stats
│   │       ├── polls/[rumorId]/          # Vote, results, my-vote endpoints
│   │       ├── responses/[rumorId]/      # GET + POST responses
│   │       ├── heat/categories/route.ts  # Aggregated heat by category
│   │       ├── debug/route.ts            # MongoDB connection diagnostics
│   │       └── webhooks/clerk/route.ts   # Svix-verified Clerk user sync
│   ├── components/
│   │   ├── Navbar.tsx                    # SERVER: auth + currentUser in parallel
│   │   ├── NavTabs.tsx                   # CLIENT: usePathname for active tab
│   │   ├── Ticker.tsx                    # SERVER: hot rumors from DB
│   │   ├── TickerClient.tsx              # CLIENT: CSS marquee animation
│   │   ├── LazyUserButton.tsx            # next/dynamic ssr:false wrapper
│   │   ├── LazyUserButtonInner.tsx       # requestIdleCallback → UserButton
│   │   ├── AiAnalysisPanel.tsx           # Radial gauges + polling skeleton
│   │   ├── RumorCard.tsx                 # Card with heat bar + tags
│   │   └── ui.tsx                        # TagPill, CatChip, RiskBar, HR, timeAgo
│   ├── lib/
│   │   ├── mongodb.ts                    # Connection with global cache
│   │   ├── models.ts                     # Mongoose schemas (User, Rumor, Response, PollVote)
│   │   └── aiTagger.ts                   # Claude analysis + keyword fallback + heat score
│   └── types/
│       └── index.ts                      # All TypeScript interfaces
├── next.config.js                        # Image domains, compression, package optimisation
├── middleware.ts                          # Clerk auth middleware
└── .env.local                            # Environment variables
```

---

## 🔑 Environment Variables

```env
# Clerk — get from dashboard.clerk.com
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...       # optional in dev

# MongoDB — get from cloud.mongodb.com
MONGODB_URI=mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/CRB

# Domain restriction — only this email domain can sign up
ALLOWED_EMAIL_DOMAIN=yourcollege.ac.in

# Claude AI — get from console.anthropic.com
ANTHROPIC_API_KEY=sk-ant-...

# App URL — for internal API calls
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 🚀 Getting Started

### 1. Clone and install
```bash
git clone <your-repo-url>
cd crb-next
npm install
```

### 2. Set up MongoDB Atlas
1. Create a free cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create database: `CRB`
3. Network Access → Add IP → Allow from Anywhere (`0.0.0.0/0`)
4. Copy the connection string into `MONGODB_URI`

### 3. Set up Clerk
1. Create app at [dashboard.clerk.com](https://dashboard.clerk.com)
2. Restrictions → Allowlist → add `@yourcollege.ac.in`
3. Copy Publishable Key + Secret Key into `.env.local`

### 4. Set up Claude AI
1. Get API key from [console.anthropic.com](https://console.anthropic.com)
2. Add to `ANTHROPIC_API_KEY` in `.env.local`

### 5. Run
```bash
npm run dev
# Open http://localhost:3000
```

### 6. Make yourself admin
Go to Clerk Dashboard → Users → select your account → Edit → Public Metadata:
```json
{ "role": "admin" }
```

### 7. Verify everything works
```
http://localhost:3000/api/debug
```
Should show `✅ connectDB() succeeded` and `✅ Write succeeded`.

---

## 🔥 Key Features

| Feature | How It Works |
|---------|-------------|
| **AI Credibility Score** | Claude analyses every report using weighted journalism rubric (specificity, direct witness, corroboration, evidence) |
| **Two-Phase AI** | Report saves instantly, Claude runs in background — no UI blocking |
| **Heat Score** | `views×0.1 + pollVotes×0.5 + responses×1.0 + recencyBoost` — decays over 48h |
| **Community Poll** | True / False / Unsure — one vote per user enforced by MongoDB compound index |
| **Official Response** | Named person gets ⚡ badge if they respond to a rumor about themselves |
| **Anonymous Reporting** | Author identity stored with `select:false` — never returned to frontend |
| **Admin Moderation** | Set Verified/False/Misleading/Removed + editor's notes + source links |
| **Domain Restriction** | Only `@yourcollege.ac.in` emails can sign up (enforced at Clerk level) |
| **Breaking Ticker** | Server-rendered hot rumors marquee — zero client JS |

---

## ⚡ Performance Decisions

### The LCP Journey
```
Version 1 (React SPA):          ~3s   client-side fetch waterfall
Version 2 (Next.js naive):      128s  Claude API blocking API response
Version 3 (Suspense streaming): 37s   Suspense prevented browser LCP detection
Version 4 (Promise.all):        ~1s   auth + DB in parallel, no streaming
```

**What we learned:** React Suspense boundaries delay LCP because the browser ignores skeleton placeholder `div`s for LCP measurement. The browser waits for real content inside the Suspense boundary, which can be worse than not using Suspense at all. The correct approach for LCP is to run all data fetching in parallel with `Promise.all` and return fully-populated HTML in one shot.

### Server vs Client Component split
Every component is a server component by default. A component only becomes `"use client"` when it needs:
- `useState` / `useEffect` (interactivity)
- Browser APIs (`requestIdleCallback`, `window`)
- Clerk hooks (`useUser`, `useClerk`)
- Next.js navigation hooks (`usePathname`, `useRouter`)

This keeps the JS bundle small — the browser only downloads code for interactive parts.

---

## 📈 How to Scale This

### Phase 1 — Immediate (0 → 1,000 users)
The current architecture handles this without changes. MongoDB Atlas M0 free tier supports ~500 connections and 512MB storage.

**Actions:**
- Enable MongoDB Atlas auto-scaling
- Add `NEXT_PUBLIC_APP_URL` to Vercel environment variables
- Set up Clerk webhook in production for user sync

### Phase 2 — Growth (1,000 → 10,000 users)
**Database:**
- Upgrade Atlas to M10 ($57/mo) for dedicated cluster
- Add a TTL index to auto-delete `Removed` rumors after 90 days
- Add text index on `title + description` to replace regex search with MongoDB full-text search (much faster)

```js
RumorSchema.index({ title: "text", description: "text" });
```

**AI:**
- Move Claude analysis to a proper queue (BullMQ + Redis) instead of `void (async()=>{})()`. Background promises in Next.js API routes get killed when the serverless function times out.
- Batch low-priority analysis jobs during off-peak hours

**Caching:**
- Add Redis (Upstash free tier) to cache the dashboard query for 30 seconds
- Cache hot topics aggregation for 5 minutes

```ts
const cached = await redis.get("dashboard:rumors");
if (cached) return JSON.parse(cached);
```

### Phase 3 — Scale (10,000+ users)
**Architecture changes:**
- Split into microservices: Auth Service, Report Service, AI Service, Notification Service
- Move AI analysis to a dedicated worker with its own scaling policy
- Add CDN (Cloudflare) in front of Next.js for static assets
- Move from Vercel serverless to containerised deployment (Railway or Render) for persistent connections

**Database:**
- MongoDB replica set with read replicas — dashboard reads go to replica, writes go to primary
- Implement cursor-based pagination instead of `skip()` — `skip(500)` scans 500 documents, cursor pagination is O(1)

```ts
// Instead of .skip((page-1) * limit)
const cursor = searchParams.get("cursor"); // last _id from previous page
if (cursor) query._id = { $lt: new ObjectId(cursor) };
```

**Multi-campus:**
- Add `campusId` field to all models
- Use Clerk Organizations feature — each campus is an Organization
- Campus-scoped queries: `Rumor.find({ campusId: org.id, ... })`

### Phase 4 — Product Evolution
- **Mobile app:** React Native + same API routes
- **Verified journalist accounts:** Special badge tier above admin
- **Source submission:** Reporters can attach encrypted evidence files (S3 + KMS)
- **AI auto-moderation:** Auto-remove rumors scoring `credibilityScore < 10` AND `riskScore > 80` pending human review
- **Trending API:** Expose anonymised credibility data as a public API for campus media orgs

---

## 🛡️ Security Model

| Threat | Mitigation |
|--------|-----------|
| Non-students signing up | Clerk domain allowlist (`@yourcollege.ac.in` only) |
| Reporter identity leak | `authorClerkId` stored with `select: false` — never in API response |
| Admin impersonation | Role checked server-side via `currentUser().publicMetadata.role` |
| Poll stuffing | MongoDB compound unique index `(rumorId, voterClerkId)` — one vote per user |
| Webhook spoofing | Svix signature verification on `/api/webhooks/clerk` |
| Prompt injection | Claude prompt separates system instructions from user content |
| Mass submission | Clerk rate limiting + domain restriction limits attack surface |

---

## 🤔 Design Decisions Explained

### Why not use `useEffect` to fetch rumors on the dashboard?
`useEffect` fires after the component mounts in the browser. That means the user sees a blank grid for however long the API call takes (200–800ms). Server components fetch during the server render — the HTML arrives with cards already in it. The browser paints immediately.

### Why store `authorClerkId` separately with `select: false`?
Mongoose's `select: false` means the field is never returned unless you explicitly ask for it with `.select('+authorClerkId')`. Even if a developer accidentally returns the whole document to the frontend, the author's identity is not in it. The admin route explicitly opts in when it needs to show moderation data.

### Why `void (async()=>{})()` for background tasks?
In Next.js serverless functions, the function terminates as soon as you return a response. Normally this would kill any background work. `void` tells TypeScript "I know this Promise is floating" and Next.js will keep the process alive for up to 60 seconds after the response for background work. For production scale, replace with a proper queue.

### Why `as const` on VALID_TAGS?
```ts
const VALID_TAGS = ["Under Investigation", "Verified", "False", "Misleading"] as const;
```
Without `as const`, TypeScript infers the type as `string[]`. With it, TypeScript infers `readonly ["Under Investigation", "Verified", "False", "Misleading"]` — meaning `.includes()` type-checks that you're testing a value that could actually be in the array. This catches bugs where a new tag is added to the type but not to the validation array.

---

## 📦 Dependencies

```json
{
  "@clerk/nextjs": "^5.x",       // Authentication + user management
  "mongoose": "^8.x",            // MongoDB ODM with schema validation
  "recharts": "^2.x",            // React-native charts for Hot Topics
  "next": "^14.x",               // Framework — App Router, server components
  "react": "^18.x",              // UI — concurrent features, useTransition
  "typescript": "^5.x"           // Type safety across 35 files
}
```

---

## 🙏 Acknowledgements

Built with [Next.js](https://nextjs.org) · [Clerk](https://clerk.com) · [MongoDB Atlas](https://cloud.mongodb.com) · [Anthropic Claude](https://anthropic.com) · [Recharts](https://recharts.org)

---

*Campus Rumor Buster — because every story deserves investigation before it becomes fact.*