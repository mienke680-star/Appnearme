export type UserType = 'searcher' | 'business_owner';

export interface User {
  id: string;
  email: string;
  phone?: string;
  name: string;
  username: string; // Nearby ID, e.g. "@thandiwe" — shown as @username on the profile
  userType: UserType;
  createdAt: string;
}

export type VerificationStatus =
  | 'not_started'
  | 'pending'
  | 'verified'
  | 'failed';

export type SubscriptionPlanName = 'local' | 'growth' | 'region';

export type SubscriptionStatus =
  | 'none'
  | 'pending'
  | 'active'
  | 'past_due'
  | 'failed'
  | 'cancelled';

export interface SubscriptionPlan {
  name: SubscriptionPlanName;
  label: string;
  priceZar: number;
  billingCycle: 'monthly';
  areaLimit: number | 'unlimited';
  placement: 'standard' | 'priority' | 'top';
  description: string;
}

export interface Subscription {
  id: string;
  businessId: string;
  planName: SubscriptionPlanName;
  priceZar: number;
  billingCycle: 'monthly';
  payfastToken: string | null;
  status: SubscriptionStatus;
  currentPeriodEnd: string | null;
}

export type BusinessCategory =
  | 'Home Services'
  | 'Health & Wellness'
  | 'Automotive'
  | 'Beauty & Personal Care'
  | 'Events & Catering'
  | 'Professional Services'
  | 'Education & Tutoring'
  | 'Pets & Animal Care';

export interface BusinessPhoto {
  id: string;
  businessId: string;
  url: string;
  order: number;
  caption?: string;
}

export interface Business {
  id: string;
  ownerUserId: string;
  name: string;
  username: string; // Nearby ID, e.g. "@abcelectrical" — regenerated from the name until manually customized
  category: BusinessCategory;
  description: string;
  website?: string;
  phone: string;
  areas: string[];
  listingComplete: boolean;
  verified: boolean;
  verificationStatus: VerificationStatus;
  verificationFailureReason?: string;
  subscriptionPlan: SubscriptionPlanName | null;
  subscriptionStatus: SubscriptionStatus;
  createdAt: string;
  // Derived / denormalized for the mock layer — a real backend would compute these.
  ratingAverage: number;
  reviewCount: number;
  distanceKm?: number;
}

export interface Review {
  id: string;
  businessId: string;
  reviewerUserId: string;
  reviewerName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  searcherUserId: string;
  businessId: string;
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderUserId: string;
  senderIsBusiness: boolean;
  text: string;
  createdAt: string;
}

export type SortOption = 'rating' | 'reviews' | 'nearest';

export interface SearchFilters {
  query: string;
  category: BusinessCategory | 'All';
  sort: SortOption;
  verifiedOnly: boolean;
  area: string | 'All';
}
