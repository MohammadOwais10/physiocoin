# Physiocoin — Next.js Refactor Plan

## Codebase Analysis — Issues Found

### Critical Bugs
- `dashboard/layout.tsx` imports `useState` in a Server Component — silent breakage
- `dashboard/layout.tsx` renders a second `<html>/<body>` — nested HTML documents
- Hardcoded API keys in `src/app/config/index.tsx` (Alchemy RPC key, Reown project ID)
- Hard-coded referral URL in `dashboard/referral/page.tsx`
- Missing `key` prop on `<StatsCard>` map in `dashboard/earning/page.tsx`
- `console.log` left in production (`trading/page.tsx:16`, `profile/page.tsx:37`)
- `QueryClient` instantiated at module level — shared across SSR requests (data leak risk)

### Architecture Problems
- Almost everything is `"use client"` — Server Components not used at all
- Business logic (contract reads, data transforms) mixed directly into page components
- Marketing `<Hero>` component rendered inside Dashboard page
- Duplicate files: `FloatingLines.tsx` + `common/floating-lines.tsx`
- Typo folder/file names: `circular-roation/`, `SpahreAnimation.tsx`
- No real type system — single interface in `types/index.ts`
- No custom hook pattern — wagmi calls scattered across every page

### Dependency Bloat
- Two toast libraries: `react-toastify` + `sonner`
- Three carousel libs: `react-slick` + `swiper` + `embla-carousel-react`
- Two chart libs: `recharts` + `highcharts`
- `@mui/material` + `@emotion/*` alongside `lucide-react`
- `moment.js` installed when `date-fns` already exists
- `animate.css` when `tailwindcss-animate` already covers it

### Code Quality
- `any` used for nearly all props (`setCollapsed:any`, `className?:any`, `item: any`)
- Inline `style={{}}` objects everywhere instead of Tailwind classes
- Inconsistent naming: files mix PascalCase and camelCase
- No error boundaries on any route
- No standardized loading/skeleton pattern

---

## Phase 1 — Critical Bug Fixes & Security

**Goal**: Fix broken and dangerous code. Zero design changes.

### Tasks

| # | Task | File | Action |
|---|------|------|--------|
| 1.1 | Fix nested HTML document | `src/app/dashboard/layout.tsx` | Remove `<html>/<body>`, make plain layout fragment |
| 1.2 | Move secrets to env vars | `src/app/config/index.tsx` | Replace hardcoded keys with `process.env.NEXT_PUBLIC_*` |
| 1.3 | Create `.env.local` template | `.env.example` | Document required env vars |
| 1.4 | Remove console.logs | `trading/page.tsx`, `profile/page.tsx` | Delete debug statements |
| 1.5 | Fix missing key prop | `dashboard/earning/page.tsx` | Add `key={item.id}` to StatsCard map |
| 1.6 | Fix QueryClient SSR leak | `src/app/context/index.tsx` | Wrap in `useState(() => new QueryClient())` |
| 1.7 | Fix hard-coded referral URL | `dashboard/referral/page.tsx` | Use dynamic `window.location.origin` |

### Files to Touch
```
src/app/dashboard/layout.tsx
src/app/config/index.tsx
src/app/context/index.tsx
src/app/dashboard/trading/page.tsx
src/app/dashboard/profile/page.tsx
src/app/dashboard/earning/page.tsx
src/app/dashboard/referral/page.tsx
.env.example                          (new)
```

### Acceptance Criteria
- [ ] No nested `<html>` tags in rendered output
- [ ] Zero hardcoded API keys or secrets in source files
- [ ] No `console.log` in any dashboard page
- [ ] No TypeScript/runtime errors on page load
- [ ] QueryClient created per-request in SSR context

---

## Phase 2 — Dependency Audit & Cleanup

**Goal**: Reduce bundle size and eliminate redundancy before optimizing.

### Remove / Replace

| Remove | Replace With | Reason |
|--------|-------------|--------|
| `react-toastify` | `sonner` (keep) | Duplicate, sonner is shadcn default |
| `react-slick` + `slick-carousel` | `embla-carousel-react` (keep) | Already used by shadcn carousel |
| `swiper` | `embla-carousel-react` | Third carousel lib |
| `@mui/material` + `@emotion/react` + `@emotion/styled` | `lucide-react` (keep) | Heavy for a few icons |
| `moment` | `date-fns` (keep) | 67kb saved, date-fns already installed |
| `animate.css` | Tailwind `animate-*` + `tailwindcss-animate` | Already covered |
| `highcharts` + `highcharts-react-official` | `recharts` (keep) | Lighter, React-native |
| `threejs-components` | — | Unused wrapper around three.js |

### Estimated Bundle Impact
- Removing MUI + Emotion: ~300KB
- Removing moment: ~67KB
- Removing duplicate carousels: ~80KB
- Removing highcharts: ~130KB
- **Total estimated savings: ~580KB**

### Tasks
- [ ] Audit each removed package — confirm no remaining usages
- [ ] Replace all MUI icon usages with lucide-react equivalents
- [ ] Replace all `moment()` calls with `date-fns` equivalents
- [ ] Replace all `react-toastify` calls with `sonner` `toast()`
- [ ] Unify carousel usage to `embla-carousel-react`
- [ ] Unify charts to `recharts`
- [ ] Run `next build` and verify bundle sizes with `@next/bundle-analyzer`

### Acceptance Criteria
- [ ] `package.json` has no duplicate-purpose libraries
- [ ] Build succeeds with no unused import warnings
- [ ] Bundle size reduced by target amount

---

## Phase 3 — Type System & Code Quality

**Goal**: Establish a real type foundation. Zero `any`. Consistent naming.

### New Type Structure
```
src/types/
  contracts.ts     - on-chain data shapes (Tier, Staker, Contributor, Order)
  api.ts           - API response types (LiveOrder, OrderHistory)
  ui.ts            - shared component prop interfaces
  index.ts         - re-exports all types
```

### Contract Types (contracts.ts)
```typescript
export interface Tier {
  returnInPercent: bigint;
  minStaked: bigint;
  lockPeriod: bigint;
}

export interface Staker {
  amount: bigint;
  tierId: bigint;
  startTime: bigint;
  endTime: bigint;
}

export interface Contributor {
  volume: bigint;
  count: bigint;
}
```

### Tasks

| # | Task |
|---|------|
| 3.1 | Create `src/types/` directory with above files |
| 3.2 | Enable `"strict": true` in `tsconfig.json` |
| 3.3 | Replace all `any` prop types with proper interfaces |
| 3.4 | Type all wagmi `useReadContract` return values |
| 3.5 | Fix typo: `SpahreAnimation.tsx` → `SphereAnimation.tsx` |
| 3.6 | Fix typo: `circular-roation/` → `circular-rotation/` |
| 3.7 | Delete `src/components/FloatingLines.tsx` (keep `common/floating-lines.tsx`) |
| 3.8 | Standardize file naming — components PascalCase, hooks camelCase |
| 3.9 | Add `eslint-plugin-@typescript-eslint` to enforce no-any rule |

### Naming Convention (enforced going forward)
```
Components:    PascalCase.tsx      (StatsCard.tsx, TierCard.tsx)
Hooks:         camelCase.ts        (useTokenBalance.ts)
Utils:         camelCase.ts        (formatAddress.ts)
Constants:     SCREAMING_SNAKE     (TOKEN_CONTRACT_ADDRESS)
Types:         PascalCase          (interface TierData)
```

### Acceptance Criteria
- [ ] `tsc --noEmit` passes with zero errors
- [ ] No `any` type in any file (ESLint enforced)
- [ ] No duplicate file/folder names
- [ ] All typo names corrected

---

## Phase 4 — Architecture Refactor

**Goal**: Proper separation of concerns. Logic out of pages. Server Components where possible.

### 4a. Custom Hooks Layer

Extract all contract interactions into dedicated hooks:

```
src/hooks/
  useTokenBalance.ts        - erc20 balanceOf for connected wallet
  useTokenPrice.ts          - getSaleTokenPrice from ICO contract
  useStakingTiers.ts        - getTierList + totalTierLenth
  useUserStaking.ts         - user2Staker + user2StakerList
  useUserEarnings.ts        - computed total earnings (spot + stake)
  useReferrer.ts            - getReferrer from contract
  useContributor.ts         - user2SaleType2Contributor
  useLiveOrders.ts          - (exists, needs typing + error handling)
  useOrders.ts              - (exists, needs typing + error handling)
  use-mobile.tsx            - (exists, keep)
  use-toast.ts              - (exists, replace with sonner)
```

Each hook follows this pattern:
```typescript
export function useTokenBalance() {
  const { address } = useAccount();
  const { data, isLoading, error } = useReadContract({ ... });
  return {
    balance: data ? formatEther(data) : '0',
    isLoading,
    error,
  };
}
```

### 4b. Server vs Client Boundary

Default all pages to Server Components. Only add `"use client"` to:
- Components that use `useState`, `useEffect`, `useRef`
- Components that use wagmi hooks
- Components with event handlers

```
Page (Server)
  └── DataProvider (Client) — fetches contract data
       └── PresentationComponent (Server or Client) — renders UI
```

### 4c. Component Reorganization

```
src/components/
  dashboard/
    stats/
      StatsCard.tsx
      StatsGrid.tsx
    referral/
      ReferralCard.tsx
      ReferralTable.tsx
      RefTable.tsx
  trading/
    MainChart.tsx
    MarketTable.tsx
    PredictionCard.tsx
    PriceStatics.tsx
    TradingHistory.tsx
  staking/
    TierCard.tsx
    TierGrid.tsx
    StakeDialog.tsx
  earning/
    EarningTable.tsx
  layout/
    Sidebar.tsx
    TopBar.tsx
    MobileMenu.tsx
    Footer.tsx
  marketing/              - (existing, reorganize internally)
  ui/                     - shadcn primitives only (untouched)
  common/
    floating-lines.tsx
    ComingSoon.tsx
    PageBox.tsx
```

### 4d. Fix Layout Hierarchy

Current (broken):
```
app/layout.tsx              - missing, handled per-layout
  dashboard/layout.tsx      - renders full <html><body> (WRONG)
```

Correct:
```
app/
  layout.tsx                - Root: <html>, <body>, fonts, ContextProvider
  (marketing)/
    layout.tsx              - Navbar + Footer only
    page.tsx
  dashboard/
    layout.tsx              - Sidebar + TopBar only (no html/body)
    page.tsx
    referral/page.tsx
    staking/page.tsx
    earning/page.tsx
    profile/page.tsx
    trading/page.tsx
    calculator/page.tsx
```

### Tasks

| # | Task |
|---|------|
| 4.1 | Create all hooks in `src/hooks/` |
| 4.2 | Remove wagmi calls from page components, use hooks instead |
| 4.3 | Create root `app/layout.tsx` that owns `<html><body>` |
| 4.4 | Fix `dashboard/layout.tsx` to be a plain layout (no html/body) |
| 4.5 | Reorganize component folders per structure above |
| 4.6 | Remove marketing `<Hero>` from dashboard home page |
| 4.7 | Remove `useState` from any Server Component |

### Acceptance Criteria
- [ ] No wagmi hooks called directly in page files
- [ ] Only one `<html>` tag in the entire rendered document
- [ ] All pages are Server Components by default
- [ ] Component folders reflect feature domain, not file type

---

## Phase 5 — Performance Optimization

**Goal**: Faster load times, smaller bundles, better Core Web Vitals.

### Tasks

| # | Optimization | Technique |
|---|-------------|-----------|
| 5.1 | Image optimization | Replace all `<img>` with `next/image` (width, height, priority flags) |
| 5.2 | Font optimization | Single font declaration in root layout only |
| 5.3 | Lazy load heavy components | `dynamic(() => import(...), { ssr: false })` for Three.js, charts |
| 5.4 | Memoize contract data transforms | `useMemo` for formatEther calculations |
| 5.5 | Stabilize callbacks | `useCallback` for event handlers passed as props |
| 5.6 | Standardize skeletons | Single Skeleton pattern from shadcn across all loading states |
| 5.7 | Prefetch dashboard nav | Add `prefetch` to sidebar Link components |
| 5.8 | Bundle analysis | Run `@next/bundle-analyzer`, fix top findings |
| 5.9 | Remove unused images | Audit `/public/images/` — delete unused assets |

### Dynamic Import Targets (heavy, non-SSR)
```typescript
const MainChart = dynamic(() => import('./MainChart'), { ssr: false });
const SphereAnimation = dynamic(() => import('./SphereAnimation'), { ssr: false });
const TokenomicsChart = dynamic(() => import('./Chart'), { ssr: false });
```

### Acceptance Criteria
- [ ] No raw `<img>` tags — all use `next/image`
- [ ] Three.js / heavy charts loaded lazily
- [ ] Lighthouse Performance score >= 80 on dashboard
- [ ] No layout shift (CLS < 0.1)

---

## Phase 6 — Dashboard UI Redesign

**Goal**: Modern, cohesive visual language across all dashboard pages.

### Design Tokens (tailwind.config.ts)
```typescript
colors: {
  brand: {
    blue: '#2865FF',
    red:  '#DD4242',
  },
  surface: {
    DEFAULT: '#15171C',
    muted:   'rgba(0,0,0,0.5)',
    border:  'rgba(40,101,255,0.3)',
  },
}

borderRadius: {
  card: '20px',
  pill: '40px',
  badge: '8px',
}
```

### Page Redesigns

#### Sidebar
- Replace gradient active state with left-border indicator line
- Smooth icon-only collapse with tooltip on hover
- Wallet connection status chip at bottom
- Mobile: slide-over drawer (not separate component)

#### Dashboard Home
- Glassmorphism stat cards with animated number counters (`@number-flow/react`)
- Portfolio sparkline inline in balance card
- Quick-action buttons: Buy, Stake, Refer
- Recent activity feed (last 5 transactions)

#### Trading Page
- Unified chart toolbar: timeframe (1H, 4H, 1D, 1W), indicator toggle
- Split-panel: chart left, order form right
- Live order table with real-time row highlights
- Status badges: Buy/Sell/Neutral with color coding

#### Staking Page
- Visual tier comparison: horizontal scrollable tier cards
- Active stakes table with countdown timer per stake
- Progress bar showing min stake threshold

#### Earning Page
- Total earnings breakdown: Spot vs Staking donut chart
- Earnings history chart (monthly/weekly toggle)
- Claimable rewards highlight card

#### Profile Page
- Avatar placeholder with wallet identicon
- Referral link copy widget with share buttons
- Referred-by address with ENS resolution attempt
- Stats row: total referrals, total volume

### Component Library Additions
```
src/components/ui/
  stat-card.tsx          - glassmorphism card with animated value
  tier-card.tsx          - staking tier display
  activity-item.tsx      - transaction feed row
  status-badge.tsx       - Buy/Sell/Neutral indicator
  countdown.tsx          - lockup period countdown
  copy-input.tsx         - input with copy button built in
```

### Acceptance Criteria
- [ ] Consistent use of design tokens — no one-off hex values inline
- [ ] All pages follow same card/spacing/typography scale
- [ ] Mobile responsive across all dashboard routes
- [ ] Dark mode tested and consistent

---

## Phase 7 — Quality Gates

**Goal**: Lock in quality so the codebase doesn't regress.

### ESLint Config Additions
```json
{
  "rules": {
    "@typescript-eslint/no-explicit-any": "error",
    "no-console": "error",
    "@next/next/no-img-element": "error",
    "react-hooks/exhaustive-deps": "warn",
    "react-hooks/rules-of-hooks": "error"
  }
}
```

### Missing Route Files (add to all dashboard routes)

```
src/app/dashboard/
  loading.tsx              - skeleton layout matching the page
  error.tsx                - error boundary with retry button
  referral/
    loading.tsx
    error.tsx
  staking/
    loading.tsx
    error.tsx
  earning/
    loading.tsx
    error.tsx
  trading/
    loading.tsx
    error.tsx
  profile/
    loading.tsx
    error.tsx
```

### Tasks

| # | Task |
|---|------|
| 7.1 | Add `eslint-plugin-@typescript-eslint` + configure rules |
| 7.2 | Add Prettier config + format entire codebase |
| 7.3 | Add Husky pre-commit: lint + `tsc --noEmit` |
| 7.4 | Add `loading.tsx` for all dashboard routes |
| 7.5 | Add `error.tsx` for all dashboard routes |
| 7.6 | Add `not-found.tsx` for dashboard scope |
| 7.7 | Write `.env.example` with all required variables documented |
| 7.8 | Update `README.md` with setup instructions |

### Acceptance Criteria
- [ ] Pre-commit hook blocks commits with lint errors or type errors
- [ ] Every dashboard route has a loading skeleton
- [ ] Every dashboard route has an error boundary
- [ ] `.env.example` documents all required env vars

---

## Execution Timeline

```
Day 1    Phase 1 — Critical bug fixes & security
Day 2    Phase 2 — Dependency cleanup
Day 3    Phase 3 — Type system & naming
Day 4-5  Phase 4 — Architecture refactor
Day 6    Phase 5 — Performance optimization
Day 7-9  Phase 6 — Dashboard UI redesign
Day 10   Phase 7 — Quality gates
```

## Progress Tracker

| Phase | Status | Notes |
|-------|--------|-------|
| Phase 1 — Bug Fixes & Security | Complete | All 7 tasks done |
| Phase 2 — Dependency Cleanup | Complete | All packages removed, code migrated |
| Phase 3 — Type System | Complete | Types created, any eliminated, files renamed |
| Phase 4 — Architecture | Complete | Custom hooks, duplicate ContextProvider removed |
| Phase 5 — Performance | Complete | next/image everywhere, lazy dynamic imports, useCallback |
| Phase 6 — UI Redesign | Complete | Design tokens, sidebar, dashboard, staking, earning, profile |
| Phase 7 — Quality Gates | Complete | ESLint rules, Prettier, Husky, loading/error/not-found, README |
