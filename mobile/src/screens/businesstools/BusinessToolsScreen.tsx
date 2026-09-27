import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedScreen, ComingSoon } from '../../components';

export function BusinessToolsScreen() {
  const insets = useSafeAreaInsets();
  return (
    <AnimatedScreen style={{ paddingTop: insets.top }}>
      <ComingSoon
        title="Services & products"
        pinnSays="Soon you'll be able to list each service and product you offer individually — not just one general listing."
        detail="This is coming in a future update. For now, describe what you offer in your listing's description."
      />
    </AnimatedScreen>
  );
}
