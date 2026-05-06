# PayGate — Payment Gateway UI

A production-grade Payment Gateway UI built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, and **Zustand** for global state management.

## Features

- **Live card preview** — updates in real time as the user types
- **Card type detection** — Visa, Mastercard, Amex detected from first digits
- **Auto-formatting** — card number spaces every 4 digits (Amex: 4-6-5 format)
- **Real-time validation** — per-field, on blur and on type after first touch
- **Full payment lifecycle** — Idle → Processing → Success / Failed / Timeout
- **AbortController timeout** — frontend cancels requests after 6 seconds
- **Retry logic** — up to 3 attempts per transaction with same transaction ID
- **Idempotency** — `crypto.randomUUID()` generated once per payment, reused on retries
- **Transaction history** — persists across page refreshes via `localStorage`
- **Accessible** — `aria-describedby`, `aria-live`, `aria-invalid`, focus management after state transitions
- **Responsive** — works at 375px (mobile) through 1280px (desktop)

## Tech Stack

| Concern | Choice | Reason |
|---|---|---|
| Framework | Next.js 14 (App Router) | Server components, Route Handlers, file-based routing |
| Language | TypeScript (strict, no `any`) | Type safety across all layers |
| Styling | Tailwind CSS | Utility-first, no runtime CSS-in-JS overhead |
| State | Zustand | Lightweight, minimal boilerplate vs Redux Toolkit; easy to inspect |
| Icons | Lucide React | Tree-shakeable, consistent outline style |

## Project Structure

```
src/
├── app/
│   ├── api/pay/route.ts     # Mock gateway Route Handler
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── CardInput.tsx        # Form fields with validation display
│   ├── CardPreview.tsx      # Live card visual
│   ├── PaymentGateway.tsx   # Orchestrator / page shell
│   ├── StatusScreen.tsx     # Processing / Success / Failed / Timeout UI
│   └── TransactionHistory.tsx
├── hooks/
│   ├── useFormValidation.ts # Field state, error tracking, touched state
│   └── usePayment.ts        # API call, AbortController, store updates
├── store/
│   └── paymentStore.ts      # Zustand store — payment lifecycle + history
├── types/
│   └── index.ts             # All TypeScript interfaces
└── utils/
    ├── formatters.ts        # Card formatting, currency, timestamps
    ├── storage.ts           # localStorage helpers
    └── validators.ts        # Field-level validation + Luhn check
```

## Setup

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Mock Gateway Behaviour

The `/api/pay` Route Handler simulates:

| Outcome | Probability | Response delay |
|---|---|---|
| Success | ~60% | ~1.8–2.2 s |
| Failed (with reason) | ~25% | ~1.4–2.0 s |
| Timeout (slow response) | ~15% | 9 s (frontend aborts at 6 s) |

**Test cards:**
- Any 16-digit number starting with `4` → Visa
- Starting with `5[1-5]` → Mastercard
- Starting with `34` or `37` → Amex (15 digits, 4-digit CVV)
- Use a future expiry date (e.g. `12/29`) and any CVV

## Assumptions

1. No actual payment processor integration — all gateway logic is mocked server-side.
2. Card numbers pass a Luhn check in addition to length/prefix validation.
3. History is stored in `localStorage` — cleared on `clearTransactions()` action or browser data wipe.
4. Currency selection changes the label only; no real FX conversion.

## What I'd Improve With More Time

- **Unit tests** — Jest + React Testing Library for validators, hooks, and components
- **E2E tests** — Playwright covering the full payment lifecycle
- **Animations** — Framer Motion for card flip, state transitions, list item entries
- **Receipt page** — `/receipt/[txId]` shareable success page
- **Webhook simulation** — SSE endpoint to push async payment status updates
- **Error boundary** — React `ErrorBoundary` wrapping the gateway
- **Rate limiting** — middleware to prevent brute-force on `/api/pay`
- **i18n** — currency formatting per locale using `Intl.NumberFormat`
- **Dark/light mode toggle** — currently dark-only
# Card-Payment-Gateway
