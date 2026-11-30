# Alkindi & Jilan — Architectural Editorial Wedding Invitation

A bespoke, mobile-first digital wedding invitation and guest management platform built with **Svelte 5**, **SvelteKit**, **Tailwind CSS v4**, **Drizzle ORM (Supabase PostgreSQL)**, **Better Auth**, and **Upstash Redis**.

Designed under strict **Anti-Slop** and **Zero Unicode Emoticon** engineering guidelines, the interface replaces conventional pre-wedding photography with **Balinese Architectural Terracotta & Linen Editorial** aesthetics, asymmetric Swiss grid geometry, fine-paper surface textures, bespoke SVG monograms, and Craftwork botanical line art.

---

## 1. Event & Static Domain Information

All static domain content is centralized in `src/lib/constants.ts` for single-point maintenance:

- **Groom:** Alkindi Abdillah Kahfi (Kindi) — *Second son of Mr. Suparmin & Mrs. Rida Farida*
- **Bride:** Jilan Adysta Leonika Fauzy (Jilan) — *First daughter of Mr. Ahmad Fauzi & Mrs. Nofi Susanti*
- **Date & Time:** Sunday, December 13, 2026 at 09:00 WITA (`2026-12-13T09:00:00+08:00`, UTC+8)
- **Venue Address:** Jl. Nusa Kambangan No.162, Dauh Puri Kauh, Kec. Denpasar Bar., Kota Denpasar, Bali 80113
- **Google Maps Shortlink:** `https://maps.app.goo.gl/2g1VYmcgkypDsJey8`
- **Sacred Quranic Verse:** QS. Ar-Rum: 21 (Arabic script with full tashkeel + Indonesian translation)
- **Nuptial Blessing Prayer:** *Baarokallaahu laka wabaaroka 'alaika wajama'a bainakumaa fii khoirin* (Arabic script, Latin transliteration, and Indonesian translation)
- **Wedding Gift Bank Account:** BCA `0403533359` — a.n. Alkindi Abdillah Kahfi
- **Background Audio Asset:** `/bg_music.mp3` (`static/bg_music.mp3`)

---

## 2. Visual Direction, Color Tokens & WCAG 2.1 Audit

The project ships exclusively in **Light Mode** (`Balinese Architectural Terracotta & Linen Editorial`), calibrated against WCAG 2.1 AA/AAA contrast thresholds.

### Color Token Matrix

| Token Name | Hex Value | Source / Role | Contrast vs Linen (`#F4ECE2`) | WCAG 2.1 Rating |
| :--- | :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#F4ECE2` | **Linen** (Ref Palette 3) — Primary page canvas | 1.00:1 | Base Canvas |
| `--bg-surface` | `#FAF6F0` | **Warm Alabaster** — Elevated cards, modals, floating dock | 1.09:1 | Elevated Surface |
| `--bg-subtle` | `#E6CEBC` | **Powder Petal** (Ref Palette 3) — Secondary asymmetric blocks | 1.29:1 | Secondary Surface |
| `--bg-sage` | `#A2A182` | **Dry Sage** (Ref Palette 3) — Botanical surface blocks & badges (paired with `#241610` ink: `6.65:1`) | 2.26:1 | Surface Only (Never Text) |
| `--ink-primary` | `#241610` | **Deep Espresso** — Primary body copy, names, Arabic script, comments | **14.99:1** (`16.29:1` on `#FAF6F0`) | **AAA** |
| `--ink-brand` | `#8E412E` | **Reddish Brown** (Ref Palette 3) — Display titles, monogram, primary CTA background (with `#FAF6F0` text: `6.62:1`) | **6.09:1** (`6.62:1` on `#FAF6F0`) | **AA Normal / AAA Large** |
| `--ink-secondary` | `#5C3D31` | **Warm Umber** — Parent lineage, form labels, metadata | **8.28:1** (`6.42:1` on `#E6CEBC`) | **AAA** |
| `--ink-sage` | `#4A4A35` | **Sage Moss Ink** — Botanical tags and micro-labels on light surfaces | **7.73:1** | **AAA** |
| `--accent-cinnamon` | `#BA6F4D` | **Cinnamon Wood** (Ref Palette 3) — Architectural borders, >= 20px icons, large numerals | **3.28:1** (`4.57:1` with `#241610` ink) | **AA Large / UI Component** |
| `--accent-cinnamon-text` | `#9A4E2E` | **Cinnamon Deep** — Small interactive links requiring cinnamon warmth | **5.12:1** | **AA Normal** |
| `--border-hairline` | `#D8C3B0` | `1px solid` Swiss grid hairlines and card dividers | — | Structural Hairline |
| `--status-error` | `#9E2A2B` | Form validation errors, rate-limit lock notices | **6.45:1** | **AA Normal** |
| `--status-success` | `#2D5A3C` | Toast confirmations, copied-to-clipboard states | **6.82:1** | **AA Normal** |

---

## 3. Typography & Iconography Presets

### Active Preset A: "Architectural Couture" (Default)
- **Display & Monogram (`--font-display`):** `Cinzel` (400, 600) — Hero monogram `A & J`, Roman numerals, chapter headers.
- **Editorial Serif (`--font-editorial`):** `Cormorant Garamond` (Regular 400, Italic 400/600, SemiBold 600) — Expressive pull quotes and section sub-headings.
- **Body & UI (`--font-sans`):** `Plus Jakarta Sans` (400, 500, 600) — High-legibility mobile body copy, form controls, and admin tables.
- **Numerals & Technical (`--font-mono`):** `JetBrains Mono` (400, 500 with `font-variant-numeric: tabular-nums`) — Countdown timer digits, date stamps, and BCA account number.
- **Arabic Script (`--font-arabic`):** `Amiri` (400, 700, `dir="rtl"`, `lang="ar"`, `line-height: 2.2`) — Unclipped rendering of Quranic tashkeel/harakat.

### Standby Preset B: "Avant-Garde Art Gallery" (Switchable in `constants.ts`)
- Replaces `--font-display` with `Syne` (700, 800) paired with `Cormorant Garamond Italic` while retaining `Plus Jakarta Sans`, `JetBrains Mono`, and `Amiri`.

### Iconography & Visual Ornaments
- **Zero Unicode Emoticons:** All visual glyphs use inline SVG components sourced from Craftwork MCP (`sharp-geometric-ui-icons` and `basil`).
- **Botanical Line Art:** Single-color (`currentColor`) vector botanical illustrations (`Botanical Rose Boutonniere #58963` & `Hand-Drawn Floral Stem #59482` from Craftwork MCP) paired with bespoke geometric monogram framing.

---

## 4. Route Architecture & Core Features

### A. Public Invitation Route (`/`)
Single-page vertical editorial layout driven by hash anchors (`#`) and customized via the `?to=` query parameter:

1. **Raw Query Parameter Parser (`?to=`):**
   - Supports standard URL encoding (`/?to=Adam%20%26%20Sinta`) as well as raw unencoded ampersands typed manually (`/?to=adam%20&%20sinta`) via a custom raw query parser fallback, sanitized against XSS and capped at 80 characters.
2. **Exhibition Cover Gate & Audio Autoplay (`#hero`):**
   - Full-viewport architectural invitation ticket addressed to the guest (`?to=`).
   - Clicking **"Buka Undangan / Open Invitation"** unlocks the scroll experience and triggers `/bg_music.mp3` playback inside a direct user gesture (100% compliant with iOS Safari and Chrome Android autoplay policies).
   - Persistent **Audio Play/Pause FAB** with SVG soundwave animation (`prefers-reduced-motion` compliant).
3. **Sacred Verse & Couple Lineage (`#couple`):**
   - QS. Ar-Rum: 21 editorial callout followed by an asymmetric staggered split layout featuring full names and parent lineage for Alkindi and Jilan.
4. **Server-Synced Countdown & Schedule (`#event`):**
   - Hydrates initial timestamp from the SvelteKit server (`+page.server.ts`) to prevent client clock skew, counting down to **December 13, 2026, 09:00 WITA**. Clamps to `00 : 00 : 00 : 00` once reached, accompanied by a Google Calendar deep link.
5. **Architectural Map Preview (`#location`):**
   - Explicit-dimension Google Maps embed (zero CLS) with venue address and direct navigation CTA (`https://maps.app.goo.gl/2g1VYmcgkypDsJey8`).
6. **Nuptial Blessing & Guestbook (`#wishes`):**
   - Opens with the nuptial blessing prayer (*Baarokallaahu laka...*).
   - Displays paginated guest wishes (`12` initial items ordered by `order_index ASC, created_at DESC`, with **Load More** pagination and `content-visibility: auto` to prevent DOM lag).
   - **"Tulis Ucapan / Send Wishes" Modal** with toast confirmation and **Upstash Redis Rate Limiter** (4 submissions per 10-minute window per IP; 5th attempt triggers a 10-minute lock with a disabled submit button and live `MM:SS` countdown timer).
7. **Collapsible Wedding Gift Passbook (`#gift`):**
   - Polite introductory prose with an expandable editorial passbook card revealing BCA `0403533359` (a.n. Alkindi Abdillah Kahfi) and one-tap **Copy Account Number** with toast feedback.
8. **Adaptive Floating Navigation:**
   - **Mobile (< 768px):** Floating Bottom Dock (`icon-only` SVG with `44x44px` minimum touch targets and active indicator).
   - **Desktop (>= 768px):** Floating Vertical Sidebar Rail.
   - **Conditional Admin Link:** Appends a direct Dashboard entry icon whenever an authenticated Better Auth admin session is detected.

### B. Authentication Route (`/login`)
- Dedicated single-administrator login page powered by **Better Auth** (no public sign-up route).
- **Auto-Bootstrap Admin Account:** On login submission, if no user matches `ADMIN_EMAIL` in the database and the submitted credentials match `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`, the server automatically provisions the admin user via Better Auth and establishes the session.
- Protected by an **Upstash Redis Login Rate Limiter** (max 5 failed attempts per 15 minutes per IP with a live countdown lock notice).

### C. Administrator Dashboard (`/admin/*`)
Clean, high-signal utility layout with a 3-item sidebar (`Overview`, `Link Generator`, `Comments`), plus `Back to Public Page` and `Sign Out`:
1. **`/admin/overview`:** Displays total page views, unique visitors, total wishes, and recent `?to=` guest opens. **Strictly disabled in development mode (`dev === true`)** and active only when hosted in production.
2. **`/admin/link`:** Single and bulk (line-by-line) guest name input that generates properly encoded `/?to=...` invitation URLs with one-click Copy Link and WhatsApp invitation message template copy.
3. **`/admin/comments`:** Guestbook moderation table with keyword search/filter, pagination, **Delete Comment**, and **Custom Reordering (`order_index` Pin / Move Up / Move Down)**.

---

## 5. Local Development Setup

1. **Install Dependencies:**
   ```bash
   npm install
   ```
2. **Configure Environment Variables:**
   Copy `.env.example` to `.env` and fill in all 7 required variables (see inline instructions inside [.env.example](file:///home/ekik/workspace2/wedding-web-project/.env.example)).
3. **Push Database Schema:**
   ```bash
   npm run db:push
   ```
4. **Start Development Server:**
   ```bash
   npm run dev
   ```
5. **Quality Verification Gate (Draft Iteration):**
   ```bash
   npm run check && npm run lint
   ```
