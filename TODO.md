# Execution Roadmap & Model Optimization Matrix (`TODO.md`)

This roadmap divides the development of the **Alkindi & Jilan Architectural Editorial Wedding Invitation** into 6 sequential, verifiable phases. Each phase specifies the **Recommended Model** and **Effort Level** so you can switch models in Antigravity before running that phase for optimal cost, speed, and design quality.

---

## Model & Effort Allocation Summary

| Phase | Scope | Recommended Model | Effort Level | Rationale |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 1** | Foundation, Constants, Logger, Drizzle Schema & Upstash Setup | **Gemini 3.8 Flash** (or **Claude Sonnet 4.6**) | **Medium** | Deterministic schema definitions, environment wiring, and utility functions. Fast execution with low token overhead. |
| **Phase 2** | Design System Tokens, Typography Presets & Craftwork SVG Assets | **Gemini 4 Argon** (or **Claude Opus 4.6**) | **High** | Critical aesthetic foundation: WCAG 2.1 color token calibration, asymmetric Swiss grid primitives, and exporting/refining bespoke Craftwork vector assets. |
| **Phase 3** | Public Invitation Experience (`/`) — Hero Gate, Audio, Sections 1-4 | **Gemini 4 Argon** (or **Claude Opus 4.6**) | **High** | High-craft visual execution: asymmetric editorial layout, cover gate choreography, audio controller FAB, server-synced countdown, and responsive mobile-first polish. |
| **Phase 4** | Guestbook (`#wishes`), Upstash Rate Limiter, Gift Card & Floating Nav | **Gemini 4 Argon** (or **Claude Sonnet 4.6**) | **High** | Complex interactive state: modal form validation, live Redis rate-limit countdown timer (`MM:SS`), cursor pagination, expandable BCA passbook, and adaptive dock/rail navigation. |
| **Phase 5** | Single-Admin Auth (`/login`) & Admin Dashboard (`/admin/*`) | **Gemini 3.8 Flash** (or **Claude Sonnet 4.6**) | **Medium / High** | Functional CRUD & utility UI: Better Auth auto-bootstrap, production-only visit analytics (`/admin/overview`), bulk link generator (`/admin/link`), and comment reordering (`/admin/comments`). |
| **Phase 6** | Anti-Slop Delivery Gate, Accessibility Audit & E2E Verification | **Gemini 3.8 Flash** | **Medium** | Automated verification: `npm run check`, `npm run lint`, WCAG contrast check, mobile viewport overflow test (320px/390px/768px/1440px), and interactive click-through report. |

---

## Phase 1: Foundation, Constants, Debug Logger, Database & Redis Infrastructure
> **Recommended Model:** `Gemini 3.8 Flash` | **Effort Level:** `Medium`

- [x] **1.1 Install Required Packages:**
  - Install `@upstash/redis` for HTTP-based serverless rate limiting and production visit tracking.
- [x] **1.2 Centralized Static Domain Constants (`src/lib/constants.ts`):**
  - Export couple profiles (`Alkindi Abdillah Kahfi` & `Jilan Adysta Leonika Fauzy`), parent lineage, event timestamp (`2026-12-13T09:00:00+08:00`), venue address, Google Maps URL (`https://maps.app.goo.gl/2g1VYmcgkypDsJey8`), Google Calendar generator helper, QS. Ar-Rum: 21 (Arabic + translation), Nuptial Blessing Prayer (Arabic + transliteration + translation), BCA account info (`0403533359` a.n. Alkindi Abdillah Kahfi), and active typography preset switch (`PRESET_A` vs `PRESET_B`).
- [x] **1.3 Isomorphic Debug Logger Utility (`src/lib/utils/logger.ts`):**
  - Implement structured client/server logger (`debug`, `info`, `warn`, `error`) with namespace tags, timestamp formatting, and automatic suppression of verbose `debug` logs in production unless `?debug=1` or `DEBUG_LOGS=true` is active.
- [x] **1.4 Raw Query Parameter Parser (`src/lib/utils/guest-query.ts`):**
  - Implement `parseGuestName(url: URL)` that handles both standard URL-encoded parameters (`/?to=Adam%20%26%20Sinta`) and unencoded raw ampersands (`/?to=adam%20&%20sinta`), strips HTML/control characters, normalizes whitespace, limits length to 80 characters, and returns a clean display string.
- [x] **1.5 Database Schema Expansion (`src/lib/server/db/schema.ts`):**
  - Remove boilerplate `task` table.
  - Define `guestComments` table:
    - `id`: `serial('id').primaryKey()`
    - `senderName`: `text('sender_name').notNull()`
    - `message`: `text('message').notNull()`
    - `orderIndex`: `integer('order_index').notNull().default(0)`
    - `createdAt`: `timestamp('created_at', { withTimezone: true }).defaultNow().notNull()`
  - Add composite index on `(order_index, created_at)` for fast paginated queries.
  - Keep `./auth.schema` exports intact for Better Auth.
- [x] **1.6 Upstash Redis Service (`src/lib/server/redis.ts`):**
  - Initialize `@upstash/redis` client using `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` from `$env/dynamic/private` with graceful fallback logging if credentials are not yet populated.
  - Build `checkCommentRateLimit(ip: string)`: allows 4 submissions per 10-minute window; on the 5th attempt sets/returns a 600-second block with exact `retryAfterSeconds`.
  - Build `checkLoginRateLimit(ip: string)`: allows 5 failed login attempts per 15-minute window; returns `retryAfterSeconds` when locked.
  - Build `recordProductionVisit(ip: string, guestName: string | null)`: executes **only when `!dev`** (`$app/env`), incrementing total views, daily unique IP HyperLogLog/Set, and recent `?to=` guest opens list.
- [x] **1.7 Stage 1 Verification:**
  - Run `npm run check && npm run lint`.

---

## Phase 2: Design System Tokens, Typography Presets & Craftwork SVG Assets
> **Recommended Model:** `Gemini 4 Argon` (or `Claude Opus 4.6`) | **Effort Level:** `High`

- [x] **2.1 Google Fonts & Arabic Script Loading (`src/app.html`):**
  - Preconnect and load `Cinzel` (400, 600), `Cormorant Garamond` (400, 400i, 600, 600i), `Plus Jakarta Sans` (400, 500, 600), `JetBrains Mono` (400, 500), `Amiri` (400, 700), and standby `Syne` (700, 800).
- [x] **2.2 Global Design Tokens & Base Layer (`src/routes/layout.css`):**
  - Configure Option 2A (`Balinese Architectural Terracotta & Linen Editorial`) CSS custom properties (`--bg-canvas: #F4ECE2`, `--bg-surface: #FAF6F0`, `--bg-subtle: #E6CEBC`, `--bg-sage: #A2A182`, `--ink-primary: #241610`, `--ink-brand: #8E412E`, `--ink-secondary: #5C3D31`, `--ink-sage: #4A4A35`, `--accent-cinnamon: #BA6F4D`, `--accent-cinnamon-text: #9A4E2E`, `--border-hairline: #D8C3B0`).
  - Enforce `antislop` R-39 & R-32 base rules: `cursor: pointer` on all enabled interactive elements, `cursor: not-allowed` on `:disabled`, high-contrast custom `:focus-visible` ring (`2px solid var(--ink-brand)` with `2px` offset), and `@media (prefers-reduced-motion: reduce)` reset.
  - Add ultra-lightweight SVG fine-paper linen grain overlay and Swiss `1px` architectural grid utility classes.
- [x] **2.3 Craftwork SVG Icon Set & Botanical Line Art (`src/lib/components/icons/`):**
  - Export and assemble cohesive inline SVG icons from Craftwork MCP (`sharp-geometric-ui-icons` / `basil`): Hero Monogram Seal, Couple/Rings, Calendar/Clock, Map Pin/Compass, Guestbook Quill/Message, Gift/Passbook, Audio Play/Pause Soundwave, Copy/Check, Arrow Up/Down/Pin, Trash, Search, and Admin Shield.
  - Export and optimize single-color (`currentColor`) botanical vector line-art illustrations from Craftwork MCP (`Botanical Rose Boutonniere #58963` and `Hand-Drawn Floral Stem #59482`) for asymmetric corner and divider framing.
- [x] **2.4 Toast Notification System (`src/lib/components/ui/Toast.svelte` & `toast.svelte.ts`):**
  - Build a reactive Svelte 5 runes toast manager supporting `success` and `error` states with accessible `role="status"` / `aria-live="polite"`.
- [x] **2.5 Stage 2 Verification:**
  - Run `npm run check && npm run lint`.

---

## Phase 3: Public Invitation Route (`/`) — Cover Gate, Audio FAB & Sections 1–4
> **Recommended Model:** `Gemini 4 Argon` (or `Claude Opus 4.6`) | **Effort Level:** `High`

- [x] **3.1 Server Load (`src/routes/+page.server.ts`):**
  - Parse guest name via `parseGuestName(url)`.
  - Trigger `recordProductionVisit(getClientAddress(), guestName)` strictly when `!dev`.
  - Fetch initial 12 guest comments ordered by `orderIndex ASC, createdAt DESC` plus total comment count.
  - Check current IP's comment rate-limit status (`retryAfterSeconds`) so locked users immediately see the remaining timer on load.
  - Return `serverNow: Date.now()`, `guestName`, `initialComments`, `totalComments`, `rateLimitRemainingSeconds`, and `isAdmin: Boolean(locals.user)`.
- [x] **3.2 Exhibition Cover Gate & Hero Spotlight (`#hero` — `src/lib/components/public/HeroSection.svelte`):**
  - Asymmetric architectural composition with vertical date stamp (`13 . 12 . 2026 — BALI`), bespoke `A & J` geometric monogram, full couple names, and personalized guest dedication ticket (`Kepada Yth. / Dear [guestName]`).
  - Interactive **"Buka Undangan / Open Invitation"** button that unlocks smooth scrolling to `#couple` and triggers the audio controller inside the user click gesture.
- [x] **3.3 Background Music Controller FAB (`src/lib/components/public/AudioFab.svelte`):**
  - Loads `/bg_music.mp3` (`loop`, preload metadata).
  - Positioned cleanly in the top-right architectural rail (avoiding collision with the bottom mobile dock).
  - Features play/pause toggle, accessible `aria-label`, and animated SVG acoustic bars that pause when audio is paused or under `prefers-reduced-motion: reduce`.
- [x] **3.4 Sacred Verse & Couple Lineage Section (`#couple` — `src/lib/components/public/CoupleSection.svelte`):**
  - Editorial frame presenting **QS. Ar-Rum: 21** in `Amiri` (`dir="rtl"`, `lang="ar"`) with Indonesian translation (zero em-dashes per `antislop` R-02).
  - Asymmetric staggered 2-card architecture introducing **Alkindi Abdillah Kahfi** (*Putra kedua dari Bapak Suparmin dan Ibu Rida Farida*) and **Jilan Adysta Leonika Fauzy** (*Putri pertama dari Bapak Ahmad Fauzi dan Ibu Nofi Susanti*) connected by an overlapping geometric axis and Craftwork botanical vector stem.
- [x] **3.5 Server-Synced Countdown & Event Details (`#event` — `src/lib/components/public/EventSection.svelte`):**
  - Calculates initial delta from `serverNow` to `2026-12-13T09:00:00+08:00` and ticks every 1000ms using `JetBrains Mono` (`tabular-nums`).
  - Clamps at `00 : 00 : 00 : 00` when the target date is reached.
  - Displays ceremony date, time (`09:00 WITA`), and a functional **"Simpan ke Google Calendar / Save to Calendar"** external action link.
- [x] **3.6 Architectural Location & Map Preview (`#location` — `src/lib/components/public/LocationSection.svelte`):**
  - Displays full Denpasar venue address inside an asymmetric border frame.
  - Embeds Google Maps `<iframe>` with explicit `width`, `height`, `aspect-ratio`, and `loading="lazy"` (zero layout shift per `antislop` R-40).
  - Provides a direct CTA link to `https://maps.app.goo.gl/2g1VYmcgkypDsJey8`.
- [x] **3.7 Stage 3 Verification:**
  - Run `npm run check && npm run lint`.

---

## Phase 4: Guestbook (`#wishes`), Upstash Rate Limiter, Wedding Gift (`#gift`) & Floating Navigation
> **Recommended Model:** `Gemini 4 Argon` (or `Claude Sonnet 4.6`) | **Effort Level:** `High`

- [x] **4.1 Nuptial Blessing & Anti-Lag Guestbook (`#wishes` — `src/lib/components/public/WishesSection.svelte`):**
  - Opens with the Nuptial Blessing card (*Baarokallaahu laka...* in `Amiri` Arabic, Latin transliteration, and Indonesian translation) on a `--bg-sage` (`#A2A182`) surface with `--ink-primary` (`#241610`) text (`6.65:1` AA contrast).
  - Renders guest wishes grid/list with `content-visibility: auto`, explicit **Empty State**, **Loading State**, and **Error State** (`antislop` R-27), and a **"Muat Ucapan Lainnya / Load More"** button fetching paginated batches (`/api/comments?offset=...`).
- [x] **4.2 Add Comment Modal & Live Rate-Limit Timer (`src/lib/components/public/AddWishModal.svelte`):**
  - Accessible dialog (`role="dialog"`, `aria-modal="true"`, Escape key close, focus trap, visible `<label>` elements).
  - Pre-fills `senderName` from `?to=` (if present and not default placeholder) while remaining editable.
  - Submits via SvelteKit Form Action (`?/addComment`) or `POST /api/comments`.
  - When rate-limited by Upstash (4 submissions in 10 minutes), disables the submit button (`cursor: not-allowed`) and displays a live `MM:SS` countdown timer showing exact remaining block time.
  - Triggers a confirmation toast upon successful submission and prepends the new comment smoothly.
- [x] **4.3 Collapsible Wedding Gift Passbook (`#gift` — `src/lib/components/public/GiftSection.svelte`):**
  - Polite introductory copy (*"Tanpa mengurangi rasa hormat..."*).
  - Smooth accordion/expand toggle (`aria-expanded`) revealing an editorial bank passbook card for **BCA `0403533359` a.n. Alkindi Abdillah Kahfi**.
  - One-tap **Copy Account Number** button using `navigator.clipboard.writeText('0403533359')` with immediate icon state swap + toast confirmation.
- [x] **4.4 Adaptive Mobile Bottom Dock & Desktop Sidebar Rail (`src/lib/components/public/FloatingNav.svelte`):**
  - **Mobile (< 768px):** Centered floating bottom dock with 5 section icons (`#hero`, `#couple`, `#event`, `#location`, `#wishes`, `#gift`), `44x44px` minimum tap targets, active section tracking via `IntersectionObserver`, and accessible `aria-label` attributes.
  - **Desktop (>= 768px):** Floating vertical sidebar rail on the left/right viewport edge with hover/focus labels.
  - **Conditional Admin Item:** Renders a distinct Dashboard link (`/admin/overview`) at the end of the nav bar whenever `isAdmin === true`.
- [x] **4.5 Stage 4 Verification:**
  - Run `npm run check && npm run lint`.

---

## Phase 5: Single-Admin Authentication (`/login`) & Admin Dashboard (`/admin/*`)
> **Recommended Model:** `Gemini 3.8 Flash` (or `Claude Sonnet 4.6`) | **Effort Level:** `Medium / High`

- [x] **5.1 Single-Admin Auth & Auto-Bootstrap (`/login` — `src/routes/login/+page.server.ts` & `+page.svelte`):**
  - Check Upstash `checkLoginRateLimit(ip)` before processing credentials; if locked, disable submit button and display live `MM:SS` countdown timer.
  - Verify submitted email and password against `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables.
  - **Auto-Bootstrap:** If credentials match `.env` and the admin user does not yet exist in the Better Auth `user` table, automatically invoke `auth.api.signUpEmail` on the server, else invoke `auth.api.signInEmail`.
  - Also provide `npm run auth:seed` CLI script for optional manual seeding/password sync.
- [x] **5.2 Admin Guard & Layout (`src/routes/admin/+layout.server.ts` & `+layout.svelte`):**
  - Protect all `/admin/*` routes in `+layout.server.ts` (redirect unauthenticated requests to `/login`).
  - Redirect `/admin` root to `/admin/overview`.
  - Build a clean editorial admin shell with a 3-menu sidebar (`/admin/overview`, `/admin/link`, `/admin/comments`) plus **Back to Public Page (`/`)** and **Sign Out** button.
- [x] **5.3 Admin Overview (`/admin/overview` — `src/routes/admin/overview/+page.server.ts` & `+page.svelte`):**
  - Display clear banner indicating whether Visit Tracking is **Active (Production Hosted)** or **Paused (Development Mode)**.
  - Show metric cards: Total Page Views, Unique Visitors, Total Guest Wishes, and a recent table of `?to=` guests who opened their invitation link.
- [x] **5.4 Invitation Link Generator (`/admin/link` — `src/routes/admin/link/+page.svelte`):**
  - Support both **Single Guest Name** and **Bulk Guest Names (one per line)**.
  - Generate properly encoded URLs (`${origin}/?to=${encodeURIComponent(name)}`).
  - Provide one-tap **Copy Link** and **Copy WhatsApp Invitation Message** buttons with toast confirmation.
- [x] **5.5 Comment Moderation & Reordering (`/admin/comments` — `src/routes/admin/comments/+page.server.ts` & `+page.svelte`):**
  - Server-side keyword search (`senderName` / `message`) and pagination.
  - **Reordering Controls:** Move Up, Move Down, Pin to Top, or direct `orderIndex` adjustment so featured guest wishes appear first on the public page.
  - **Delete Comment:** Action with confirmation prompt and toast feedback.
- [x] **5.6 Remove Demo Boilerplate Routes:**
  - Clean up unused `src/routes/demo/` and `src/lib/vitest-examples/` scaffolding so only production routes remain.
- [x] **5.7 Stage 5 Verification:**
  - Run `npm run check && npm run lint`.

---

## Phase 6: Anti-Slop Delivery Gate, Accessibility & Responsive Verification
> **Recommended Model:** `Gemini 3.8 Flash` | **Effort Level:** `Medium`

- [x] **6.1 Static Analysis & Type Safety:**
  - Execute `npm run check` (`svelte-check`) -> 0 errors, 0 warnings.
  - Execute `npm run lint` (`eslint`) -> 0 errors.
- [x] **6.2 Anti-Slop & WCAG 2.1 Hard Gate Audit:**
  - Verify zero Unicode emoticons across all `.svelte`, `.ts`, `.css`, and `.md` files.
  - Verify zero em-dashes (`—`) in UI copy (`antislop` R-02).
  - Run `contrast-check.py` across all token pairings (`>= 4.5:1` normal text, `>= 3.0:1` large text/UI).
- [x] **6.3 Multi-Viewport & Interactive Click-Through Verification (Playwright / Browser):**
  - Test viewports at `320px`, `390px` (Mobile), `768px` (Tablet), and `1440px` (Desktop) — verify zero horizontal overflow (`R-03`) and `>= 44x44px` tap targets.
  - Verify raw query parameter edge case `/?to=adam%20&%20sinta` renders `"adam & sinta"`.
  - Click through and record evidence for every interactive control: Cover Gate open + audio start, Audio FAB pause/play, Floating Dock navigation links, Add Comment modal + Upstash 4x rate limit lock timer, Gift BCA card expand + copy account number, `/login` auto-bootstrap, `/admin/overview`, `/admin/link` generator, and `/admin/comments` reorder/delete.
