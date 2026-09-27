import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedScreen, ComingSoon } from '../../components';

export function PostScreen() {
  const insets = useSafeAreaInsets();
  return (
    <AnimatedScreen style={{ paddingTop: insets.top }}>
      <ComingSoon
        title="Post a request"
        pinnSays="Describe exactly what you need, and I'll get it in front of the right nearby businesses."
        detail="This is coming in a future update — for now, search and message a business directly from Explore."
      />
    </AnimatedScreen>
  );
}
