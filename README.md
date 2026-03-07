# Physio Coin — Next.js App

A Next.js 15 / React 19 web app for the Physio Coin ICO dashboard and marketing site.

## Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS + shadcn/ui |
| Web3 | wagmi v2 + viem + @reown/appkit |
| State / fetching | TanStack Query v5 |
| Charts | recharts |
| Animation | framer-motion, tailwindcss-animate |
| Toasts | sonner |
| Carousel | embla-carousel-react |

## Getting started

### 1. Clone and install

```bash
git clone <repo-url>
cd physiocoin
yarn install
```

### 2. Environment variables

```bash
cp .env.example .env.local
```

Fill in the required values:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_PROJECT_ID` | Reown (WalletConnect) project ID — get one at [cloud.reown.com](https://cloud.reown.com) |
| `NEXT_PUBLIC_BSC_RPC_URL` | BSC mainnet RPC URL (Alchemy or public endpoint) |

### 3. Run dev server

```bash
yarn dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Build

```bash
yarn build
yarn start
```

## Project structure

```
src/
  app/
    layout.tsx              # Root layout — fonts, ContextProvider, Toaster
    (marketing)/            # Public marketing pages
      layout.tsx            # Navbar + Footer
      page.tsx              # Landing page
    dashboard/              # Authenticated dashboard
      layout.tsx            # TopBar + Sidebar wrapper
      page.tsx              # Dashboard home
      staking/
      earning/
      referral/
      trading/
      calculator/
      profile/
  components/
    dashboard/              # Dashboard-specific components
    marketing/              # Marketing page components
    sidebar/                # TopBar, Sidebar, Footer
    ui/                     # shadcn primitives + custom atoms
  hooks/                    # Custom wagmi / contract hooks
  constants/                # Contract addresses + ABIs
  types/                    # Shared TypeScript interfaces
  utils/                    # Pure utility functions
```

## Scripts

```bash
yarn dev          # Start dev server
yarn build        # Production build
yarn lint         # ESLint check
yarn lint:fix     # ESLint auto-fix
yarn typecheck    # tsc --noEmit
```

## Pre-commit hooks

Husky runs `lint-staged` (ESLint + Prettier on staged files) and `tsc --noEmit` before every commit.

## Contract addresses (BSC Mainnet)

| Contract | Address |
|----------|---------|
| Token | `0x141A753ebE663B653C7675D54D54c2e795162dee` |
| ICO | `0x2125f31B765a709fE7acC781BDA942836B4110Cc` |
| Referral | `0x9E5b8a10d47B8eb8A3abA5f6e2A7F07281313867` |
| Staking | `0xc03FBB73EF9625d1129481C06f78658E85A407e6` |
