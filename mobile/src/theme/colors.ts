// Brand palette (pool/citrus), as specified in the design brief.
export const palette = {
  deepTeal: '#0E6973',
  midTeal: '#118C8C',
  seafoam: '#BAD9CE',
  mist: '#E4F0EA',
  gold: '#F2BB16',
  amber: '#BF820F',
  ink: '#0A3A3D',
  slate: '#5C7A78',
  white: '#FFFFFF',
} as const;

// Semantic status colors (not in the original brand pool, kept warm/earthy to match it).
const status = {
  success: '#2F7A52',
  successBg: '#DCEFE2',
  warning: palette.amber,
  warningBg: '#FBEFD3',
  danger: '#B23A2E',
  dangerBg: '#F6DEDB',
  pending: palette.slate,
  pendingBg: palette.mist,
} as const;

// Gold (1.8:1) and amber (3.3:1) both fail WCAG AA as small text on white.
// Mid teal on white lands at ~4.1:1 (large text / UI-component only, not body text).
// These semantic tokens bake the safe pairings in so components never have to
// pick a raw palette color for text-on-background themselves.
export const colors = {
  ...palette,
  ...status,

  background: palette.white,
  backgroundMuted: palette.mist,
  surface: palette.white,
  surfaceMuted: palette.seafoam,

  textPrimary: palette.ink, // 12.4:1 on white
  textSecondary: palette.slate, // 4.7:1 on white
  textOnDark: palette.white,
  textOnGold: palette.ink, // 7.0:1 on gold
  textLink: palette.deepTeal, // 6.4:1 on white

  border: '#CFE0D9',
  borderStrong: palette.seafoam,

  buttonPrimaryBg: palette.deepTeal,
  buttonPrimaryText: palette.white,
  buttonSecondaryBg: palette.white,
  buttonSecondaryText: palette.deepTeal,
  buttonSecondaryBorder: palette.deepTeal,
  buttonCtaBg: palette.gold,
  buttonCtaText: palette.ink,

  verifiedBg: palette.gold,
  verifiedText: palette.ink,
  ratingStar: palette.gold,

  focusRing: palette.deepTeal,
} as const;

export type ColorToken = keyof typeof colors;
