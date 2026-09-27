import { slugifyUsername } from '../lib/username';
import type {
  Business,
  BusinessCategory,
  BusinessPhoto,
  Review,
  SubscriptionPlan,
} from '../types';

export const AREAS = [
  'Sea Point',
  'Green Point',
  'Woodstock',
  'Observatory',
  'Claremont',
  'Rondebosch',
  'Muizenberg',
  'Milnerton',
] as const;

// Approximate real-world centroids for the demo areas, used only to power
// the "nearest" sort against the device's actual location — a real backend
// would geocode the business address instead of an area name.
export const AREA_COORDS: Record<(typeof AREAS)[number], { lat: number; lng: number }> = {
  'Sea Point': { lat: -33.9186, lng: 18.3903 },
  'Green Point': { lat: -33.9083, lng: 18.4064 },
  Woodstock: { lat: -33.9281, lng: 18.4464 },
  Observatory: { lat: -33.937, lng: 18.472 },
  Claremont: { lat: -33.981, lng: 18.465 },
  Rondebosch: { lat: -33.9646, lng: 18.4737 },
  Muizenberg: { lat: -34.1076, lng: 18.4696 },
  Milnerton: { lat: -33.8697, lng: 18.4998 },
};

export function areaCoords(area: string): { lat: number; lng: number } | null {
  return (AREA_COORDS as Record<string, { lat: number; lng: number }>)[area] ?? null;
}

export const CATEGORIES: BusinessCategory[] = [
  'Home Services',
  'Health & Wellness',
  'Automotive',
  'Beauty & Personal Care',
  'Events & Catering',
  'Professional Services',
  'Education & Tutoring',
  'Pets & Animal Care',
];

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    name: 'local',
    label: 'Local',
    priceZar: 199,
    billingCycle: 'monthly',
    areaLimit: 1,
    placement: 'standard',
    description: '1 area, standard placement in search results.',
  },
  {
    name: 'growth',
    label: 'Growth',
    priceZar: 449,
    billingCycle: 'monthly',
    areaLimit: 3,
    placement: 'priority',
    description: '3 areas, priority placement in search results.',
  },
  {
    name: 'region',
    label: 'Region',
    priceZar: 899,
    billingCycle: 'monthly',
    areaLimit: 'unlimited',
    placement: 'top',
    description: 'Unlimited areas, top placement in search results.',
  },
];

function photoSeedUrl(seed: string, index: number) {
  return `https://picsum.photos/seed/nearby-${seed}-${index}/800/600`;
}

interface BusinessSeed {
  id: string;
  name: string;
  category: BusinessCategory;
  description: string;
  website?: string;
  phone: string;
  areas: string[];
  verified: boolean;
  verificationStatus: Business['verificationStatus'];
  verificationFailureReason?: string;
  subscriptionPlan: Business['subscriptionPlan'];
  subscriptionStatus: Business['subscriptionStatus'];
  photoCount: number;
  reviews: Array<Omit<Review, 'id' | 'businessId'>>;
}

const reviewerPool = [
  'Thandiwe M.',
  'Jaco vd Merwe',
  'Aisha Patel',
  'Sipho Nkosi',
  'Emma Botha',
  'Liam O’Connor',
  'Nomvula Dlamini',
  'Chris Adams',
  'Zanele Khumalo',
  'Ryan Fortuin',
  'Priya Naidoo',
  'Deon Louw',
];

function seededReview(
  daysAgo: number,
  rating: Review['rating'],
  text: string,
  reviewerIndex: number,
): Omit<Review, 'id' | 'businessId'> {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return {
    reviewerUserId: `mock-reviewer-${reviewerIndex}`,
    reviewerName: reviewerPool[reviewerIndex % reviewerPool.length],
    rating,
    text,
    createdAt: date.toISOString(),
  };
}

const businessSeeds: BusinessSeed[] = [
  {
    id: 'b1',
    name: 'Atlantic Plumbing & Maintenance',
    category: 'Home Services',
    description:
      'Family-run plumbing and general maintenance team covering the Atlantic seaboard. Burst pipes, geysers, and full bathroom renovations.',
    website: 'https://atlanticplumbing.example.co.za',
    phone: '+27214551029',
    areas: ['Sea Point', 'Green Point', 'Milnerton'],
    verified: true,
    verificationStatus: 'verified',
    subscriptionPlan: 'growth',
    subscriptionStatus: 'active',
    photoCount: 5,
    reviews: [
      seededReview(3, 5, 'Came out within the hour for a burst geyser. Fair price, no drama.', 0),
      seededReview(19, 5, 'Replaced our whole bathroom in a week. Tidy work, showed up on time every day.', 1),
      seededReview(41, 4, 'Good work but arrived a bit later than the quoted window.', 2),
      seededReview(88, 5, 'Honest quote, didn’t try to upsell us on anything we didn’t need.', 3),
    ],
  },
  {
    id: 'b2',
    name: 'Woodstock Wellness Studio',
    category: 'Health & Wellness',
    description:
      'Physiotherapy, massage therapy and small-group Pilates in a converted warehouse studio. Sports injury specialists.',
    website: 'https://woodstockwellness.example.co.za',
    phone: '+27214473310',
    areas: ['Woodstock', 'Observatory'],
    verified: true,
    verificationStatus: 'verified',
    subscriptionPlan: 'local',
    subscriptionStatus: 'active',
    photoCount: 4,
    reviews: [
      seededReview(7, 5, 'My physio there fixed a knee issue two other places couldn’t figure out.', 4),
      seededReview(30, 5, 'Lovely calm space. The Pilates classes are small so you actually get attention.', 5),
      seededReview(55, 3, 'Good therapists but booking online is a bit clunky.', 6),
    ],
  },
  {
    id: 'b3',
    name: 'Rondebosch Motor Clinic',
    category: 'Automotive',
    description:
      'Independent mechanic workshop specialising in German and Japanese cars. Free diagnostic with any service booking.',
    phone: '+27216897744',
    areas: ['Rondebosch', 'Claremont'],
    verified: false,
    verificationStatus: 'pending',
    subscriptionPlan: 'local',
    subscriptionStatus: 'active',
    photoCount: 3,
    reviews: [
      seededReview(12, 4, 'Solid diagnostics, cheaper than the dealer by a long way.', 7),
      seededReview(64, 5, 'Sorted a gearbox issue that two other garages misdiagnosed.', 8),
    ],
  },
  {
    id: 'b4',
    name: 'Claremont Hair Loft',
    category: 'Beauty & Personal Care',
    description:
      'Colour specialists and precision cuts in the heart of Claremont. Walk-ins welcome on weekday mornings.',
    website: 'https://claremonthairloft.example.co.za',
    phone: '+27216831122',
    areas: ['Claremont', 'Rondebosch'],
    verified: true,
    verificationStatus: 'verified',
    subscriptionPlan: 'region',
    subscriptionStatus: 'active',
    photoCount: 6,
    reviews: [
      seededReview(2, 5, 'Best balayage I’ve had in Cape Town, full stop.', 9),
      seededReview(15, 5, 'Booked a last-minute cut before an interview, they squeezed me in.', 10),
      seededReview(28, 4, 'Great result, a little pricier than I expected.', 11),
      seededReview(70, 5, 'Been going for two years, never had a bad cut.', 0),
      seededReview(101, 2, 'Had to wait 40 minutes past my appointment time.', 1),
    ],
  },
  {
    id: 'b5',
    name: 'Seaside Events & Catering Co.',
    category: 'Events & Catering',
    description:
      'Full-service event catering for weddings, corporate functions and private dinners. Seasonal, locally-sourced menus.',
    website: 'https://seasideevents.example.co.za',
    phone: '+27219130044',
    areas: ['Sea Point', 'Green Point', 'Muizenberg'],
    verified: true,
    verificationStatus: 'verified',
    subscriptionPlan: 'growth',
    subscriptionStatus: 'active',
    photoCount: 6,
    reviews: [
      seededReview(9, 5, 'Catered our wedding for 120 guests — flawless from tasting to the final course.', 2),
      seededReview(33, 5, 'Corporate lunch was a hit, dietary requirements handled without any fuss.', 3),
      seededReview(80, 4, 'Great food, setup ran about 30 minutes behind schedule.', 4),
    ],
  },
  {
    id: 'b6',
    name: 'Observatory Legal Consultants',
    category: 'Professional Services',
    description:
      'Small business and contract law practice. Free 20-minute first consultation for new clients.',
    website: 'https://obslegal.example.co.za',
    phone: '+27214472200',
    areas: ['Observatory', 'Woodstock'],
    verified: false,
    verificationStatus: 'not_started',
    subscriptionPlan: null,
    subscriptionStatus: 'none',
    photoCount: 3,
    reviews: [
      seededReview(40, 4, 'Clear, plain-English advice on our lease dispute. Would use again.', 5),
    ],
  },
  {
    id: 'b7',
    name: 'Milnerton Maths & Science Tutors',
    category: 'Education & Tutoring',
    description:
      'One-on-one and small-group tutoring for high school maths, physical science and life sciences, in-home or online.',
    phone: '+27215515678',
    areas: ['Milnerton', 'Green Point'],
    verified: true,
    verificationStatus: 'verified',
    subscriptionPlan: 'local',
    subscriptionStatus: 'active',
    photoCount: 3,
    reviews: [
      seededReview(5, 5, 'My son went from a 45% to a 71% in maths in one term.', 6),
      seededReview(22, 5, 'Patient, well-prepared, always sends a summary after each session.', 7),
      seededReview(60, 4, 'Great tutor, sessions occasionally run short.', 8),
      seededReview(95, 5, 'Explains things three different ways until it clicks. Worth it.', 9),
    ],
  },
  {
    id: 'b8',
    name: 'Muizenberg Paws Grooming & Daycare',
    category: 'Pets & Animal Care',
    description:
      'Dog grooming, cat grooming and supervised daycare five minutes from the beach. Force-free handling only.',
    website: 'https://muizenbergpaws.example.co.za',
    phone: '+27217881234',
    areas: ['Muizenberg'],
    verified: true,
    verificationStatus: 'verified',
    subscriptionPlan: 'local',
    subscriptionStatus: 'past_due',
    photoCount: 5,
    reviews: [
      seededReview(4, 5, 'Our nervous rescue dog actually enjoys grooming day now.', 10),
      seededReview(18, 5, 'Daycare photos every day, genuinely put us at ease leaving him there.', 11),
      seededReview(52, 3, 'Good service, prices went up a fair bit this year.', 0),
    ],
  },
  {
    id: 'b9',
    name: 'Green Point Handyman Collective',
    category: 'Home Services',
    description:
      'Small jobs to full renovations — shelving, painting, tiling, deck repairs. No job too small.',
    phone: '+27214392266',
    areas: ['Green Point', 'Sea Point', 'Woodstock'],
    verified: false,
    verificationStatus: 'failed',
    verificationFailureReason:
      'Business registration document was blurry / unreadable. Please re-upload a clearer scan.',
    subscriptionPlan: 'local',
    subscriptionStatus: 'pending',
    photoCount: 4,
    reviews: [
      seededReview(25, 4, 'Fixed our deck railing quickly and cleaned up afterwards.', 1),
      seededReview(70, 5, 'Painted the whole flat in a weekend, great finish.', 2),
    ],
  },
  {
    id: 'b10',
    name: 'Claremont Med Spa',
    category: 'Health & Wellness',
    description:
      'Registered nurse-led aesthetic treatments: skin, laser hair removal and IV wellness drips.',
    website: 'https://claremontmedspa.example.co.za',
    phone: '+27216743390',
    areas: ['Claremont'],
    verified: true,
    verificationStatus: 'verified',
    subscriptionPlan: 'region',
    subscriptionStatus: 'active',
    photoCount: 5,
    reviews: [
      seededReview(6, 5, 'Professional, clean, explained every step of the treatment.', 3),
      seededReview(31, 4, 'Good results, front desk could be more responsive on WhatsApp.', 4),
      seededReview(63, 5, 'Been for three sessions now, consistent quality every time.', 5),
    ],
  },
  {
    id: 'b11',
    name: 'Sea Point Auto Detailing',
    category: 'Automotive',
    description:
      'Mobile car detailing — we come to your home or office. Interior deep clean, ceramic coating, engine bay cleaning.',
    website: 'https://seapointdetailing.example.co.za',
    phone: '+27215004477',
    areas: ['Sea Point', 'Green Point'],
    verified: true,
    verificationStatus: 'verified',
    subscriptionPlan: 'local',
    subscriptionStatus: 'active',
    photoCount: 5,
    reviews: [
      seededReview(1, 5, 'Car looks brand new inside. Came to my office parking lot, super convenient.', 6),
      seededReview(14, 5, 'Ceramic coating held up great through winter rain.', 7),
    ],
  },
  {
    id: 'b12',
    name: 'Rondebosch Party & Events Rentals',
    category: 'Events & Catering',
    description:
      'Marquees, furniture, decor and full event setup/strike for parties of all sizes across the southern suburbs.',
    phone: '+27216894455',
    areas: ['Rondebosch', 'Claremont', 'Observatory'],
    verified: false,
    verificationStatus: 'pending',
    subscriptionPlan: 'growth',
    subscriptionStatus: 'active',
    photoCount: 4,
    reviews: [
      seededReview(10, 4, 'Delivered and set up on time, decor looked great for the price.', 8),
      seededReview(45, 3, 'Furniture was in decent condition, one chair was wobbly.', 9),
    ],
  },
];

function buildReviews(): Review[] {
  const reviews: Review[] = [];
  for (const seed of businessSeeds) {
    seed.reviews.forEach((r, i) => {
      reviews.push({ ...r, id: `${seed.id}-r${i + 1}`, businessId: seed.id });
    });
  }
  return reviews;
}

function buildPhotos(): BusinessPhoto[] {
  const photos: BusinessPhoto[] = [];
  for (const seed of businessSeeds) {
    for (let i = 0; i < seed.photoCount; i++) {
      photos.push({
        id: `${seed.id}-p${i + 1}`,
        businessId: seed.id,
        url: photoSeedUrl(seed.id, i),
        order: i,
      });
    }
  }
  return photos;
}

export const MOCK_REVIEWS: Review[] = buildReviews();
export const MOCK_PHOTOS: BusinessPhoto[] = buildPhotos();

function average(nums: number[]): number {
  if (nums.length === 0) return 0;
  return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10;
}

export const MOCK_BUSINESSES: Business[] = businessSeeds.map((seed) => {
  const businessReviews = MOCK_REVIEWS.filter((r) => r.businessId === seed.id);
  return {
    id: seed.id,
    ownerUserId: `owner-${seed.id}`,
    name: seed.name,
    username: slugifyUsername(seed.name),
    category: seed.category,
    description: seed.description,
    website: seed.website,
    phone: seed.phone,
    areas: seed.areas,
    listingComplete: true,
    verified: seed.verified,
    verificationStatus: seed.verificationStatus,
    verificationFailureReason: seed.verificationFailureReason,
    subscriptionPlan: seed.subscriptionPlan,
    subscriptionStatus: seed.subscriptionStatus,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 200).toISOString(),
    ratingAverage: average(businessReviews.map((r) => r.rating)),
    reviewCount: businessReviews.length,
  };
});
