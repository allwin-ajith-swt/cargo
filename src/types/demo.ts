export type Language = 'en' | 'ta';

export type VerificationStatus = 'verified' | 'pending' | 'rejected' | 'none';

export interface DriverProfile {
  name: string;
  phone: string;
  city: string;
  avatar: string;
  language: Language;
  upiId: string;
  upiQr?: string;
  email?: string;
  address?: string;
  state?: string;
  district?: string;
  pincode?: string;
}

export interface VehicleDocument {
  status: VerificationStatus;
  expiry?: string;
  file?: string;
}

export interface Vehicle {
  plate: string;
  make: string;
  model: string;
  type: string;
  capacityTons: number;
  year: number;
  photo: string;
  verification: VerificationStatus;
  rejectReason?: string;
  documents: {
    rc: VehicleDocument;
    insurance?: VehicleDocument;
    fitness?: VehicleDocument;
    permit?: VehicleDocument;
  };
}

export interface AvailabilityState {
  online: boolean;
  onlineSince: string | null;
  pausedUntil: string | null;
  pausedReason?: string;
  locationOn: boolean;
  place: string;
}

export type RequestKind = 'booking' | 'demand';
export type HireType = 'fixed' | 'shared';
export type CustomerReply = 'accept' | 'no_response' | 'reject';
export type RequestStatus = 'new' | 'quote_sent' | 'booked' | 'expired' | 'dismissed';

export interface TripRequest {
  id: string;
  kind: RequestKind;
  hire: HireType;
  status: RequestStatus;
  customer: {
    name: string;
    phone: string;
    rating: number;
    tripsCount: number;
  };
  receiver?: {
    name: string;
    phone: string;
  };
  route: {
    from: string;
    to: string;
    fromLandmark?: string;
    toLandmark?: string;
  };
  distanceKm: number;
  pickupAwayKm: number;
  pickupOffsetMins: number; // relative to load time
  weightKg: number;
  goods: string;
  estPrice: number;
  earning: number;
  receivedAt: string;
  unread: boolean;
  quotedAmount?: number;
  quoteSentAt?: number; // epoch ms
  quoteExpiresAt?: number; // epoch ms; a quote with no reply auto-expires
  // Optional detailed breakdown for fixed/shared detail screens
  basePrice?: number;
  minBaseKm?: number;
  perKmRate?: number;
  durationText?: string;
  linkedTripId?: string;
}

export interface ScheduledTrip {
  id: string;
  hire: HireType;
  status: 'scheduled' | 'active' | 'draft' | 'cancelled';
  route: string;
  via?: string;
  date: string; // e.g. 'Today' or '08 Dec 2026'
  startTime: string;
  endTime?: string;
  capacityKg: number;
  bookedKg: number;
  isWeekly?: boolean;
  days?: string[];
  category?: string;
  loadingIncluded?: boolean;
}

export interface ActiveTrip {
  requestId: string;
  hire?: HireType;
  step: 0 | 1 | 2 | 3; // 0: Accepted, 1: Picked up, 2: In transit, 3: Delivered
  customerName: string;
  customerPhone: string;
  route: string;
  distanceKm?: number;
  weightKg?: number;
  amount: number;
  paid: boolean;
}

export interface ActionNeededItem {
  id: string;
  type: 'payment' | 'rating';
  tripId: string;
  route: string;
  customerName: string;
  amount: number;
}

export interface MaintenanceRecord {
  id: string;
  type: 'Oil Change' | 'Tyres' | 'Brakes' | 'General Service' | 'Engine' | 'Other';
  date: string; // YYYY-MM-DD
  description: string;
  cost: number;
  provider: string;
  odometer: number;
  nextServiceDate?: string; // YYYY-MM-DD
  remind: boolean;
  billPhoto?: string;
}

export interface SavedRoute {
  id: string;
  from: string;
  via: string[];
  to: string;
  startTime: string;
  endTime: string;
}

export interface LoyaltyState {
  points: number;
  tier: 'Silver' | 'Gold' | 'Platinum';
}

export interface NotificationItem {
  id: string;
  type: 'request' | 'payment' | 'trip' | 'system';
  title: string;
  body: string;
  createdAt: number; // timestamp ms
  unread: boolean;
}

export interface FixedHirePricing {
  basePrice: number | null;
  includedKm: number | null;
  extraPerKm: number | null;
  serviceRadius: number | null;
  labourPerKg: number | null;
}

export interface LoadUnloadCharge {
  id: string;
  unit: string;
  rate: number;
}

export interface CategoryRate {
  id: string;
  name: string;
  type: 'distance_count' | 'distance_weight';
  enabled: boolean;
  rates: Record<string, number>;
}

export interface PricingState {
  fixedHire: FixedHirePricing;
  loadUnload: {
    enabled: boolean;
    charges: LoadUnloadCharge[];
  };
  categories: CategoryRate[];
}

export interface TripHistoryItem {
  id: string;
  hire: HireType;
  origin: string;
  destination?: string;
  km?: number;
  vehicleType: string;
  vehicleNumber: string;
  filledPercent?: number;
  startAt: string;
  status: 'Completed' | 'Delivered' | 'Paid' | 'In transit' | 'Planned' | 'Cancelled' | 'Expired';
  amount: number;
  customerName: string;
  goods: string;
  weightKg: number;
  paymentMethod: 'UPI' | 'Cash';
}

export interface ReferralActivity {
  id: string;
  name: string;
  status: 'Pending' | 'Fully Rewarded';
  date: string;
}

export interface ReferralState {
  code: string;
  invited: number;
  completed: number;
  pending: number;
  points: number;
  activity: ReferralActivity[];
}

export interface LoggedDevice {
  id: string;
  name: string;
  lastActiveAt: number;
  isThisDevice: boolean;
}

export interface PrivacyState {
  metaSharing: boolean;
}

export interface SessionState {
  loggedIn: boolean;
}
