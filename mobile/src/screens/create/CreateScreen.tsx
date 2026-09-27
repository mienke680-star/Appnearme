import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedScreen, ComingSoon } from '../../components';

export function CreateScreen() {
  const insets = useSafeAreaInsets();
  return (
    <AnimatedScreen style={{ paddingTop: insets.top }}>
      <ComingSoon
        title="Create"
        pinnSays="A quick way to add a new service, product, or promotion — coming soon."
        detail="For now, use Edit listing details from your Home tab to update what customers see."
      />
    </AnimatedScreen>
  );
}
