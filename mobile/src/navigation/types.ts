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

// Messaging screens, for the stacks that need them: the business "Messages"
// tab, and the personal "Profile" stack (searchers have no Messages tab —
// see MainTabParamList — messaging lives inside Profile instead, per the
// brief's personal nav: Home/Explore/Post/Saved/Profile).
export type MessagingParamList = DetailParamList & {
  ConversationsList: undefined;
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

export type HomeStackParamList = DetailParamList & {
  Home: undefined;
};

export type SearchStackParamList = DetailParamList & {
  Search: { initialCategory?: string } | undefined;
};

export type SavedStackParamList = DetailParamList & {
  Saved: undefined;
};

export type PostStackParamList = {
  Post: undefined;
};

// Business owners' dedicated Messages tab.
export type MessagesStackParamList = MessagingParamList;

export type AccountStackParamList = ListingSetupParamList &
  MessagingParamList & {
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

export type BusinessToolsStackParamList = {
  BusinessTools: undefined;
};

export type CreateStackParamList = {
  Create: undefined;
};

// Personal accounts: Home / Explore / Post / Saved / Profile (no Messages
// tab — see MessagingParamList above). Business accounts: Home(=ListingTab)
// / Business / Create+ / Messages / Profile. Both sets of keys live in one
// ParamList; RootNavigator/MainTabNavigator render only the 5 that apply to
// the signed-in account's role.
export type MainTabParamList = {
  HomeTab: undefined;
  SearchTab: undefined;
  PostTab: undefined;
  SavedTab: undefined;
  ListingTab: undefined;
  BusinessTab: undefined;
  CreateTab: undefined;
  MessagesTab: undefined;
  AccountTab: undefined;
};
