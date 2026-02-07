# P2P Onramp Reputation Score

**ETHGlobal HackMoney 2026** — Bring your P2P trading reputation on-chain without revealing your identity.

[![Sui](https://img.shields.io/badge/Blockchain-Sui-4DA2FF)](https://sui.io)
[![Reclaim](https://img.shields.io/badge/zkTLS-Reclaim%20Protocol-8B5CF6)](https://reclaimprotocol.org)
[![Next.js](https://img.shields.io/badge/Frontend-Next.js%2014-000)](https://nextjs.org)

---

## The Problem

15M+ P2P traders lost years of built reputation when LocalBitcoins and Paxful shut down. Reputation on centralized exchanges is locked — you can't take it with you, and counterparties on other platforms have no way to verify your track record.

## The Solution

A privacy-preserving system that lets Binance P2P merchants prove their trading reputation on-chain without exposing their Binance identity.

```
Binance P2P merchant → zkTLS proof via Reclaim → Nullifier (privacy layer) → Sui attestation
```

**How it works:**

1. **Connect** your Sui wallet
2. **Verify** your Binance account via Reclaim Protocol's zkTLS attestor network
3. **Review** your extracted reputation metrics (completion rate, positive feedback, orders, merchant tier)
4. **Mint** a privacy-preserving attestation on Sui — your reputation is on-chain, your identity stays hidden

**What goes on-chain:** Completion rate, positive rate, monthly orders, merchant tier, user grade, and a nullifier (anonymous hash). **What doesn't:** Your Binance nickname, user ID, email, or any identifying information.

---

## Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Frontend | Next.js 14 + TypeScript | Server components, API routes, fast iteration |
| Proof Generation | Reclaim Protocol SDK | zkTLS proofs — verifies data without API access |
| Blockchain | Sui (Move) | Sub-second finality, <$0.001 per transaction, object-centric model |
| Wallet | @mysten/dapp-kit | Native Sui wallet integration |
| Privacy | Nullifier-based (keccak256) | `hash(userId + walletAddress)` = unlinkable identity |
| Styling | Tailwind CSS | Custom dark design system |

---

## Quick Start

```bash
# Clone and install
git clone https://github.com/Lauman/ethglobal-hackmoney-hackathon-2026.git
cd ethglobal-hackmoney-hackathon-2026/src
npm install

# Set up environment
cp .env.local.example .env.local

# Run
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — the `.env.local.example` comes pre-configured with working testnet credentials.

**Requirements:** Node.js 18+, a Sui wallet browser extension ([Sui Wallet](https://chromewebstore.google.com/detail/sui-wallet/opcgpfmipidbgpenhmajoajpbobppdil))

---

## Project Structure

```
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Landing page
│   │   ├── layout.tsx                  # Root layout + fonts
│   │   ├── globals.css                 # Design system + animations
│   │   ├── api/
│   │   │   ├── proof/auth/route.ts     # Reclaim auth proof endpoint
│   │   │   └── reputation/route.ts     # Binance P2P data fetcher
│   │   └── app/
│   │       ├── page.tsx                # Main app flow (7 steps)
│   │       ├── layout.tsx              # App layout
│   │       └── providers.tsx           # Sui wallet providers
│   │
│   ├── components/
│   │   ├── app/                        # App flow components
│   │   │   ├── WalletConnect.tsx       # Sui wallet connection
│   │   │   ├── ProofForm.tsx           # Advertiser ID input
│   │   │   ├── AuthVerification.tsx    # QR code auth step
│   │   │   ├── ReputationDisplay.tsx   # Reputation metrics grid
│   │   │   ├── PrivacyConfirmation.tsx # Nullifier explanation + consent
│   │   │   ├── MintButton.tsx          # On-chain mint with Reclaim verification
│   │   │   ├── DevMintButton.tsx       # Testnet mint (skips Reclaim verify)
│   │   │   └── SuccessDisplay.tsx      # Attestation card + share
│   │   └── landing/                    # Landing page sections
│   │       ├── Hero.tsx
│   │       ├── Features.tsx
│   │       ├── HowItWorks.tsx
│   │       ├── Stats.tsx
│   │       └── Footer.tsx
│   │
│   └── lib/
│       ├── reclaim.ts                  # Reclaim SDK, proof parsing, data extraction
│       ├── sui.ts                      # Sui transaction builder + contract calls
│       ├── nullifier.ts                # keccak256 nullifier + proof hash generation
│       └── types.ts                    # TypeScript interfaces
│
└── move/
    ├── sources/reputation.move         # ReputationAttestation + NullifierRegistry
    ├── tests/reputation_tests.move     # Move unit tests
    ├── Move.toml                       # Package manifest
    └── Published.toml                  # Deployed addresses
```

---

## Smart Contract

The Move contract implements two key structures:

**ReputationAttestation** — An owned object containing reputation metrics and a nullifier (no identity data).

**NullifierRegistry** — A shared object that tracks used nullifiers to prevent double-minting. One attestation per Binance account per wallet.

The contract supports two minting paths:
- `mint_attestation_with_verified_proof` — Full on-chain Reclaim proof verification (production)
- `mint_attestation_for_testing` — Skips Reclaim verification (testnet development)

### Deployed Addresses (Testnet)

| Contract | Address |
|----------|---------|
| Reputation Package | `0x5620b5b7515f2785b20e81031663ff22abc204395d0c13d96e165ec24f3d0102` |
| Nullifier Registry | `0xdd2b31c8cfdceb6ccab306116b6c1df911d6274aefc10f31765dec4156ea8d9b` |
| Reclaim Manager | `0x5703acbb07aef139ef30b70cd3d308e8985e7abd8edfa2ba6f426e4e4ae1730f` |

### Build & Deploy

```bash
cd move
sui move build
sui move test
sui client publish --gas-budget 100000000
```

---

## Privacy Model

The core innovation is the nullifier-based privacy layer:

```
nullifier = keccak256(binanceUserId + walletAddress)
```

This creates a deterministic but unlinkable identifier:
- **Deterministic:** Same Binance account + same wallet always produces the same nullifier → prevents double-minting
- **Unlinkable:** Given a nullifier, you cannot reverse-engineer the Binance user ID or prove which account it belongs to
- **Wallet-bound:** Different wallets produce different nullifiers for the same Binance account

The on-chain attestation stores only the nullifier and reputation metrics — never the Binance nickname, user ID, or any identifying information.

---

## Reputation Metrics

The system extracts 8 fields from Binance P2P via Reclaim's zkTLS attestor network:

| Metric | Description | Example |
|--------|-------------|---------|
| Completion Rate | % of orders completed | 100% |
| Positive Rate | % positive feedback | 95.8% |
| Monthly Orders | Orders in current month | 72 |
| Merchant Verified | KYC-verified merchant | Yes |
| Merchant Tier | MASS_MERCHANT / PRO_MERCHANT | MASS_MERCHANT |
| User Grade | Platform trust level (1-5) | 3 |
| Account Active | Not blocked/suspended | Yes |
| User ID | Used only for nullifier (never stored) | — |

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                       User's Browser                          │
│                                                               │
│  ┌─────────────┐    ┌──────────────┐    ┌─────────────────┐ │
│  │  Sui Wallet  │    │ Reclaim SDK  │    │  Next.js App    │ │
│  │  (dapp-kit)  │    │   (zkTLS)    │    │  (React + API)  │ │
│  └──────┬───────┘    └──────┬───────┘    └────────┬────────┘ │
└─────────┼───────────────────┼─────────────────────┼──────────┘
          │                   │                     │
          ▼                   ▼                     ▼
┌─────────────────┐  ┌────────────────┐   ┌──────────────────┐
│  Sui Blockchain  │  │ Reclaim        │   │  Binance P2P     │
│                  │  │ Attestor       │   │  (via attestor)  │
│  Attestation +   │  │ Network        │   │                  │
│  Nullifier       │  │                │   │  Reputation data │
│  Registry        │  │  zkTLS proofs  │   │  extracted       │
└─────────────────┘  └────────────────┘   └──────────────────┘
```

**Key design decisions:**
- No backend server — everything runs client-side or on-chain
- Two-step verification: public reputation fetch + authenticated session proof
- On-chain Reclaim proof verification via the Reclaim Move SDK on Sui
- Nullifiers computed client-side using @noble/hashes (replaced ethers.js for bundle size)

---

## Commands

```bash
# Development
npm run dev              # Start dev server at localhost:3000
npm run build            # Production build
npx tsc --noEmit         # Type check

# Move contracts
sui move build           # Compile
sui move test            # Run tests
sui client publish --gas-budget 100000000  # Deploy

# Sui CLI
sui client faucet        # Get testnet SUI
sui client active-address
sui client objects
```

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| "Merchant not found" | Check nickname spelling (case-sensitive), merchant must have active ads |
| Wallet won't connect | Install Sui Wallet extension, refresh page, ensure testnet network |
| Proof times out | Scan QR within 5 minutes, complete full verification on phone |
| Mint fails | Get testnet SUI via `sui client faucet`, check nullifier not already used |
| Build errors | Delete `src/.next/` and rebuild |

---

## Team

Built for ETHGlobal HackMoney 2026.

## License

MIT
