# Project Agent Contract & Engineering Guidelines (`AGENTS.md`)

> **Scope:** Authoritative architectural, aesthetic, and operational contract for `wedding-web-project` (Alkindi & Jilan Architectural Editorial Wedding Invitation).
> **Enforcement:** Mandatory across all agent sessions, subagents, and phases defined in `TODO.md`.

---

## 1. Core Aesthetic Identity & Anti-Slop Mandate

1. **Design Direction (`Balinese Architectural Terracotta & Linen Editorial`):**
   - **Light Mode Exclusively:** Do not implement dark mode or a theme switcher.
   - **No Pre-Wedding Photos / No Stock Human Photos:** Never insert stock photos of couples or people (`antislop` R-23, R-38). Visual richness is achieved exclusively through **Asymmetric Swiss Grid Geometry (`1px` hairlines)**, **Architectural Typography**, **Bespoke SVG Monograms (`A & J`)**, **Tactile Linen Paper Grain**, and **Single-Color (`currentColor`) Vector Botanical Line Art** from Craftwork MCP.
2. **Strict Zero Unicode Emoticon Policy:**
   - **FORBIDDEN:** Unicode emoticons or emoji symbols anywhere in source code, UI templates, comments, commit messages, or documentation.
   - **REQUIRED:** All icons and decorative symbols must be inline SVG components sourced from Craftwork MCP (`sharp-geometric-ui-icons` or `basil`).
3. **Bilingual Editorial Copywriting (`antislop` R-02):**
   - Blend natural, dignified Indonesian and understated English section headers (e.g., `01 / THE UNION`, `Kepada Yth.`, `Tanpa mengurangi rasa hormat...`).
   - **FORBIDDEN:** The em-dash character (`—`) in any UI text rendered to users. Use commas, colons, periods, or architectural slash dividers (`/`) instead.

---

## 2. Locked Design Tokens & WCAG 2.1 Contrast Rules

Every UI component must consume semantic CSS custom properties defined in `src/routes/layout.css` (never raw arbitrary Tailwind color utilities like `bg-pink-500` or `text-gray-400`):

- **Surfaces:**
  - `--bg-canvas`: `#F4ECE2` (Linen — Primary background)
  - `--bg-surface`: `#FAF6F0` (Warm Alabaster — Cards, modals, floating dock)
  - `--bg-subtle`: `#E6CEBC` (Powder Petal — Secondary geometric blocks)
  - `--bg-sage`: `#A2A182` (Dry Sage — Botanical surface blocks & badges; **NEVER** use `#A2A182` as a text color on light backgrounds because its contrast is `2.26:1`; always pair `--bg-sage` backgrounds with `--ink-primary` `#241610` text for `6.65:1` AA contrast)
- **Typography & Ink:**
  - `--ink-primary`: `#241610` (Deep Espresso — `14.99:1` AAA on Linen)
  - `--ink-brand`: `#8E412E` (Reddish Brown — `6.09:1` AA on Linen; `6.62:1` AA when used as CTA fill with `#FAF6F0` text)
  - `--ink-secondary`: `#5C3D31` (Warm Umber — `8.28:1` AAA on Linen)
  - `--ink-sage`: `#4A4A35` (Sage Moss Ink — `7.73:1` AAA on Linen for botanical text labels)
- **Accents, Borders & States:**
  - `--accent-cinnamon`: `#BA6F4D` (Cinnamon Wood — `3.28:1` AA Large/UI on Linen; strictly for borders, ornaments, icons `>= 20px`, or display numerals `>= 24px`)
  - `--accent-cinnamon-text`: `#9A4E2E` (Cinnamon Deep — `5.12:1` AA on Linen for small interactive text links)
  - `--border-hairline`: `#D8C3B0` (`1px solid` structural grid lines)
  - `--status-error`: `#9E2A2B` (`6.45:1` AA)
  - `--status-success`: `#2D5A3C` (`6.82:1` AA)

---

## 3. Typography Stack & Switchable Presets

Managed in `src/lib/constants.ts` and `src/routes/layout.css`:

- **Active Preset A (`PRESET_A` — Default):**
  - `--font-display`: `'Cinzel', serif` (Monograms, Roman numerals, primary section titles)
  - `--font-editorial`: `'Cormorant Garamond', serif` (Italic pull quotes, poetic subheadings)
  - `--font-sans`: `'Plus Jakarta Sans', sans-serif` (Body text, forms, buttons, admin UI)
  - `--font-mono`: `'JetBrains Mono', monospace` with `font-variant-numeric: tabular-nums` (Countdown digits, dates, BCA account number `0403533359`)
  - `--font-arabic`: `'Amiri', serif` with `dir="rtl"`, `lang="ar"`, `line-height: 2.2` (Mandatory for QS. Ar-Rum: 21 and Nuptial Blessing Prayer so harakat/tashkeel never clip)
- **Standby Preset B (`PRESET_B`):**
  - Swaps `--font-display` to `'Syne', sans-serif` while preserving `--font-editorial`, `--font-sans`, `--font-mono`, and `--font-arabic`.

---

## 4. Technical Architecture & Edge-Case Rules

1. **Svelte 5 Runes & SvelteKit Conventions:**
   - Use Svelte 5 runes (`$state`, `$derived`, `$effect`, `$props`) exclusively. Never use legacy Svelte 4 `export let` or `$:` reactivity.
   - Consult the `svelte` MCP server (`get-documentation`, `svelte-autofixer`) whenever verifying Svelte 5 rune patterns.
2. **Centralized Constants & Isomorphic Debug Logger:**
   - All couple names, parent names, event time (`2026-12-13T09:00:00+08:00`), venue address, bank account, and religious texts must reside in `src/lib/constants.ts`.
   - Use `src/lib/utils/logger.ts` for structured client and server diagnostic logging.
3. **Raw Query Parameter `?to=` Parser (`/?to=adam%20&%20sinta`):**
   - Never rely solely on `url.searchParams.get('to')` because an unencoded `&` in `/?to=adam%20&%20sinta` truncates everything after `"adam "`.
   - Always parse via `src/lib/utils/guest-query.ts` which inspects the raw query string to recover unencoded `&` segments belonging to `to=`, decodes URI components safely, strips HTML tags, collapses whitespace, and caps length at 80 characters.
4. **Browser Autoplay Policy & Audio FAB (`/bg_music.mp3`):**
   - Trigger `audio.play()` directly inside the synchronous click handler of the `#hero` **"Buka Undangan / Open Invitation"** cover gate button so iOS Safari and Chrome Android allow playback without throwing `NotAllowedError`.
   - Keep the Audio Play/Pause FAB accessible at all scroll positions without overlapping the mobile floating bottom dock.
5. **Upstash Redis Rate Limiting & Production-Only Analytics:**
   - **Comments (`#wishes`):** Maximum 4 submissions per 10 minutes per IP. On the 5th attempt (or when locked), enforce a 600-second block and return `retryAfterSeconds` so the modal disables the submit button (`cursor: not-allowed`) and displays a live `MM:SS` countdown timer.
   - **Login (`/login`):** Maximum 5 failed attempts per 15 minutes per IP with a live `MM:SS` countdown lock notice.
   - **Visit Analytics (`/admin/overview`):** Check `dev` from `$app/env`. **Never** record page visits when `dev === true`; record visits only in hosted production (`!dev`).
6. **Single-Admin Auto-Bootstrap (`/login`):**
   - Do not expose any public registration route.
   - Authenticate against `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`, automatically provisioning the Better Auth admin record in PostgreSQL on first valid login if not yet present.

---

## 5. Dual-Stage Testing Gate & Git Safety

1. **Stage 1 — Iteration / Draft Gate:**
   - After every phase or code iteration, run ONLY fast static verification:
     ```bash
     npm run check && npm run lint
     ```
   - Do **not** run `npm run build` during intermediate iterations to conserve compute and tokens.
2. **Stage 2 — Pre-Commit Gate:**
   - Execute `npm run build` **only** when the user explicitly instructs to perform `git commit` / `git push`. If the build fails, abort the commit immediately.
3. **Working Tree Safety & Secrets:**
   - Leave all changes as uncommitted working tree modifications unless explicitly instructed by the user to commit.
   - Never log, echo, or commit raw values from `.env`.

<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, or code comments work, read `/home/ekik/.gemini/config/plugins/antislop/skills/antislop/SKILL.md` (core) and then the skill for the task:
- UI / visual: `/home/ekik/.gemini/config/plugins/antislop/skills/antislop-ui/SKILL.md`
- Copy & text: `/home/ekik/.gemini/config/plugins/antislop/skills/antislop-copywriting/SKILL.md`
- People: `/home/ekik/.gemini/config/plugins/antislop/skills/antislop-human/SKILL.md`
- Mobile / responsive: `/home/ekik/.gemini/config/plugins/antislop/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `/home/ekik/.gemini/config/plugins/antislop/skills/antislop-code/SKILL.md`
Before starting, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source.
<!-- antislop:end -->
