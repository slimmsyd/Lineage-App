# Kinnected Design Tokens — Extracted from Codebase

**Generated:** 2026-05-08 | **Source:** `frontend/tailwind.config.ts`, `frontend/app/globals.css`, `frontend/app/layout.tsx`, `frontend/components/navbar.tsx`, `frontend/app/page.tsx`, hardcoded values across `frontend/app/` and `frontend/components/`

This doc captures the **actual** design system in the existing Lineage-App codebase as of 2026-05-08. The earlier `DESIGN.md` treated color as fully open; that was wrong. There IS a brand color, a brand sensibility, a font choice, and an aesthetic — they just live in inconsistent places (some in CSS variables, most hardcoded directly in component files).

The designer's first job is to **consolidate these values into a proper token system.** This doc tells them what's already there.

---

## 1. Brand color

### Primary brand: `#3B35C3` (deep blue-violet)

**Status:** This is the Kinnected color. It appears **255 times** hardcoded across the app — in every CTA button, hero headline, accent border, and brand wordmark treatment. It is NOT in the shadcn CSS variables, which are currently neutral defaults.

**HSL:** `hsl(244 56% 49%)`
**RGB:** `rgb(59, 53, 195)`
**Web-safe name:** Indigo / Royal blue with violet tilt
**Visual character:** Confident, trustworthy, slightly tech-forward. Not corporate-blue; not Crayola-purple. Closer to the Stripe purple family than to Microsoft blue.

### Brand tints + shades (currently in use)

| Hex | Use | Frequency |
|---|---|---|
| `#3B35C3` | Primary brand — buttons, links, focus states | **255 uses** |
| `#322DAA` | Hover/pressed state | 5 uses |
| `#2D2A9C` | Deep brand for text on tinted bg | 5 uses |
| `#8B5CF6` | Lighter purple — secondary CTAs, decoration | 14 uses |
| `#6366F1` | Indigo accent | 5 uses |
| `#F0EFFF` | Brand-tinted background (cards, sections) | **79 uses** |
| `#E6E5FF` | Slightly darker brand-tinted background | 12 uses |
| `#F9F9FF` | Off-white with brand tint | 16 uses |
| `#F8F7FF` | Lavender wash background | 4 uses |

### What this tells the designer

The brand is **violet-blue**, not navy and not pure purple. It's used heavily as both a foreground (CTAs, headlines) and a background tint (section dividers, callout cards). The designer should:

1. **Codify `#3B35C3` as `--primary` in the CSS variables.** Currently `--primary: 0 0% 9%` (near-black). This is wrong — it's why the actual app looks different from what the design tokens claim.
2. **Define a 9-step tonal scale** from `#3B35C3` (e.g., 50, 100, 200, 300, 400, 500=brand, 600, 700, 800, 900) to replace the inconsistent ad-hoc tints.
3. **Verify accessibility:** `#3B35C3` on white passes WCAG AA for normal text (4.5:1) and AAA for large text. On `#F0EFFF` it's a touch tight — verify before using as text color on tinted backgrounds.

---

## 2. Semantic accent colors (currently in use)

| Role | Hex | Notes |
|---|---|---|
| **Success / positive** | `#38D479` | Bright mint-green; used on success toasts, confirmations |
| **Warning / caution** | `#FFC107` | Saturated yellow; sparingly used |
| **Destructive / error** | `#C33535` | Used for delete actions, errors. Shadcn `--destructive` is HSL 0 84.2% 60.2% which is `#EF4444` — different. **Inconsistency to resolve.** |
| **Tinted error background** | `#FFE4E4`, `#FFD5D5` | Light pink for error containers |

The shadcn `--destructive` variable says one thing; the hardcoded values say another. Designer should pick one and migrate everything to the variable.

---

## 3. Neutral palette (currently in use)

| Hex | Use |
|---|---|
| `#FFFFFF` / `#fff` / `#FCFCFC` | Background whites, with `#FCFCFC` slightly preferred for warmth |
| `#F5F5F5` / `#f3f3f3` / `#f0f0f0` | Light grey surfaces |
| `#DDDDDD` | Border grey, used 58 times |
| `#374151` | Body text grey (Tailwind's `gray-700` exact match) |
| `#202020` | Dark mode background-ish |
| `#1F1F1F` | Dark text on light backgrounds |

The grey scale is informal — no consistent stepping. Designer should define a **9-step neutral scale** alongside the brand scale. Tailwind's default `slate` or `zinc` palette is a sensible reference; `slate` reads slightly cooler and pairs well with the violet-blue brand.

---

## 4. Pastel slide / section treatments

The home page hero slides cycle through three colored backgrounds — important signal about brand sensibility:

| Hex | Visual |
|---|---|
| `#F8F7FF` | Lavender wash (matches brand family) |
| `#F0FFF4` | Mint wash |
| `#FFF5F5` | Peach wash |

**Sensibility:** Soft, friendly, gentle. Anti-funereal. This is exactly what the DESIGN.md anti-pattern brief calls for — and the existing app already does it. The designer should preserve and extend this pastel-section pattern.

---

## 5. Typography

### Font family

**Inter** (loaded via `next/font/google`):

```typescript
import { Inter } from 'next/font/google';
const inter = Inter({ subsets: ['latin'] });
```

Applied at the body level: `<body className={inter.className}>`.

### What's not defined yet

The codebase does NOT define:
- A type scale (h1-h6 sizing)
- Font weights as design tokens
- Line-height system
- Letter-spacing system

These all need to be defined by the designer. Given the 50+ user demographic in DESIGN.md §9 (accessibility), recommend:
- Body minimum **16px**, default **17-18px**
- Headlines generous (h1: 48-56px, h2: 36-40px)
- Line-height **1.5-1.65** for body, **1.15-1.25** for headlines
- Font weights: **400 regular, 500 medium, 600 semibold, 700 bold**
- Avoid weights below 400 — Inter's light weight is too thin for older eyes

### Headline treatment to keep

Current home page headlines use Inter at heavy weights (likely 600-700). The DESIGN.md anti-pattern brief says **"no 'elegant' serif headlines"** — confirmed. Inter throughout is correct. **Do not introduce a serif font.**

---

## 6. Border radius

```
--radius: 0.5rem (8px)
border-radius lg: var(--radius)             /* 8px */
border-radius md: calc(var(--radius) - 2px) /* 6px */
border-radius sm: calc(var(--radius) - 4px) /* 4px */
```

**Sensibility:** Soft-modern, not pill-shaped, not sharp. Apple-Health adjacent.

The designer might consider extending to `xl: 12px` or `2xl: 16px` for cards and modals, but the current 4/6/8 system is sound.

---

## 7. Spacing + sizing

The codebase uses Tailwind's default spacing scale (`p-4`, `gap-6`, `mt-12`, etc.). No custom spacing tokens defined. Designer can extend if needed but the default Tailwind scale (4px base, geometric) is fine.

---

## 8. Shadows

No shadow system defined in tokens. One inline shadow used:

```css
box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
```

Designer should define a 4-5 step shadow system (`sm`, `md`, `lg`, `xl`, optionally `2xl` and `inner`). Shadcn's defaults work as a starting point.

---

## 9. Logo + brand assets

### Files in `public/assets/`

| File | Dims | Notes |
|---|---|---|
| `KinnectLogo.png` | 500 × 500 | Canonical logo mark. RGBA (transparent bg). |
| `HomeLogo.png` | 1024 × 1024 | High-res variant (RGB, no transparency) |
| `productlogo.svg` | 22 × 27 | Tiny SVG that embeds a 350×431 PNG via base64. **Not a real vector logo.** Designer should rebuild this as a proper SVG. |
| `invoiceMagiLogo.png` | (legacy) | Leftover from when README said "InvoiceMagi" — should be deleted by the designer. |

### Designer must produce

- **Vector SVG primary logo** (replace the fake-SVG `productlogo.svg`)
- **Wordmark variant** (logo without mark, just "Kinnected" type-set)
- **Mark-only variant** (favicon-sized)
- **Monochrome variants** (white-on-brand, brand-on-white, all-white, all-black) for use on different backgrounds
- **Light + dark mode variants** if mark needs them (the current PNG with transparency works on both, but a proper system has both)

### Favicon files in `public/`

| File | Use |
|---|---|
| `favicon.ico` | Browser tab |
| `icon.png` | Manifest icon |
| `apple-icon.png` | iOS home screen |

Designer should replace these as part of the rebrand if the logo evolves.

---

## 10. Default theme: DARK

Critical: the app currently defaults to **dark mode**:

```typescript
<ThemeProvider
  attribute="class"
  defaultTheme="dark"
  enableSystem
  disableTransitionOnChange
>
```

The DESIGN.md anti-pattern list bans funereal greys — but dark mode is explicitly NOT funereal (it's dev-tool-modern). The designer needs to decide:

1. **Keep dark as default** (current behavior, modern feel, consistent with crypto/tech apps)
2. **Switch to light as default** (better for the 50+ user demographic; AARP / Wealthfront / Apple Health are all light-default)
3. **Auto/system as default** (defer to user OS preference)

**My recommendation:** **light as default for v0.** The user is 52-year-old Sarah (DESIGN.md persona 1), who reads in a sunlit kitchen. Dark mode stays as an opt-in for power users via the existing `ModeToggle`. This is also more readable for the bereaved-family persona who is dealing with the trigger flow during peak grief.

Open question for the designer: confirm or push back.

---

## 11. Existing component library (shadcn/ui)

Components already in the codebase (`frontend/components/ui/`):

- Button, Card, Dialog, Input, Form, Label, Tabs, Toast, Sheet, NavigationMenu, Avatar, Badge, Calendar, Checkbox, Command, Dropdown Menu, Hover Card, Popover, Progress, Radio Group, Scroll Area, Select, Separator, Skeleton, Slider, Switch, Table, Textarea, Toggle, Tooltip

**Source:** shadcn/ui via `components.json` (style: "default", baseColor: "neutral", cssVariables: true).

The designer should **work within these primitives**, not redesign them. Customization happens at the token level (CSS variables) which propagates everywhere.

---

## 12. Animation + motion

Currently in use:

- **`framer-motion`** for scroll/reveal animations on the home page
- **`tailwindcss-animate`** plugin for shadcn primitives
- **GSAP + ScrollTrigger** imported but commented-out in `app/page.tsx`
- **`@studio-freight/lenis`** smooth-scroll, also imported but commented out
- Custom `fade-in` keyframe in `globals.css`:
  ```css
  @keyframes fade-in {
    0% { opacity: 0; transform: translateY(20px); }
    100% { opacity: 1; transform: translateY(0); }
  }
  ```

Designer should define a motion system with consistent durations (e.g., 150ms / 250ms / 400ms / 600ms) and easings (cubic-bezier curves). The current animations are inconsistent.

**Reduced-motion:** the existing CSS does NOT respect `prefers-reduced-motion`. Critical for the 50+ demographic — designer must specify reduced-motion variants for all transitions.

---

## 13. The Cradle-to-Grave Life Clock

Existing component: `frontend/components/cradle-to-grave-popup.tsx` (referenced in `app/page.tsx`).

Visual treatment is locked into the home page experience. Designer should:

1. **Inspect the existing component** before designing alternatives
2. **Decide if it stays a popup** or becomes a hero element on the new home page
3. **Calibrate the emotional tone** — currently uses GPT-3.5 to generate a memento-mori voice message ("Yo [Name], you have X months left"). The voice is somewhat aggressive. Designer should propose tone alternatives:
   - Aggressive ("Yo, you have 4,200 days. Get to work.")
   - Calm ("4,200 days. Time to start.")
   - Warm ("4,200 days. What do you want your kids to know?")

The MVP-SPEC keeps the Cradle-to-Grave hook as the conversion CTA. The DESIGN.md flags this as the home-page hero. Designer should test both placements.

---

## 14. What's BROKEN that the designer needs to know

Critical inconsistencies between what the design system says and what the code actually does:

1. **Brand color not in tokens.** `#3B35C3` is hardcoded 255 times; `--primary` says near-black. **Designer must migrate.**
2. **Destructive color mismatch.** `--destructive` says `#EF4444`; code uses `#C33535`. **Pick one.**
3. **Default-dark vs marketing-light.** App defaults to dark mode; the home page slides assume light backgrounds with pastel accents. **They fight each other.** Designer must resolve.
4. **No type scale.** Headlines and body text use ad-hoc Tailwind sizes everywhere. **Define a scale.**
5. **`productlogo.svg` is a fake SVG** (embeds base64 PNG). Designer must rebuild as a proper vector.
6. **Animations don't respect `prefers-reduced-motion`.** Accessibility regression.
7. **Inconsistent spacing.** Some sections use `gap-6`, some use `gap-8`, some use custom padding. Designer should audit and codify.
8. **Old branding leaks.** `public/assets/invoiceMagiLogo.png` is from a past life. README still says "InvoiceMagi." Designer/PM cleanup needed.

---

## 15. What I recommend the designer produce in their first week

1. **A proper Figma library** mirroring the shadcn primitives, with the brand color migrated in
2. **A 9-step brand color scale** (50-900) generated from `#3B35C3`
3. **A neutral scale** (50-900) — recommend Tailwind `slate` as starting point
4. **A type scale** (h1-h6 + body sizes + small text + captions) using Inter
5. **A motion system** (3-4 durations, 2-3 easings, with reduced-motion variants)
6. **A new vector logo** to replace the fake SVG
7. **A `tailwind.config.ts` patch** that migrates everything from CSS variables to design tokens — handed back to engineering for one-shot integration

After that, the designer can move to screen design with a real foundation underneath.

---

## 16. References for tone (already in DESIGN.md §8 — repeated for designer context)

- **Apple Health** — calm-blue palette, never alarming
- **Wealthfront** — financial-but-emotional hero treatments
- **Apple Find My** — the "lost" state — calm, factual, non-panicking. **Primary reference for the trigger landing.**
- **Stripe Dashboard** — for the inventory-list / data-table pattern
- **Linear** — for the engineering-grade focus and keyboard shortcuts (Pro tier)
- **Calm app** — for the breathing-room whitespace

Anti-references (do NOT feel like):

- Cake — funeral aesthetic
- Trust & Will — lawyer-doc gravitas
- Dignity Memorial — funeral-home sales funnel
- Wills.com — generic legal-doc template

---

*Last updated 2026-05-08. Source code SHA at extraction: c23f7459 on branch `kinnected/pivot`.*
