// Response shapes of the Sakan API (kept in sync by hand with sakan-api).
import type { Amenity, AreaSlug, PropertyType, SortOption } from '../constants';

export type Role = 'tenant' | 'agent' | 'admin';
export type ListingStatus = 'draft' | 'active' | 'rented';

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  phone: string | null;
  agencyName: string | null;
  avatarUrl: string | null;
  languages: string[];
  isActive: boolean;
  createdAt: string;
}

export interface AuthSession {
  accessToken: string;
  expiresIn: number;
  user: PublicUser;
}

export interface ListingCard {
  id: string;
  titleEn: string;
  titleAr: string;
  type: PropertyType;
  bedrooms: number;
  bathrooms: number;
  sizeSqft: number;
  annualRent: number;
  cheques: number;
  perCheque: number;
  furnished: boolean;
  petsAllowed: boolean;
  area: AreaSlug;
  lat: number;
  lng: number;
  metroStation: string | null;
  metroDistanceM: number | null;
  images: string[];
  status: ListingStatus;
  viewCount: number;
  publishedAt: string | null;
}

export interface AgentSummary {
  id: string;
  name: string;
  agencyName: string | null;
  phone: string | null;
  email: string;
  avatarUrl: string | null;
  languages: string[];
}

export interface ListingDetail extends ListingCard {
  descriptionEn: string;
  descriptionAr: string;
  amenities: Amenity[];
  agent: AgentSummary;
  isFavourite: boolean;
  submittedAt: string | null;
  reviewNote: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ListingFilters {
  area?: AreaSlug;
  type?: PropertyType;
  bedrooms?: number;
  minBedrooms?: number;
  minPrice?: number;
  maxPrice?: number;
  furnished?: boolean;
  petsAllowed?: boolean;
  nearMetro?: boolean;
  q?: string;
  sort?: SortOption;
}

export interface AreaStats {
  area: AreaSlug;
  listings: number;
  minRent: number;
  avgRent: number;
}

export type FallbackReason =
  'disabled' | 'circuit_open' | 'auth' | 'timeout' | 'refusal' | 'invalid_output' | 'error';

export interface AiSearchResponse {
  query: string;
  source: 'ai' | 'rules';
  filters: ListingFilters;
  fallbackReason?: FallbackReason;
  results: Paginated<ListingCard>;
}

export type ViewingStatus =
  'requested' | 'approved' | 'declined' | 'reschedule_proposed' | 'cancelled';
export type ViewingAction = 'approve' | 'decline' | 'propose' | 'accept' | 'cancel';

export interface ViewingEvent {
  id: string;
  status: ViewingStatus;
  scheduledAt: string | null;
  note: string | null;
  actorName: string;
  createdAt: string;
}

export interface Viewing {
  id: string;
  status: ViewingStatus;
  scheduledAt: string;
  proposedAt: string | null;
  note: string | null;
  createdAt: string;
  listing: { id: string; titleEn: string; titleAr: string; area: AreaSlug; image: string | null };
  tenant: { id: string; name: string; phone: string | null };
  agent: { id: string; name: string; phone: string | null; agencyName: string | null };
  actions: ViewingAction[];
  events: ViewingEvent[];
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: string;
  readAt: string | null;
}

export interface ConversationSummary {
  id: string;
  listing: {
    id: string;
    titleEn: string;
    titleAr: string;
    area: AreaSlug;
    annualRent: number;
    image: string | null;
  };
  counterpart: { id: string; name: string; agencyName: string | null; role: 'tenant' | 'agent' };
  lastMessage: { body: string; senderId: string; createdAt: string } | null;
  unreadCount: number;
  lastMessageAt: string;
}

export interface SavedSearch {
  id: string;
  name: string;
  filters: ListingFilters;
  createdAt: string;
}

export interface AgentListing extends ListingCard {
  leads: number;
  viewings: number;
  submittedAt: string | null;
  reviewNote: string | null;
}

export interface ListingInput {
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  type: PropertyType;
  bedrooms: number;
  bathrooms: number;
  sizeSqft: number;
  annualRent: number;
  cheques: number;
  furnished: boolean;
  petsAllowed: boolean;
  amenities: Amenity[];
  area: AreaSlug;
  lat: number;
  lng: number;
  metroStation: string | null;
  metroDistanceM: number | null;
  images: string[];
}

export interface AgentAnalytics {
  days: number;
  totals: {
    listings: number;
    active: number;
    drafts: number;
    rented: number;
    views: number;
    leads: number;
    pendingViewings: number;
  };
  series: { date: string; views: number; leads: number }[];
  perListing: {
    listingId: string;
    titleEn: string;
    titleAr: string;
    status: ListingStatus;
    views: number;
    leads: number;
  }[];
}

export interface PlatformStats {
  users: { total: number; tenants: number; agents: number; admins: number };
  listings: { total: number; active: number; draft: number; rented: number; pendingReview: number };
  viewings: { total: number; requested: number; approved: number };
  conversations: number;
  messages: number;
  byArea: { area: AreaSlug; listings: number; avgRent: number }[];
}

export interface AdminListing extends ListingCard {
  agent: { id: string; name: string; agencyName: string | null };
  submittedAt: string | null;
  reviewNote: string | null;
  createdAt: string;
}

export interface AdminUser extends PublicUser {
  listings: number;
}

/** The API's error body. */
export interface ApiErrorBody {
  statusCode: number;
  error: string;
  message: string;
  details?: string[];
}
