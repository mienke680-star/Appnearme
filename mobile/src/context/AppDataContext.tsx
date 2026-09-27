import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  AREAS,
  MOCK_BUSINESSES,
  MOCK_PHOTOS,
  MOCK_REVIEWS,
  SUBSCRIPTION_PLANS,
  areaCoords,
} from '../data/mockData';
import { distanceKm, type LatLng } from '../lib/geo';
import { generateId } from '../lib/id';
import { loadJSON, saveJSON, StorageKeys } from '../lib/storage';
import { generateUniqueUsername, slugifyUsername } from '../lib/username';
import type {
  Business,
  BusinessCategory,
  BusinessPhoto,
  Conversation,
  Message,
  Review,
  SearchFilters,
  Subscription,
  SubscriptionPlanName,
  SubscriptionStatus,
  User,
  VerificationStatus,
} from '../types';

interface AppDataBlob {
  businesses: Business[];
  photos: BusinessPhoto[];
  reviews: Review[];
  conversations: Conversation[];
  messages: Message[];
  subscriptions: Subscription[];
  savedByUser: Record<string, string[]>;
}

const SEED_BLOB: AppDataBlob = {
  businesses: MOCK_BUSINESSES,
  photos: MOCK_PHOTOS,
  reviews: MOCK_REVIEWS,
  conversations: [],
  messages: [],
  subscriptions: [],
  savedByUser: {},
};

const placementRank: Record<SubscriptionPlanName, number> = {
  region: 0, // "top" placement
  growth: 1, // "priority" placement
  local: 2, // "standard" placement
};

const AUTO_REPLIES: Partial<Record<BusinessCategory, string[]>> = {
  'Home Services': [
    "Hi! Thanks for reaching out — what's the issue and roughly which area are you in?",
    'We can usually get someone out within 24-48 hours. Mind sharing more details?',
  ],
  'Health & Wellness': [
    'Hi there! Happy to help — are you looking to book a first appointment?',
    'Thanks for the message. What day this week works best for you?',
  ],
  Automotive: [
    'Hey, thanks for getting in touch. What’s the make/model and what seems to be the problem?',
    'We can take a look — do you want to book a diagnostic slot?',
  ],
  'Beauty & Personal Care': [
    'Hi! Thanks for reaching out — what service are you interested in booking?',
    'We’d love to have you in. Any preferred day/time?',
  ],
  'Events & Catering': [
    'Hi! Thanks for the enquiry — could you share the date and rough guest count?',
    'Happy to put a quote together — what kind of event is it?',
  ],
  'Professional Services': [
    'Thanks for reaching out. Could you give a short summary of what you need help with?',
    'Happy to help — would a free first consultation work for you?',
  ],
  'Education & Tutoring': [
    'Hi! Thanks for the message — which subject and grade are we looking at?',
    'We can usually start within the week. Online or in-person?',
  ],
  'Pets & Animal Care': [
    'Hi! Thanks for reaching out — what’s your pet’s name and what do they need?',
    'We’d love to meet them. Any particular day that suits you?',
  ],
};
const GENERIC_REPLIES = [
  "Thanks for reaching out — we'll get back to you shortly!",
  'Hi! Got your message, someone from the team will reply soon.',
];

function pickAutoReply(category?: BusinessCategory): string {
  const pool = (category && AUTO_REPLIES[category]) || GENERIC_REPLIES;
  return pool[Math.floor(Math.random() * pool.length)];
}

function average(nums: number[]): number {
  if (nums.length === 0) return 0;
  return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10;
}

function draftBusiness(ownerUserId: string): Business {
  const id = generateId('biz');
  return {
    id,
    ownerUserId,
    name: '',
    username: id.replace(/^biz_/, ''), // placeholder — regenerated from the real name in updateListingDetails
    category: 'Home Services',
    description: '',
    website: undefined,
    phone: '',
    areas: [],
    listingComplete: false,
    verified: false,
    verificationStatus: 'not_started',
    verificationFailureReason: undefined,
    subscriptionPlan: null,
    subscriptionStatus: 'none',
    createdAt: new Date().toISOString(),
    ratingAverage: 0,
    reviewCount: 0,
  };
}

interface AppDataContextValue {
  isHydrating: boolean;
  areas: readonly string[];
  plans: typeof SUBSCRIPTION_PLANS;

  getBusinessById: (id: string) => Business | undefined;
  getPhotos: (businessId: string) => BusinessPhoto[];
  getReviews: (businessId: string) => Review[];
  addReview: (
    businessId: string,
    reviewer: Pick<User, 'id' | 'name'>,
    rating: 1 | 2 | 3 | 4 | 5,
    text: string,
  ) => void;

  searchBusinesses: (filters: SearchFilters, userCoords: LatLng | null) => Business[];

  getMyBusiness: (ownerUserId: string) => Business | undefined;
  ensureDraftBusiness: (ownerUserId: string) => Business;
  updateListingDetails: (
    businessId: string,
    data: Partial<Pick<Business, 'name' | 'category' | 'description' | 'website' | 'phone' | 'areas'>>,
  ) => void;
  setBusinessPhotos: (businessId: string, urls: string[]) => void;

  submitVerification: (businessId: string) => void;
  resolveVerification: (businessId: string, outcome: VerificationStatus, reason?: string) => void;

  selectPlan: (businessId: string, planName: SubscriptionPlanName) => void;
  startPayment: (businessId: string) => void;
  resolvePayment: (businessId: string, outcome: Extract<SubscriptionStatus, 'active' | 'failed'>) => void;
  getSubscription: (businessId: string) => Subscription | undefined;

  toggleSaved: (userId: string, businessId: string) => void;
  isSaved: (userId: string, businessId: string) => boolean;
  getSavedBusinesses: (userId: string) => Business[];

  getConversationById: (conversationId: string) => Conversation | undefined;
  getConversationsForSearcher: (searcherUserId: string) => Conversation[];
  getConversationsForBusiness: (businessId: string) => Conversation[];
  getOrCreateConversation: (searcherUserId: string, businessId: string) => Conversation;
  getMessages: (conversationId: string) => Message[];
  sendMessage: (
    conversationId: string,
    senderUserId: string,
    senderIsBusiness: boolean,
    text: string,
  ) => void;
  isTyping: (conversationId: string) => boolean;
  getLastMessage: (conversationId: string) => Message | undefined;
}

const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppDataBlob>(SEED_BLOB);
  const [isHydrating, setIsHydrating] = useState(true);
  const [typingConversationIds, setTypingConversationIds] = useState<string[]>([]);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    let cancelled = false;
    loadJSON(StorageKeys.appData, SEED_BLOB).then((loaded) => {
      if (cancelled) return;
      // Merge so new demo businesses/reviews added in app updates still show up
      // alongside anything the user created locally, keyed by id.
      const byId = <T extends { id: string }>(seed: T[], persisted: T[]): T[] => {
        const map = new Map(seed.map((item) => [item.id, item]));
        for (const item of persisted) map.set(item.id, item);
        return Array.from(map.values());
      };
      setState({
        businesses: byId(SEED_BLOB.businesses, loaded.businesses),
        photos: byId(SEED_BLOB.photos, loaded.photos),
        reviews: byId(SEED_BLOB.reviews, loaded.reviews),
        conversations: loaded.conversations,
        messages: loaded.messages,
        subscriptions: loaded.subscriptions,
        savedByUser: loaded.savedByUser,
      });
      setIsHydrating(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isHydrating) saveJSON(StorageKeys.appData, state);
  }, [state, isHydrating]);

  function updateBusinessFields(businessId: string, patch: Partial<Business>) {
    setState((prev) => ({
      ...prev,
      businesses: prev.businesses.map((b) => (b.id === businessId ? { ...b, ...patch } : b)),
    }));
  }

  function upsertSubscription(businessId: string, patch: Partial<Subscription>) {
    setState((prev) => {
      const existing = prev.subscriptions.find((s) => s.businessId === businessId);
      if (existing) {
        return {
          ...prev,
          subscriptions: prev.subscriptions.map((s) =>
            s.businessId === businessId ? { ...s, ...patch } : s,
          ),
        };
      }
      const created: Subscription = {
        id: generateId('sub'),
        businessId,
        planName: patch.planName ?? 'local',
        priceZar: patch.priceZar ?? 0,
        billingCycle: 'monthly',
        payfastToken: patch.payfastToken ?? null,
        status: patch.status ?? 'none',
        currentPeriodEnd: patch.currentPeriodEnd ?? null,
      };
      return { ...prev, subscriptions: [...prev.subscriptions, created] };
    });
  }

  const value: AppDataContextValue = {
    isHydrating,
    areas: AREAS,
    plans: SUBSCRIPTION_PLANS,

    getBusinessById: (id) => state.businesses.find((b) => b.id === id),
    getPhotos: (businessId) =>
      state.photos.filter((p) => p.businessId === businessId).sort((a, b) => a.order - b.order),
    getReviews: (businessId) =>
      state.reviews
        .filter((r) => r.businessId === businessId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),

    addReview: (businessId, reviewer, rating, text) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const review: Review = {
        id: generateId('rev'),
        businessId,
        reviewerUserId: reviewer.id,
        reviewerName: reviewer.name,
        rating,
        text: trimmed,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => {
        const reviews = [...prev.reviews, review];
        const forBusiness = reviews.filter((r) => r.businessId === businessId);
        return {
          ...prev,
          reviews,
          businesses: prev.businesses.map((b) =>
            b.id === businessId
              ? {
                  ...b,
                  reviewCount: forBusiness.length,
                  ratingAverage: average(forBusiness.map((r) => r.rating)),
                }
              : b,
          ),
        };
      });
    },

    searchBusinesses: (filters, userCoords) => {
      let list = state.businesses.filter((b) => b.subscriptionStatus === 'active');

      if (filters.category !== 'All') list = list.filter((b) => b.category === filters.category);
      if (filters.area !== 'All') list = list.filter((b) => b.areas.includes(filters.area));
      if (filters.verifiedOnly) list = list.filter((b) => b.verified);
      const q = filters.query.trim().toLowerCase();
      if (q) {
        list = list.filter(
          (b) =>
            b.name.toLowerCase().includes(q) ||
            b.category.toLowerCase().includes(q) ||
            b.areas.some((a) => a.toLowerCase().includes(q)),
        );
      }

      const withDistance = list.map((b) => {
        const coord = b.areas.length > 0 ? areaCoords(b.areas[0]) : null;
        const d = userCoords && coord ? distanceKm(userCoords, coord) : undefined;
        return { ...b, distanceKm: d };
      });

      return withDistance.sort((a, b) => {
        const placementDiff =
          placementRank[a.subscriptionPlan ?? 'local'] - placementRank[b.subscriptionPlan ?? 'local'];
        if (placementDiff !== 0) return placementDiff;

        switch (filters.sort) {
          case 'reviews':
            return b.reviewCount - a.reviewCount;
          case 'nearest': {
            if (a.distanceKm == null && b.distanceKm == null) return 0;
            if (a.distanceKm == null) return 1;
            if (b.distanceKm == null) return -1;
            return a.distanceKm - b.distanceKm;
          }
          case 'rating':
          default:
            return b.ratingAverage - a.ratingAverage;
        }
      });
    },

    getMyBusiness: (ownerUserId) => state.businesses.find((b) => b.ownerUserId === ownerUserId),

    ensureDraftBusiness: (ownerUserId) => {
      const existing = stateRef.current.businesses.find((b) => b.ownerUserId === ownerUserId);
      if (existing) return existing;
      const created = draftBusiness(ownerUserId);
      setState((prev) => ({ ...prev, businesses: [...prev.businesses, created] }));
      return created;
    },

    updateListingDetails: (businessId, data) => {
      const patch: Partial<Business> = { ...data, listingComplete: true };
      const current = stateRef.current.businesses.find((b) => b.id === businessId);
      if (data.name && (!current?.username || slugifyUsername(current.name) !== slugifyUsername(data.name))) {
        const taken = new Set(
          stateRef.current.businesses.filter((b) => b.id !== businessId).map((b) => b.username),
        );
        patch.username = generateUniqueUsername(data.name, taken);
      }
      updateBusinessFields(businessId, patch);
    },

    setBusinessPhotos: (businessId, urls) => {
      setState((prev) => {
        const others = prev.photos.filter((p) => p.businessId !== businessId);
        const next: BusinessPhoto[] = urls.map((url, i) => ({
          id: generateId('photo'),
          businessId,
          url,
          order: i,
        }));
        return { ...prev, photos: [...others, ...next] };
      });
    },

    submitVerification: (businessId) => {
      updateBusinessFields(businessId, {
        verificationStatus: 'pending',
        verificationFailureReason: undefined,
      });
    },

    resolveVerification: (businessId, outcome, reason) => {
      updateBusinessFields(businessId, {
        verificationStatus: outcome,
        verified: outcome === 'verified',
        verificationFailureReason:
          outcome === 'failed'
            ? reason ??
              'We could not automatically confirm your documents. Our review team will follow up by email within 1 business day.'
            : undefined,
      });
    },

    selectPlan: (businessId, planName) => {
      const plan = SUBSCRIPTION_PLANS.find((p) => p.name === planName);
      if (!plan) return;
      updateBusinessFields(businessId, { subscriptionPlan: planName });
      upsertSubscription(businessId, {
        planName,
        priceZar: plan.priceZar,
        billingCycle: 'monthly',
      });
    },

    startPayment: (businessId) => {
      updateBusinessFields(businessId, { subscriptionStatus: 'pending' });
      upsertSubscription(businessId, { status: 'pending' });
    },

    resolvePayment: (businessId, outcome) => {
      const currentPeriodEnd =
        outcome === 'active' ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() : null;
      updateBusinessFields(businessId, { subscriptionStatus: outcome });
      upsertSubscription(businessId, {
        status: outcome,
        payfastToken: outcome === 'active' ? generateId('pf_tok') : null,
        currentPeriodEnd,
      });
    },

    getSubscription: (businessId) => state.subscriptions.find((s) => s.businessId === businessId),

    toggleSaved: (userId, businessId) => {
      setState((prev) => {
        const current = prev.savedByUser[userId] ?? [];
        const next = current.includes(businessId)
          ? current.filter((id) => id !== businessId)
          : [...current, businessId];
        return { ...prev, savedByUser: { ...prev.savedByUser, [userId]: next } };
      });
    },
    isSaved: (userId, businessId) => (state.savedByUser[userId] ?? []).includes(businessId),
    getSavedBusinesses: (userId) => {
      const ids = state.savedByUser[userId] ?? [];
      return state.businesses.filter((b) => ids.includes(b.id));
    },

    getConversationById: (conversationId) => state.conversations.find((c) => c.id === conversationId),
    getConversationsForSearcher: (searcherUserId) =>
      state.conversations
        .filter((c) => c.searcherUserId === searcherUserId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    getConversationsForBusiness: (businessId) =>
      state.conversations
        .filter((c) => c.businessId === businessId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),

    getOrCreateConversation: (searcherUserId, businessId) => {
      const existing = stateRef.current.conversations.find(
        (c) => c.searcherUserId === searcherUserId && c.businessId === businessId,
      );
      if (existing) return existing;
      const conversation: Conversation = {
        id: generateId('conv'),
        searcherUserId,
        businessId,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, conversations: [...prev.conversations, conversation] }));
      return conversation;
    },

    getMessages: (conversationId) =>
      state.messages
        .filter((m) => m.conversationId === conversationId)
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),

    getLastMessage: (conversationId) => {
      const msgs = state.messages
        .filter((m) => m.conversationId === conversationId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return msgs[0];
    },

    sendMessage: (conversationId, senderUserId, senderIsBusiness, text) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const message: Message = {
        id: generateId('msg'),
        conversationId,
        senderUserId,
        senderIsBusiness,
        text: trimmed,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, messages: [...prev.messages, message] }));

      if (senderIsBusiness) return;
      const conversation = stateRef.current.conversations.find((c) => c.id === conversationId);
      if (!conversation) return;
      const alreadyReplied = stateRef.current.messages.some(
        (m) => m.conversationId === conversationId && m.senderIsBusiness,
      );
      if (alreadyReplied) return;

      const business = stateRef.current.businesses.find((b) => b.id === conversation.businessId);
      setTypingConversationIds((prev) => (prev.includes(conversationId) ? prev : [...prev, conversationId]));
      const delay = 1400 + Math.random() * 1200;
      setTimeout(() => {
        const reply: Message = {
          id: generateId('msg'),
          conversationId,
          senderUserId: conversation.businessId,
          senderIsBusiness: true,
          text: pickAutoReply(business?.category),
          createdAt: new Date().toISOString(),
        };
        setState((prev) => ({ ...prev, messages: [...prev.messages, reply] }));
        setTypingConversationIds((prev) => prev.filter((id) => id !== conversationId));
      }, delay);
    },

    isTyping: (conversationId) => typingConversationIds.includes(conversationId),
  };

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within an AppDataProvider');
  return ctx;
}

export function isOnboardingComplete(business: Business | undefined | null): boolean {
  if (!business) return false;
  if (!business.listingComplete) return false;
  if (business.verificationStatus === 'not_started') return false;
  // 'pending' is the moment PayFast checkout is actively processing — stay on
  // the Payment screen until it resolves, rather than bouncing into the main
  // app mid-animation and back out again if it fails.
  if (business.subscriptionStatus === 'none' || business.subscriptionStatus === 'pending') return false;
  return true;
}
