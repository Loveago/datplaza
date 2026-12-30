# DataPlaza UI Design System & Brand Architecture

This document defines the visual identity, design tokens, typography, layout shells, and component standards for **DataPlaza** (`Ghana Data Hub`).

---

## 1. Brand Identity

- **Platform Name:** `DataPlaza`
- **Tagline:** `Ghana Data Hub`
- **Brand Mark (`BrandMark` in `src/components/brand-logo.tsx`):**
  - Crisp geometric isometric plaza mark with three layered signal planes inside a rounded architectural square, accented with a Signal Coral-Orange node.
  - Uses Royal Cobalt (`#1D4ED8` light / `#3B82F6` dark), Signal Coral-Orange (`#FF4F17` light / `#FF6B3D` dark), and Midnight Ink (`#0B1220`).
  - Public SVGs (`public/icon.svg`, `public/favicon.svg`, `public/logo.svg`, `public/logo-dark.svg`, `public/logo-horizontal.svg`, `public/store-icon.svg`, `public/store-favicon.svg`) all render the isometric plaza mark.

---

## 2. Color Tokens (`src/app/globals.css`)

DataPlaza uses a crisp **Ice / Midnight** neutral system paired with **Royal Cobalt** primary actions and **Signal Coral-Orange** accents, supporting both light and dark modes (`.dark` class via `next-themes`).

| Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#F4F6FB` | `#070A12` | Page background |
| `--bg-surface` | `#FFFFFF` | `#0E1320` | Cards, panels, modals, sheets |
| `--bg-subtle` | `#EAEEF7` | `#161D31` | Secondary surfaces, hover states, chips |
| `--bg-sidebar` | `#0B1220` | `#0B1220` | Midnight Ink sidebar & showcase panels |
| `--border-hairline` | `#D8DFEE` | `#242E47` | Hairline borders and dividers |
| `--ink-primary` | `#0B1220` | `#F1F5FF` | Primary headings and body text |
| `--ink-secondary` | `#4F5D78` | `#8F9EBC` | Muted labels, captions, metadata |
| `--brand-primary` | `#1D4ED8` | `#3B82F6` | Primary CTAs, active nav, focus rings (hover `#1E40AF` / `#60A5FA`) |
| `--brand-accent` | `#FF4F17` | `#FF6B3D` | Secondary highlights, status beacons, coral accents (hover `#E03E0B`) |

### Tailwind `@theme` Scales
- `--color-brand-50` through `--color-brand-950`: Royal Cobalt scale (`#eff6ff` → `#0b1220`).
- `--color-accent-400` through `--color-accent-600`: Signal Coral-Orange scale (`#ff8559`, `#ff4f17`, `#e03e0b`).

---

## 3. Typography (`src/app/layout.tsx`)

| Role | Font Family | CSS Variable | Utility |
| :--- | :--- | :--- | :--- |
| **Display / Headings** | `Outfit` | `--font-outfit` | `font-display` |
| **Body / UI** | `Manrope` | `--font-manrope` | `font-sans` |
| **Monospace / Tabular** | `JetBrains Mono` | `--font-jetbrains-mono` | `font-mono tabular-nums` |

Numeric readouts (wallet balances, order counts, prices, percentages) use `font-mono tabular-nums`.

---

## 4. Radii & Elevation

- **Buttons, Inputs, Badges, Tabs:** `rounded-lg`
- **Cards, Dialogs, Sheets, Portals:** `rounded-xl`
- **Borders:** Hairline `1px` borders in `#D8DFEE` (light) and `#242E47` (dark).

---

## 5. Layout Shells & Portals

1. **Home & Marketing (`src/app/page.tsx`)**:
   - Crisp Ice/Midnight canvas with `BrandLogo`, Royal Cobalt primary CTAs, Signal Coral accents, and carrier dispatch overview.
2. **Auth Shell (`src/components/auth/auth-shell.tsx`)**:
   - Authentication form card on Ice/Midnight canvas paired with a Midnight Ink (`#0B1220`) showcase panel.
3. **Dashboard & Admin Shells**:
   - High-contrast Midnight Ink sidebar accents, Ice/Midnight card surfaces, Royal Cobalt active indicators, and `Outfit` display headings.
4. **Storefronts & Agent Portal (`src/app/store/**`, `src/components/store/*`, `src/components/storefront/*`, `src/app/agent/**`, `src/components/agent/*`)**:
   - Storefront directory (`/store`), merchant storefronts (`/store/[slug]`), and agent recruitment/portal routes use `DataPlaza` branding, Midnight Ink headers/accents, Royal Cobalt interactive states, and Signal Coral highlights.

---

## 6. Core UI Primitives (`src/components/ui/*`)

- `Button` (`button.tsx`): `default` (Royal Cobalt), `destructive`, `outline`, `secondary`, `ghost`, `link` variants with `rounded-lg` and Ice/Midnight focus ring offsets.
- `Badge` (`badge.tsx`): `rounded-lg` status pills with `brand`/`info` mapped to Royal Cobalt.
- `Card` (`card.tsx`): `rounded-xl` surface with `#D8DFEE` / `#242E47` hairline border and `font-display` titles.
- `Input`, `Textarea`, `Select`, `Label` (`input.tsx`): `rounded-lg` controls with Royal Cobalt focus rings and caret colors.
- `Dialog`, `Sheet`, `ConfirmDialog`: `rounded-xl` overlays with Midnight Ink backdrop blur and Ice/Midnight surfaces.
- `Table`, `Pagination`, `ProgressBar`, `ScrollableTabs`: Standardized on Ice/Midnight borders, Royal Cobalt active states, and `tabular-nums` readouts.
