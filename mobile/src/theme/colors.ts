// Brand palette — "Nearby Green" identity per the rebrand brief.
// Green is used STRATEGICALLY (CTAs, active nav, map pins, selected filters,
// success/verification states) — never as a screen background. Most surfaces
// stay warm white / pure white with dark (charcoal) typography.
export const palette = {
  nearbyGreen: '#62E142',
  deepForest: '#163B2A',
  charcoal: '#202420',
  warmWhite: '#FAFBF8',
  pureWhite: '#FFFFFF',
  softGrey: '#EEF1ED',
  highlightYellow: '#FFD85A',
} as const;

// Extensions not in the brand pool, needed for a complete, accessible
// semantic system — kept neutral/desaturated so they read as "supporting
// UI," never competing with the brand green.
const extensions = {
  stoneGray: '#6B716C', // secondary text — 4.9:1 on warm white
  border: '#E2E6E1',
  borderStrong: '#C9D2C8',
  dangerRed: '#B23A2E', // 5.8:1 on warm white
  dangerBg: '#F6DEDB',
  warningAmber: '#8A5A12', // 5.8:1 on warm white — deliberately darker than highlightYellow so warning TEXT stays readable
  warningBg: '#FBEFD3',
  successBg: '#E7F9DF', // pale tint of nearbyGreen
  pendingBg: '#EEF1ED',
} as const;

// Nearby Green (1.7:1 on white) and Highlight Yellow (1.4:1 on white) both
// fail WCAG AA/non-text contrast as a foreground color on light backgrounds
// — they are BACKGROUND-only accents, always paired with charcoal text/icons
// on top (9.3:1 and 11.4:1 respectively). Deep Forest is the "brand dark"
// used anywhere a brand-colored element needs to be legible as text, an
// icon, or a focus ring on a light background (12.1:1 on warm white).
// These semantic tokens bake that rule in so components never pick a raw
// palette color for text-on-background themselves.
export const colors = {
  ...palette,
  ...extensions,

  white: palette.pureWhite, // generic alias — plain "white" carries no brand baggage

  background: palette.warmWhite,
  backgroundMuted: palette.softGrey,
  surface: palette.pureWhite,
  surfaceMuted: palette.softGrey,

  textPrimary: palette.charcoal, // 15.4:1 on warm white
  textSecondary: extensions.stoneGray,
  textOnDark: palette.pureWhite,
  textOnAccent: palette.charcoal, // for text/icons on top of green or yellow fills
  textLink: palette.deepForest,
  brandDark: palette.deepForest, // general-purpose dark-brand accent: icons, spinners, avatar/chat-bubble fills, ripple rings — anywhere deep forest green is used for something other than link text

  buttonPrimaryBg: palette.nearbyGreen,
  buttonPrimaryText: palette.charcoal,
  buttonSecondaryBg: palette.pureWhite,
  buttonSecondaryText: palette.deepForest,
  buttonSecondaryBorder: palette.deepForest,
  buttonCtaBg: palette.highlightYellow, // secondary highlight / promo actions
  buttonCtaText: palette.charcoal,

  verifiedBg: palette.nearbyGreen,
  verifiedText: palette.charcoal,
  ratingStar: palette.highlightYellow, // preserves the universal "gold star" convention using the brand's own yellow
  activeNav: palette.nearbyGreen,
  mapPin: palette.nearbyGreen,

  success: palette.deepForest, // readable dark-green text/icon; successBg carries the green signal
  successBg: extensions.successBg,
  warning: extensions.warningAmber,
  warningBg: extensions.warningBg,
  danger: extensions.dangerRed,
  dangerBg: extensions.dangerBg,
  pending: extensions.stoneGray,
  pendingBg: extensions.pendingBg,

  focusRing: palette.deepForest,
} as const;

export type ColorToken = keyof typeof colors;
