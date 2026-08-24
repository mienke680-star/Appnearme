# Nearby — Local Business Directory

A cross-platform (iOS + Android + Web) local business directory app: searchers
find and contact verified local businesses; business owners verify their
identity, build a listing, and pay a recurring subscription to appear in
search results for their chosen areas.

This repo contains two projects:

```
mobile/    Expo (React Native) app — the actual product, single codebase for iOS/Android/web
backend/   Express + Prisma API scaffold — data model, PayFast + verification webhook handling
```

## Quick start — mobile app

```bash
cd mobile
npm install
npx expo start          # then press i / a / w, or scan the QR code with Expo Go
```

The app runs today with **zero external services configured** — auth,
businesses, reviews, messaging, verification, and payments are all backed by
a local mock data layer (`src/context/AppDataContext.tsx`,
`src/context/AuthContext.tsx`) persisted to on-device storage. Sign up, pick
either role, and the whole flow — including the business owner onboarding —
works end to end without any API keys. See **What's mocked vs. real**
below before shipping.

## Quick start — backend

```bash
cd backend
npm install
cp .env.example .env    # fill in DATABASE_URL at minimum
npx prisma generate
npx prisma migrate dev  # needs a real Postgres instance
npm run dev
```

The backend is a working Express + Prisma scaffold matching the same data
model as the app's mock layer, with real logic for the parts that are worth
getting right up front — the PayFast ITN signature/verification checklist in
particular. It has **not been wired up to the mobile app yet**; the app
talks to its own local mock layer today. Point the app at it once you have
a real Postgres + auth provider running (see checklist below).

## Design system

- **Colors**: deep teal `#0E6973` / mid teal `#118C8C` / seafoam `#BAD9CE` /
  mist `#E4F0EA` / gold `#F2BB16` / amber `#BF820F` / ink `#0A3A3D` / slate
  `#5C7A78`, defined once in `mobile/src/theme/colors.ts` as semantic tokens
  (`textPrimary`, `buttonPrimaryBg`, `verifiedBg`, …) rather than raw colors,
  because gold and amber both fail WCAG AA as small text on white — the
  token layer makes the safe pairings (e.g. ink text on a gold badge, 7:1)
  the only ones components can reach for. See the comments in that file for
  the actual contrast ratios checked.
- **Type**: Fraunces (display/headings) + Inter (body/UI), loaded via
  `@expo-google-fonts` in `App.tsx`.
- **Motion**: shimmering gradient + drifting orbs on sign-in
  (`screens/auth/AnimatedAuthBackground.tsx`), staggered card entrance on
  search results, a contour-line graphic that draws itself in on the
  business profile (`components/ContourLine.tsx`), a pulsing ripple behind
  the Call button (`components/PulsingRipple.tsx`), animated typing dots
  while waiting for a reply, a sliding gold tab-bar indicator
  (`navigation/TabBar.tsx`), and press/scale feedback on every tappable
  surface via one shared `AnimatedPressable`.

  Motion note: `components/FadeSlideIn.tsx` drives fades/slides by hand
  (`useSharedValue` + `useAnimatedStyle`) rather than Reanimated's
  `entering`/layout-animation API. That API was tried first and dropped —
  on react-native-web it snapshots the element into `position: absolute`
  with fixed coordinates for the animation and doesn't reliably restore
  normal flow afterward, which surfaced as list rows silently overlapping a
  few seconds after mount. Worth re-checking if you upgrade
  `react-native-reanimated`.

## Architecture (mobile)

- `src/theme/` — colors, type scale, spacing tokens.
- `src/types/` — the shared data model (`User`, `Business`, `Review`,
  `Conversation`, `Message`, `Subscription`, …), matching the shape in the
  build brief and the Prisma schema in `backend/prisma/schema.prisma`.
- `src/data/mockData.ts` — seed businesses/reviews/photos so the app has
  real-feeling content on first launch (Cape Town suburbs, real-ish
  category mix, a deliberate spread of verified/unverified and
  active/pending/failed subscription states so every status UI is reachable
  without hand-crafting test accounts).
- `src/context/AuthContext.tsx` — mock auth (email/password stored in
  AsyncStorage, **not** hashed — this is a stand-in for Supabase/Firebase
  Auth, not a real auth system; see checklist).
- `src/context/AppDataContext.tsx` — the mock "backend": businesses,
  reviews, conversations/messages (with a simulated typing-then-auto-reply
  from the business side), saved businesses, and the verification/
  subscription state machines, all persisted locally. `isOnboardingComplete()`
  and the search filter's `subscriptionStatus === 'active'` check are where
  the core business rules ("must verify + subscribe to appear in search")
  actually live — read those before changing the onboarding flow.
- `src/navigation/` — root switch between Auth / business-owner Onboarding /
  Main (tabs), driven entirely by auth + business state, not manual
  `navigate()` calls between those three trees.
- `src/screens/` — one folder per flow (`auth`, `search`, `business`,
  `messages`, `onboarding`, `listing`, `account`).

## What's mocked vs. real

| Area | Status |
|---|---|
| Auth | Mocked (local, plaintext). Needs Supabase Auth or Firebase Auth. |
| Businesses / reviews / messages / saved | Mocked (local, persisted). Backend scaffold + Prisma schema exist in `backend/`, not yet wired to the app. |
| Location | **Real** — `expo-location`, requested contextually on the Search screen, used for live "nearest" sort + distance display. |
| Maps | Not implemented — no `react-native-maps` embed (it needs a custom dev client + Google Maps API key, which Expo Go can't run). "Nearest" sort/distance is real; a visual map view is a follow-up. |
| Reviews | Individual, never averaged-only — by construction: `Business.ratingAverage`/`reviewCount` are derived from the `Review[]` list, never stored as the source of truth. |
| Messaging | Real in-app UI/state; the "business replies" are a canned auto-responder standing in for a second real user. Not connected to Firestore/Stream Chat. |
| Call button | **Real** — native `tel:` deep link via `Linking.openURL`. |
| ID verification | UI + status machine are real and fully reachable (pending/verified/failed, with a failure reason and resubmit flow); document "upload" is a simulated tap, and outcomes are either a timed auto-resolve or a sandbox-only "simulate failure" link — there is no Smile ID/Onfido SDK call. `backend/src/routes/verification.ts` has the webhook receiver shape. |
| Payments | Same pattern as verification: a real pending → active/failed state machine with clear status and a retry path, but "Pay with PayFast" doesn't hit PayFast — it's a timed simulation plus a sandbox "simulate failure" link. `backend/src/lib/payfast.ts` has a real signature-generation + ITN-verification implementation ready to wire up. |
| Subscription plan → search visibility | **Real rule, mocked data** — a business only appears in search once `subscriptionStatus === 'active'`, and plan tier (local/growth/region) genuinely affects placement order in `AppDataContext.searchBusinesses`. |

## Environment variables you'll need to go live

**Mobile** (`app.json` / EAS secrets, once real providers are wired in):
- Supabase or Firebase project keys (auth)
- Google Maps API key (if you add `react-native-maps`)
- Stream Chat key, or your Firestore config (messaging)
- Smile ID / Onfido public/client key (verification SDK)

**Backend** (`backend/.env`, see `.env.example`):
- `DATABASE_URL` — Postgres connection string
- `PAYFAST_MERCHANT_ID` / `PAYFAST_MERCHANT_KEY` / `PAYFAST_PASSPHRASE` —
  from your PayFast merchant account (FICA-verified: business registration,
  proof of address, bank confirmation letter)
- `VERIFICATION_WEBHOOK_SECRET` — from Smile ID/Onfido's webhook config
- `JWT_SECRET` — only if you don't switch `middleware/auth.ts` to verify
  Supabase/Firebase's own tokens (recommended — see the TODO in that file)

## Go-live checklist

Roughly the "build order" from the brief, with what's already done:

1. ✅ Auth + user type split — UI done, needs a real auth provider swapped in
   for `AuthContext.tsx`.
2. ✅ Search + business profile — done, on mock data.
3. ✅ Business owner listing creation flow — done.
4. ✅ Reviews (individual, not averaged) — done.
5. ✅ Messaging — UI/state done; swap the mock auto-reply for Firestore or
   Stream Chat to get a real second participant.
6. ✅ Location integration — real geolocation + distance/nearest sort; add
   `react-native-maps` (needs a custom dev client) for an actual map view.
7. ⬜ PayFast subscriptions — signature + ITN handling written and typed,
   **not tested against a live PayFast sandbox account yet**. Do that before
   trusting it: PayFast publishes a sandbox ITN simulator, and their
   signature docs are the source of truth over any comment in this repo.
8. ⬜ ID verification provider — needs an actual Smile ID or Onfido account
   and their client SDK dropped into `VerificationUploadScreen.tsx` in
   place of the two "tap to add" tiles.
9. ✅ Polish animations — done, see Design system above.
10. ⬜ App Store / Play Store submission — not started. Note for App Review:
    subscriptions are for the business owner's own listing placement, not a
    digital good/service consumed in-app by the payer, which is the same
    "physical goods and services" exception Airbnb/Indeed rely on — see the
    brief for the exact framing to give reviewers if they push back.

## Known simplifications worth knowing about

- Auth passwords are stored in plaintext in local device storage. Fine for a
  demo with no real backend; must not ship.
- A business's `areas[]` (areas served) isn't currently capped by its
  subscription plan's area limit — the plan only affects placement
  ordering, not which areas actually show the listing. Worth deciding
  before launch whether that should be enforced.
- "Nearest" sort uses a fixed lookup of approximate coordinates per named
  area (see `AREA_COORDS` in `mobile/src/data/mockData.ts`), not per-business
  geocoding — fine for the seeded demo areas, not for real business
  addresses.
