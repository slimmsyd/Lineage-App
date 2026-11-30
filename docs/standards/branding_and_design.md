# Branding and design usage

## Why this file

So color, type, and motion have a home **before** the first hardcoded
hex. Visual drift is the UI version of four buttons.

**How it helps:** This file is **usage**, not a dump of values. If a
token file exists (`design-tokens.json`, a theme module, CSS variables),
that file stays canonical for exact values; this file says how to use
them. Query: "Can I paste a hex in this component?" / "What is the
primary button look?" / "Where do tokens live?"

---

## Values vs usage

| Kind | Source of truth |
|---|---|
| Exact color, radius, and chart tokens | `frontend/app/globals.css` (`--background`, `--foreground`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--chart-1` through `--chart-5`, `--radius`, light and `.dark`) |
| How those tokens become Tailwind classes | `frontend/tailwind.config.ts` (`darkMode: ['class']`, `colors` mapped to `hsl(var(--…))`, radius from `--radius`) |
| How to apply them, exceptions, class prefixes | This file |

**No raw hex in a new component.** Add a variable in `frontend/app/globals.css`, map it in `frontend/tailwind.config.ts` if a new utility is required, then use the utility (`bg-primary`, `text-foreground`, `border-border`, `rounded-lg`).

---

## Usage rules

- Primary actions use `Button` with `variant="default"`. Secondary actions use `outline`, `secondary`, or `ghost`. Destructive actions use `variant="destructive"`. See `docs/standards/components.md`.
- Surfaces use `bg-background`, `text-foreground`, `bg-card`, `border-border`. Do not set a one-off page background color.
- Dark mode goes through `ThemeProvider` (`frontend/components/theme-provider.tsx`) and the `.dark` variables. The `ModeToggle` component is the switch. Do not add a second theme context.
- Honor `prefers-reduced-motion` for any new animation. The existing `fade-in` keyframes in `frontend/app/globals.css` do not. New motion should not copy that keyframe as-is.
- Toasts use `sonner`. Do not style a new toast banner.

### Exceptions

| Exception | Where | Why |
|---|---|---|
| Body background `#ffff` and `.sales-video` shadow | `frontend/app/globals.css` | Leftover beside the token block. New layout uses the token utilities |
| `.animate-fade-in` | `frontend/app/globals.css` | Used by the hand-rolled popups. New animation has to respect reduced motion |
| Success green `#38D479` | `frontend/components/ui/popup.tsx` | One-off on a component that new work should not extend. See the redundancy table in `docs/standards/components.md` |
