export type AuthStackParamList = {
  Welcome: undefined;
};

// Fragments shared by multiple stacks, so a screen registered in several
// navigators can be typed once against the fragment and stay assignable
// everywhere it's mounted — each concrete stack's ParamList below is an
// intersection of the fragments it includes, so TypeScript can prove the
// stack's (wider) navigation prop satisfies what the shared screen expects.
export type DetailParamList = {
  BusinessProfile: { businessId: string };
  Thread: { conversationId: string };
};

export type ListingSetupParamList = {
  VerificationUpload: undefined;
  ListingDetails: { mode: 'onboarding' | 'edit' } | undefined;
  SubscriptionPlan: undefined;
  Payment: { mode: 'onboarding' | 'retry' } | undefined;
};

/** @deprecated use DetailParamList */
export type SharedDetailParamList = DetailParamList;

export type OnboardingStackParamList = ListingSetupParamList;

export type SearchStackParamList = DetailParamList & {
  Search: undefined;
};

export type MessagesStackParamList = DetailParamList & {
  ConversationsList: undefined;
};

export type AccountStackParamList = DetailParamList &
  ListingSetupParamList & {
    AccountHome: undefined;
  };

// ListingDetailsScreen is also mounted here in "edit" mode (from
// MyListingScreen), which only ever calls navigation.goBack() — but the
// component's onboarding branch (mode: 'onboarding') still references
// SubscriptionPlan/Payment/VerificationUpload internally, so the full
// ListingSetupParamList fragment is included here too even though only
// MyListing/ListingDetails are actually registered as screens below.
export type ListingStackParamList = ListingSetupParamList & {
  MyListing: undefined;
};

export type MainTabParamList = {
  SearchTab: undefined;
  ListingTab: undefined;
  MessagesTab: undefined;
  AccountTab: undefined;
};
