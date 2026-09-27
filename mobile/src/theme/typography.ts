// Font families are registered via useFonts() in App.tsx using @expo-google-fonts.
// Plus Jakarta Sans = display/headings (modern, geometric, premium-but-friendly —
// the "young but not childish tech brand" feel from the rebrand brief).
// Inter = body/UI, unchanged.
export const fontFamily = {
  displayMedium: 'PlusJakartaSans_500Medium',
  displaySemiBold: 'PlusJakartaSans_600SemiBold',
  displayBold: 'PlusJakartaSans_700Bold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
} as const;

import {
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';

export const fontsToLoad = {
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
};

export const type = {
  display: {
    fontFamily: fontFamily.displayBold,
    fontSize: 32,
    lineHeight: 38,
  },
  h1: {
    fontFamily: fontFamily.displayBold,
    fontSize: 26,
    lineHeight: 32,
  },
  h2: {
    fontFamily: fontFamily.displaySemiBold,
    fontSize: 21,
    lineHeight: 27,
  },
  h3: {
    fontFamily: fontFamily.displaySemiBold,
    fontSize: 18,
    lineHeight: 24,
  },
  bodyLg: {
    fontFamily: fontFamily.body,
    fontSize: 17,
    lineHeight: 24,
  },
  body: {
    fontFamily: fontFamily.body,
    fontSize: 15,
    lineHeight: 21,
  },
  bodyMedium: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 15,
    lineHeight: 21,
  },
  label: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 13,
    lineHeight: 17,
  },
  caption: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    lineHeight: 16,
  },
  button: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 16,
    lineHeight: 20,
  },
} as const;
