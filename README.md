# Nearby — Local Discovery Platform

A cross-platform (iOS + Android + Web) app for finding and connecting with
almost anything local — businesses, individual professionals, products and
services, not just a directory listing. Searchers discover, contact, and
review; business owners verify their identity, build a listing, and pay a
recurring subscription to appear in search results for their chosen areas.

**Brand**: "Nearby Green" (`#62E142`) on warm-white/charcoal, replacing the
original teal/gold "pool/citrus" palette — see **Design system** below. The
product vision has also expanded well beyond a directory (natural-language
search, an AI assistant called "Ask Pinn", request/quote marketplace flows,
multi-tier verification, maps, business CRM, monetization tiers — see
**Roadmap / what's built vs. deferred**). This build covers the rebrand and
navigation restructure in full, plus the pieces of the wider vision that
don't depend on a feature not yet built; everything else has a clearly
labeled placeholder screen so the tab structure matches the brief today
without pretending unbuilt features are real.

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

- **Colors**: Nearby Green `#62E142` / Deep Forest `#163B2A` / Charcoal
  `#202420` / Warm White `#FAFBF8` / Pure White `#FFFFFF` / Soft Grey
  `#EEF1ED` / Highlight Yellow `#FFD85A`, defined once in
  `mobile/src/theme/colors.ts` as semantic tokens (`textPrimary`,
  `buttonPrimaryBg`, `verifiedBg`, `activeNav`, `brandDark`, …) rather than
  raw colors. Nearby Green and Highlight Yellow both fail WCAG AA/non-text
  contrast as a foreground color on light backgrounds (~1.7:1 and ~1.4:1) —
  per the brand brief's own instruction ("never wash a whole screen in
  green"), they're **background-only** accents (CTA buttons, verified
  badges, active-nav indicator, selected chips), always paired with
  Charcoal text/icons on top. `brandDark` (Deep Forest) is the "safe on
  light backgrounds" brand color for anything that needs to be read as
  text, an icon, a spinner, or a chat bubble — see the comments in
  `colors.ts` for the actual contrast ratios checked and the full
  role-by-role reasoning.
- **Type**: Plus Jakarta Sans (display/headings) + Inter (body/UI), loaded
  via `@expo-google-fonts` in `App.tsx`.
- **Motion**: a barely-there pale-mint gradient breathing in and out plus
  soft drifting green/yellow orbs on sign-in
  (`screens/auth/AnimatedAuthBackground.tsx` — deliberately subtle, not the
  saturated gradient the old teal brand used, per "never wash a whole
  screen in green"), staggered card entrance on search results, a
  contour-line graphic that draws itself in on the business profile
  (`components/ContourLine.tsx`), a pulsing ripple behind the Call button
  (`components/PulsingRipple.tsx`), animated typing dots while waiting for
  a reply, a sliding green tab-bar indicator (`navigation/TabBar.tsx`), and
  press/scale feedback on every tappable surface via one shared
  `AnimatedPressable`.
  Motion note: `components/FadeSlideIn.tsx` drives fades/slides by hand
  (`useSharedValue` + `useAnimatedStyle`) rather than Reanimated's
  `entering`/layout-animation API. That API was tried first and dropped —
  on react-native-web it snapshots the element into `position: absolute`
  with fixed coordinates for the animation and doesn't reliably restore
  normal flow afterward, which surfaced as list rows silently overlapping a
  few seconds after mount. Worth re-checking if you upgrade
  `react-native-reanimated`.
- **Pinn (mascot)**: illustrated — the official reference sheet
  (`docs/pinn/pinn-character-reference.png`) is now in the repo. Five poses
  are cropped straight out of it into `mobile/assets/pinn/` (happy bust,
  wave, neutral front view, thumbs-up, walking) and rendered through
  `components/PinnImage.tsx`, which is the only place a pose name maps to
  an image file — never regenerate or redraw Pinn; if a new pose is needed,
  it has to come from another official reference sheet cropped the same
  way. Live today in `ComingSoon.tsx` (Post/Business/Create/Ask Pinn),
  the brief's specific empty-state moments (`EmptyState`'s `pinnPose` prop —
  Explore no-results, Saved empty, Messages/inbox empty), and small
  celebration touches on the verification/subscription "active" status
  cards. Sizing follows the brief's small/medium/large rules
  (`PinnImage`'s `size` prop).

## Architecture (mobile)

- `src/theme/` — colors, type scale, spacing tokens.
- `src/types/` — the shared data model (`User`, `Business`, `Review`,
  `Conversation`, `Message`, `Subscription`, …), matching the shape in the
  build brief and the Prisma schema in `backend/prisma/schema.prisma`. Both
  `User` and `Business` carry a `username` (Nearby ID, e.g. `@thandiwe`),
  auto-generated and de-duplicated by `src/lib/username.ts` — see the
  Nearby ID entry in the roadmap below for what's not built yet (QR
  codes/deep links).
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
  `navigate()` calls between those three trees. Main is a 5-tab bottom bar
  per role, matching the brand brief exactly: **searchers** get
  Home / Explore / Post / Saved / Profile — note there's deliberately no
  Messages tab for this role; messaging lives inside Profile instead, per
  the brief's own nav spec. **Business owners** get
  Home / Business / Create+ / Messages / Profile. Both roles' tab screens
  are declared on one `MainTabParamList`; `MainTabNavigator` renders only
  the 5 that apply to the signed-in role. `navigation/types.ts` documents
  the fragment-intersection pattern used to type screens (like
  `BusinessProfileScreen`/`ThreadScreen`/the onboarding screens) that are
  mounted in more than one stack.
- `src/screens/` — one folder per flow (`auth`, `home`, `search`,
  `business`, `messages`, `onboarding`, `listing`, `saved`, `post`,
  `businesstools`, `create`, `account`). `post`/`businesstools`/`create`
  are placeholder screens (see roadmap) — everything else is fully wired
  to the mock data layer.

## Roadmap / what's built vs. deferred

The product brief describes a much bigger platform than a directory —
natural-language search, an AI assistant, a request/quote marketplace,
services and products as first-class listings, multi-tier verification,
Nearby ID + QR sharing, a live map, business analytics/CRM, notification
preferences, monetization tiers, and safety tooling. That's a multi-phase
build. This pass did the rebrand (colors, type, motion) and the full
navigation restructure to the brief's exact tab layout, plus every piece of
that wider vision that doesn't depend on a not-yet-built data model or
backend. The rest gets an honest, on-brand "Coming soon" screen
(`components/ComingSoon.tsx`) rather than a half-wired feature, so the nav
matches the brief today without pretending something works that doesn't.

| Feature (brief section) | Status |
|---|---|
| Rebrand (colors, type, motion) | ✅ Done — see Design system above. |
| 5-tab navigation per role | ✅ Done — see Architecture above. |
| Nearby ID (`@username`) | ✅ Done — auto-generated, shown on profile/business screens. QR code generation + deep-link preview pages are not built. |
| Search by need / natural language | ⬜ Not started. Explore search today is name/category/area substring matching, not intent parsing. |
| Ask Pinn (AI assistant) | ⬜ Entry point only (Home screen pill + modal placeholder). Product decision already made for when this is built: a **real Claude API call** through the backend (needs `ANTHROPIC_API_KEY` as a secret), not a scripted keyword matcher. |
| Post a Request + provider responses | ⬜ Placeholder screen only (`screens/post/PostScreen.tsx`). No request data model, no provider-side "new request nearby" flow. |
| Quotes | ⬜ Not started — no `Quote` type/screens yet. Depends on Post a Request existing first. |
| Services & products as individual listings | ⬜ Placeholder screen only (`screens/businesstools/BusinessToolsScreen.tsx`). `Business` is still one listing with a category, not a container of individually-listable services/products with their own price/availability. |
| Two-way ratings (business rates customer) | ⬜ Not started — reviews are still one-directional (customer → business). |
| Multi-level verification badges | ⬜ Not started — `verificationStatus` is still a single not_started/pending/verified/failed enum, not independently-tracked Identity/Contact/Business/Credentials/Address checks. Tapping the verified badge doesn't yet show what was actually confirmed. |
| Map view | ⬜ Not implemented — see the Maps row below. |
| Business dashboard / analytics | ⬜ Not started — no profile-views/search-appearances/response-rate tracking. |
| Business CRM pipeline | ⬜ Not started. |
| Notification preferences / weekly digest | ⬜ Not started — no push notifications wired up at all yet. |
| Monetization tiers (Free/Pro) | ⬜ Not started — the existing Local/Growth/Region plans are about *search placement*, not a Pro feature tier. |
| Safety & reporting (block/report) | ⬜ Not started. |
| Deep links / shareable profile previews | ⬜ Not started — `scheme: "nearby"` is registered in `app.json` but nothing generates or handles a shareable link yet. |
| Pinn illustrated mascot | ✅ Done — the reference sheet arrived in a follow-up message; 5 poses are cropped and wired in. Only the 3 poses shown in the reference sheet as full-body ("wave", "front", "thumbsup"/"walk") exist — more poses (e.g. a literal "thinking" or "map" pose called for in a couple of brief moments) need another official reference sheet, not new art generated here. See Design system above. |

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
