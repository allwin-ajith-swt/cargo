import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  ActionNeededItem,
  ActiveTrip,
  AvailabilityState,
  CategoryRate,
  DriverProfile,
  FixedHirePricing,
  Language,
  LoggedDevice,
  LoyaltyState,
  MaintenanceRecord,
  NotificationItem,
  PricingState,
  PrivacyState,
  ReferralState,
  SavedRoute,
  ScheduledTrip,
  SessionState,
  TripHistoryItem,
  TripRequest,
  Vehicle,
  VerificationStatus,
} from '../types/demo';

export const TRUCK_PLACEHOLDER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90" fill="none">
      <rect width="120" height="90" rx="12" fill="#F2F4F7"/>
      <rect x="16" y="26" width="54" height="36" rx="4" fill="#0A2472"/>
      <path d="M70 36h22l10 12v14H70V36z" fill="#FFBA08"/>
      <rect x="75" y="40" width="14" height="10" rx="2" fill="#FFFFFF"/>
      <circle cx="34" cy="64" r="8" fill="#101828"/>
      <circle cx="34" cy="64" r="3.5" fill="#FFFFFF"/>
      <circle cx="86" cy="64" r="8" fill="#101828"/>
      <circle cx="86" cy="64" r="3.5" fill="#FFFFFF"/>
    </svg>`,
  );

export const AVATAR_PLACEHOLDER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <rect width="80" height="80" rx="40" fill="#FFBA08"/>
      <text x="40" y="49" text-anchor="middle" font-family="Lato,sans-serif" font-weight="900" font-size="28" fill="#0A2472">AK</text>
    </svg>`,
  );

const DEFAULT_CATEGORIES: CategoryRate[] = [
  {
    id: 'cat-veg',
    name: 'Vegetables',
    type: 'distance_count',
    enabled: true,
    rates: { '0-50': 15, '51-150': 25, '151-300': 40, '300+': 55 },
  },
  {
    id: 'cat-fruits',
    name: 'Fruits',
    type: 'distance_count',
    enabled: false,
    rates: { '0-50': 18, '51-150': 28, '151-300': 45, '300+': 60 },
  },
  {
    id: 'cat-produce',
    name: 'Produce / Agriculture',
    type: 'distance_weight',
    enabled: false,
    rates: {},
  },
  {
    id: 'cat-general',
    name: 'General goods',
    type: 'distance_weight',
    enabled: true,
    rates: {
      '0-50|0-100': 250,
      '0-50|101-500': 500,
      '51-150|0-100': 400,
      '51-150|101-500': 850,
    },
  },
  {
    id: 'cat-textiles',
    name: 'Textiles',
    type: 'distance_weight',
    enabled: true,
    rates: {
      '0-50|0-100': 300,
      '0-50|101-500': 600,
      '51-150|101-500': 1000,
    },
  },
  {
    id: 'cat-building',
    name: 'Building materials',
    type: 'distance_weight',
    enabled: false,
    rates: {},
  },
];

export function computeFixedHireTotal(
  pricing: FixedHirePricing,
  distanceKm: number,
  weightKg: number,
  includeLabour = true,
) {
  const base = pricing.basePrice ?? 1000;
  const included = pricing.includedKm ?? 10;
  const extra = pricing.extraPerKm ?? 10;
  const labourPerKg = pricing.labourPerKg ?? 0;
  const extraKm = Math.max(0, distanceKm - included);
  const transport = Math.round(base + extraKm * extra);
  const labour = includeLabour && labourPerKg > 0 ? Math.round(weightKg * labourPerKg) : 0;
  return { base, included, extra, transport, labour, total: transport + labour };
}

interface DemoState {
  driver: DriverProfile;
  vehicle: Vehicle | null;
  availability: AvailabilityState;
  requests: TripRequest[];
  trips: ScheduledTrip[];
  activeTrip: ActiveTrip | null;
  actionNeeded: ActionNeededItem[];
  maintenance: MaintenanceRecord[];
  savedRoutes: SavedRoute[];
  loyalty: LoyaltyState;
  notifications: NotificationItem[];
  pricing: PricingState;
  tripHistory: TripHistoryItem[];
  referral: ReferralState;
  devices: LoggedDevice[];
  privacy: PrivacyState;
  session: SessionState;
  isLoading: boolean;
  toast: string | null;

  showToast: (msg: string) => void;
  clearToast: () => void;
  setLoading: (v: boolean) => void;
  setLanguage: (lang: Language) => void;
  saveProfile: (patch: Partial<DriverProfile>) => void;
  savePayment: (upiId: string, upiQr?: string) => void;

  goOnline: () => void;
  goOffline: () => void;
  turnOnLocation: () => void;

  markRequestRead: (id: string) => void;
  sendQuote: (id: string, amount: number) => void;
  declineRequest: (id: string) => void;
  acceptSharedRequest: (id: string) => void;
  publishDemand: (id: string) => void;
  dismissDemand: (id: string) => void;

  advanceActiveTrip: () => void;
  completeDelivery: () => void;
  confirmPaymentReceived: (actionId: string) => void;
  markNotificationsRead: () => void;

  registerVehicle: (v: Vehicle) => void;
  updateVehicle: (patch: Partial<Vehicle>) => void;
  removeVehicle: () => void;
  addMaintenance: (rec: Omit<MaintenanceRecord, 'id'>) => void;
  updateMaintenance: (id: string, patch: Partial<MaintenanceRecord>) => void;
  deleteMaintenance: (id: string) => void;

  addTrip: (trip: Omit<ScheduledTrip, 'id'>) => void;
  updateTrip: (id: string, patch: Partial<ScheduledTrip>) => void;
  cancelTrip: (id: string) => void;
  addSavedRoute: (route: Omit<SavedRoute, 'id'>) => void;
  updateSavedRoute: (id: string, patch: Partial<SavedRoute>) => void;
  deleteSavedRoute: (id: string) => void;
  publishSavedRoute: (id: string) => void;

  // Cargo Settings
  saveFixedHire: (fh: FixedHirePricing) => void;
  setLoadUnloadEnabled: (enabled: boolean) => void;
  upsertLoadUnloadCharge: (unit: string, rate: number, id?: string) => void;
  deleteLoadUnloadCharge: (id: string) => void;
  enableCategory: (id: string) => void;
  saveCategoryRates: (id: string, rates: Record<string, number>) => void;

  // Privacy, Devices & Session
  logoutDevice: (id: string) => void;
  logoutAllDevices: () => void;
  toggleMetaSharing: (v: boolean) => void;
  login: (phone?: string) => void;
  logout: () => void;
  deleteAccount: () => void;

  // Demo Controls
  resetDemo: () => void;
  jumpHomeState: (
    preset: 'offline' | 'online_waiting' | 'online_requests' | 'paused' | 'active_trip' | 'location_off' | 'loading',
  ) => void;
  jumpVehicleState: (preset: 'none' | VerificationStatus | 'expiring') => void;
  jumpMaintenanceState: (preset: 'empty' | 'populated') => void;
  jumpCargoState: (preset: 'not_set_up' | 'set_up') => void;
}

export function createSeedData() {
  const now = Date.now();
  return {
    driver: {
      name: 'John Doe',
      phone: '+91 98765 43210',
      city: 'Tirunelveli, Tamil Nadu',
      avatar: AVATAR_PLACEHOLDER,
      language: 'en' as Language,
      upiId: 'john@upi',
      email: 'john.kumar@velaancargo.in',
      address: '14, South Car Street, Vannarpettai',
      state: 'Tamil Nadu',
      district: 'Tirunelveli',
      pincode: '627003',
    },
    vehicle: {
      plate: 'TN72KK1516',
      make: 'Eicher',
      model: 'Pro 2059',
      type: 'Truck',
      capacityTons: 5.5,
      year: 2026,
      photo: TRUCK_PLACEHOLDER,
      verification: 'verified' as VerificationStatus,
      documents: {
        rc: { status: 'verified' as VerificationStatus, expiry: '2030-05-12' },
        insurance: { status: 'none' as VerificationStatus },
        fitness: { status: 'none' as VerificationStatus },
        permit: { status: 'none' as VerificationStatus },
      },
    },
    availability: {
      online: true,
      onlineSince: new Date(now - 80 * 60 * 1000).toISOString(),
      pausedUntil: null,
      locationOn: true,
      place: 'Anna Nagar, Chennai',
    },
    requests: [
      {
        id: 'req-1',
        kind: 'booking' as const,
        hire: 'fixed' as const,
        status: 'new' as const,
        customer: { name: 'Caren James', phone: '99999*****', rating: 4.6, tripsCount: 23 },
        receiver: { name: 'Jith', phone: '84848*****' },
        route: {
          from: 'Chennai',
          to: 'Trichy',
          fromLandmark: 'Near Toll',
          toLandmark: 'Near Dmart',
        },
        distanceKm: 328.7,
        pickupAwayKm: 2.4,
        pickupOffsetMins: 120,
        weightKg: 1000,
        goods: 'Raw Mango',
        estPrice: 9187,
        earning: 9187,
        receivedAt: new Date(now - 5 * 60 * 1000).toISOString(),
        unread: true,
      },
      {
        id: 'req-2',
        kind: 'booking' as const,
        hire: 'shared' as const,
        status: 'new' as const,
        customer: { name: 'Karthik Raja', phone: '98401*****', rating: 4.8, tripsCount: 15 },
        receiver: { name: 'Mani', phone: '97890*****' },
        route: {
          from: 'Madurai',
          to: 'Trichy',
          fromLandmark: 'Mattuthavani',
          toLandmark: 'Central Bus Stand',
        },
        distanceKm: 127.1,
        pickupAwayKm: 2.4,
        pickupOffsetMins: 180,
        weightKg: 1000,
        goods: 'Cluster Beans (REQ-1432)',
        estPrice: 2500,
        earning: 2500,
        receivedAt: new Date(now - 12 * 60 * 1000).toISOString(),
        unread: false,
        durationText: '3 h 38 min',
        linkedTripId: 'trip-1',
      },
      {
        id: 'req-3',
        kind: 'booking' as const,
        hire: 'fixed' as const,
        status: 'quote_sent' as const,
        customer: { name: 'Suresh Babu', phone: '94431*****', rating: 4.5, tripsCount: 9 },
        receiver: { name: 'Ramesh', phone: '94421*****' },
        route: { from: 'Palayamkottai', to: 'Nagercoil' },
        distanceKm: 71,
        pickupAwayKm: 3.1,
        pickupOffsetMins: 240,
        weightKg: 2000,
        goods: 'Coconut & Spices',
        estPrice: 11610,
        earning: 11610,
        quotedAmount: 11610,
        receivedAt: new Date(now - 25 * 60 * 1000).toISOString(),
        unread: false,
      },
      {
        id: 'req-4',
        kind: 'demand' as const,
        hire: 'shared' as const,
        status: 'new' as const,
        customer: { name: 'Nearby Customer', phone: '90000*****', rating: 4.7, tripsCount: 5 },
        route: { from: 'Tirunelveli', to: 'Madurai' },
        distanceKm: 155,
        pickupAwayKm: 6.2,
        pickupOffsetMins: 360,
        weightKg: 650,
        goods: 'Textiles',
        estPrice: 1800,
        earning: 1800,
        receivedAt: new Date(now - 60 * 1000).toISOString(),
        unread: true,
      },
    ],
    trips: [
      {
        id: 'trip-1',
        hire: 'shared' as const,
        status: 'scheduled' as const,
        route: 'Madurai → Trichy',
        via: 'Dindigul',
        date: 'Today',
        startTime: '2:00 PM',
        endTime: '5:30 PM',
        capacityKg: 4000,
        bookedKg: 1000,
        category: 'General goods',
        loadingIncluded: true,
      },
      {
        id: 'trip-2',
        hire: 'fixed' as const,
        status: 'active' as const,
        route: 'Live Location (Anna Nagar, Chennai)',
        date: 'Today',
        startTime: '11:29 AM',
        capacityKg: 5500,
        bookedKg: 0,
      },
    ],
    activeTrip: null as ActiveTrip | null,
    actionNeeded: [] as ActionNeededItem[],
    maintenance: [
      {
        id: 'm-1',
        type: 'Oil Change' as const,
        date: '2026-11-12',
        description: 'Engine oil & filter replacement',
        cost: 4200,
        provider: 'Sri Murugan Motors',
        odometer: 78200,
        nextServiceDate: '2027-02-12',
        remind: true,
      },
      {
        id: 'm-2',
        type: 'Tyres' as const,
        date: '2026-10-02',
        description: 'Rear tyre rotation & wheel alignment',
        cost: 8800,
        provider: 'MRF Tyres & Care',
        odometer: 75400,
        remind: false,
      },
      {
        id: 'm-3',
        type: 'General Service' as const,
        date: '2026-08-15',
        description: 'Full brake & clutch inspection',
        cost: 1500,
        provider: 'Sri Murugan Motors',
        odometer: 72100,
        remind: false,
      },
    ],
    savedRoutes: [
      {
        id: 'sr-1',
        from: 'Tirunelveli',
        via: [],
        to: 'Thoothukudi',
        startTime: '09:30 PM',
        endTime: '11:30 PM',
      },
      {
        id: 'sr-2',
        from: 'Madurai',
        via: ['Trichy'],
        to: 'Chennai',
        startTime: '06:00 AM',
        endTime: '02:00 PM',
      },
    ],
    loyalty: { points: 1250, tier: 'Silver' as const },
    notifications: [
      {
        id: 'n-1',
        type: 'request' as const,
        title: 'New Fixed Hire Request',
        body: 'Caren James requested Chennai → Trichy (1,000 kg Raw Mango)',
        createdAt: now - 5 * 60 * 1000,
        unread: true,
      },
      {
        id: 'n-2',
        type: 'request' as const,
        title: 'Nearby Demand',
        body: '650 kg Textiles from Tirunelveli → Madurai (6.2 km away)',
        createdAt: now - 2 * 60 * 1000,
        unread: true,
      },
      {
        id: 'n-3',
        type: 'payment' as const,
        title: 'Payment Received',
        body: '₹4,800 received via UPI for Tirunelveli → Thoothukudi',
        createdAt: now - 26 * 60 * 60 * 1000,
        unread: false,
      },
    ],
    pricing: {
      fixedHire: {
        basePrice: 1000,
        includedKm: 10,
        extraPerKm: 10,
        serviceRadius: 10,
        labourPerKg: 5,
      },
      loadUnload: {
        enabled: true,
        charges: [
          { id: 'lu-1', unit: 'Bag', rate: 10 },
          { id: 'lu-2', unit: 'Box', rate: 15 },
          { id: 'lu-3', unit: 'Crate', rate: 20 },
        ],
      },
      categories: DEFAULT_CATEGORIES,
    } as PricingState,
    tripHistory: [
      {
        id: 'th-1',
        hire: 'fixed' as const,
        origin: 'Anna Nagar, Chennai',
        km: 328.7,
        vehicleType: 'Truck',
        vehicleNumber: 'TN72KK1516',
        startAt: '08 Dec 2026, 09:30 AM',
        status: 'Completed' as const,
        amount: 9187,
        customerName: 'Caren James',
        goods: 'Raw Mango',
        weightKg: 1000,
        paymentMethod: 'UPI' as const,
      },
      {
        id: 'th-2',
        hire: 'shared' as const,
        origin: 'Madurai',
        destination: 'Trichy',
        km: 127.1,
        vehicleType: 'Truck',
        vehicleNumber: 'TN72KK1516',
        filledPercent: 64,
        startAt: '07 Dec 2026, 02:00 PM',
        status: 'Paid' as const,
        amount: 2500,
        customerName: 'Karthik Raja',
        goods: 'Cluster Beans',
        weightKg: 1000,
        paymentMethod: 'UPI' as const,
      },
      {
        id: 'th-3',
        hire: 'shared' as const,
        origin: 'Tirunelveli',
        destination: 'Thoothukudi',
        km: 48,
        vehicleType: 'Truck',
        vehicleNumber: 'TN72KK1516',
        filledPercent: 80,
        startAt: '06 Dec 2026, 04:00 PM',
        status: 'In transit' as const,
        amount: 1650,
        customerName: 'Mani Kandan',
        goods: 'Textiles',
        weightKg: 650,
        paymentMethod: 'Cash' as const,
      },
      {
        id: 'th-4',
        hire: 'fixed' as const,
        origin: 'Palayamkottai',
        km: 71,
        vehicleType: 'Truck',
        vehicleNumber: 'TN72KK1516',
        startAt: '05 Dec 2026, 11:00 AM',
        status: 'Planned' as const,
        amount: 5200,
        customerName: 'Suresh Babu',
        goods: 'Coconut',
        weightKg: 2000,
        paymentMethod: 'UPI' as const,
      },
      {
        id: 'th-5',
        hire: 'shared' as const,
        origin: 'Salem',
        destination: 'Coimbatore',
        km: 165,
        vehicleType: 'Truck',
        vehicleNumber: 'TN72KK1516',
        filledPercent: 40,
        startAt: '03 Dec 2026, 08:00 AM',
        status: 'Cancelled' as const,
        amount: 1900,
        customerName: 'Ravi Kumar',
        goods: 'General goods',
        weightKg: 500,
        paymentMethod: 'Cash' as const,
      },
      {
        id: 'th-6',
        hire: 'fixed' as const,
        origin: 'Erode',
        km: 95,
        vehicleType: 'Truck',
        vehicleNumber: 'TN72KK1516',
        startAt: '01 Dec 2026, 06:30 AM',
        status: 'Expired' as const,
        amount: 3200,
        customerName: 'Selvam',
        goods: 'Turmeric',
        weightKg: 1200,
        paymentMethod: 'UPI' as const,
      },
    ] as TripHistoryItem[],
    referral: {
      code: 'john1516',
      invited: 3,
      completed: 1,
      pending: 2,
      points: 200,
      activity: [
        { id: 'ra-1', name: 'Balan joined using your code', status: 'Pending' as const, date: '06 Dec 2026' },
        { id: 'ra-2', name: 'Senthil joined using your code', status: 'Pending' as const, date: '02 Dec 2026' },
        { id: 'ra-3', name: 'Murugan reached Silver tier', status: 'Fully Rewarded' as const, date: '24 Nov 2026' },
      ],
    } as ReferralState,
    devices: [
      { id: 'dev-1', name: 'This device (Android)', lastActiveAt: now, isThisDevice: true },
      { id: 'dev-2', name: 'Redmi Note 11', lastActiveAt: now - 2 * 24 * 60 * 60 * 1000, isThisDevice: false },
    ] as LoggedDevice[],
    privacy: { metaSharing: false } as PrivacyState,
    session: { loggedIn: true } as SessionState,
  };
}

const seed = createSeedData();

export const useDemoStore = create<DemoState>()(
  persist(
    (set, get) => ({
      ...seed,
      isLoading: false,
      toast: null,

      showToast: (msg) => {
        set({ toast: msg });
        setTimeout(() => {
          if (get().toast === msg) set({ toast: null });
        }, 2800);
      },
      clearToast: () => set({ toast: null }),
      setLoading: (v) => set({ isLoading: v }),
      setLanguage: (language) => set((s) => ({ driver: { ...s.driver, language } })),

      saveProfile: (patch) => {
        set((s) => ({ driver: { ...s.driver, ...patch } }));
        get().showToast('Profile updated');
      },

      savePayment: (upiId, upiQr) => {
        set((s) => ({ driver: { ...s.driver, upiId, upiQr } }));
        get().showToast('Payment details updated successfully');
      },

      goOnline: () =>
        set((s) => ({
          availability: {
            ...s.availability,
            online: true,
            onlineSince: new Date().toISOString(),
            pausedUntil: null,
            locationOn: true,
          },
        })),

      goOffline: () =>
        set((s) => ({
          availability: { ...s.availability, online: false, onlineSince: null },
        })),

      turnOnLocation: () =>
        set((s) => ({
          availability: { ...s.availability, locationOn: true },
        })),

      markRequestRead: (id) =>
        set((s) => ({
          requests: s.requests.map((r) => (r.id === id ? { ...r, unread: false } : r)),
        })),

      sendQuote: (id, amount) => {
        set((s) => ({
          requests: s.requests.map((r) =>
            r.id === id
              ? { ...r, status: 'quote_sent', quotedAmount: amount, unread: false }
              : r,
          ),
        }));
        get().showToast(`Quote ₹${amount.toLocaleString('en-IN')} sent!`);

        setTimeout(() => {
          const req = get().requests.find((r) => r.id === id);
          if (!req || req.status !== 'quote_sent') return;
          set((s) => ({
            activeTrip: {
              requestId: req.id,
              step: 0,
              customerName: req.customer.name,
              customerPhone: req.customer.phone,
              route: `${req.route.from} → ${req.route.to}`,
              amount: req.quotedAmount ?? req.estPrice,
              paid: false,
            },
            requests: s.requests.filter((r) => r.id !== id && r.status !== 'quote_sent'),
          }));
          get().showToast(`${req.customer.name} accepted your quote!`);
        }, 3000);
      },

      declineRequest: (id) => {
        set((s) => ({ requests: s.requests.filter((r) => r.id !== id) }));
        get().showToast('Request declined');
      },

      acceptSharedRequest: (id) => {
        const req = get().requests.find((r) => r.id === id);
        if (!req) return;
        set((s) => ({
          requests: s.requests.filter((r) => r.id !== id),
          trips: s.trips.map((t) =>
            t.id === (req.linkedTripId || 'trip-1')
              ? { ...t, bookedKg: Math.min(t.capacityKg, t.bookedKg + req.weightKg) }
              : t,
          ),
        }));
        get().showToast('Booked. Added to your trip');
      },

      publishDemand: (id) => {
        const req = get().requests.find((r) => r.id === id);
        if (!req) return;
        const newTrip: ScheduledTrip = {
          id: `trip-${Date.now()}`,
          hire: req.hire,
          status: 'scheduled',
          route: `${req.route.from} → ${req.route.to}`,
          date: 'Today',
          startTime: '6:00 PM',
          capacityKg: (get().vehicle?.capacityTons ?? 5.5) * 1000,
          bookedKg: 0,
        };
        set((s) => ({
          requests: s.requests.filter((r) => r.id !== id),
          trips: [newTrip, ...s.trips],
        }));
        get().showToast('Trip published for demand!');
      },

      dismissDemand: (id) => {
        set((s) => ({ requests: s.requests.filter((r) => r.id !== id) }));
        get().showToast('Demand dismissed');
      },

      advanceActiveTrip: () => {
        const active = get().activeTrip;
        if (!active) return;
        if (active.step < 3) {
          set({ activeTrip: { ...active, step: (active.step + 1) as 0 | 1 | 2 | 3 } });
        } else {
          set((s) => ({
            activeTrip: null,
            actionNeeded: [
              ...s.actionNeeded,
              {
                id: `act-${Date.now()}`,
                type: 'payment',
                tripId: active.requestId,
                route: active.route,
                customerName: active.customerName,
                amount: active.amount,
              },
            ],
          }));
          get().showToast('Trip delivered! Collect payment.');
        }
      },

      completeDelivery: () => {
        const active = get().activeTrip;
        if (!active) return;
        set((s) => ({
          activeTrip: null,
          actionNeeded: [
            ...s.actionNeeded,
            {
              id: `act-${Date.now()}`,
              type: 'payment',
              tripId: active.requestId,
              route: active.route,
              customerName: active.customerName,
              amount: active.amount,
            },
          ],
          notifications: [
            {
              id: `n-${Date.now()}`,
              type: 'trip',
              title: 'Delivery Confirmed',
              body: `${active.route} delivered. Collect ₹${active.amount.toLocaleString('en-IN')} from ${active.customerName}.`,
              createdAt: Date.now(),
              unread: true,
            },
            ...s.notifications,
          ],
        }));
      },

      confirmPaymentReceived: (actionId) => {
        set((s) => ({ actionNeeded: s.actionNeeded.filter((a) => a.id !== actionId) }));
        get().showToast('Payment confirmed!');
      },

      markNotificationsRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, unread: false })),
        })),

      registerVehicle: (v) => {
        set({ vehicle: v });
        get().showToast('Vehicle registered! Verification pending.');
      },

      updateVehicle: (patch) => {
        set((s) => ({ vehicle: s.vehicle ? { ...s.vehicle, ...patch } : null }));
        get().showToast('Vehicle details saved');
      },

      removeVehicle: () => {
        set({ vehicle: null });
        get().showToast('Vehicle removed');
      },

      addMaintenance: (rec) => {
        const newRec: MaintenanceRecord = { ...rec, id: `m-${Date.now()}` };
        set((s) => ({ maintenance: [newRec, ...s.maintenance] }));
        get().showToast('Maintenance record saved');
      },

      updateMaintenance: (id, patch) => {
        set((s) => ({
          maintenance: s.maintenance.map((m) => (m.id === id ? { ...m, ...patch } : m)),
        }));
        get().showToast('Maintenance record updated');
      },

      deleteMaintenance: (id) => {
        set((s) => ({ maintenance: s.maintenance.filter((m) => m.id !== id) }));
        get().showToast('Maintenance record deleted');
      },

      addTrip: (trip) => {
        set((s) => ({ trips: [{ ...trip, id: `trip-${Date.now()}` }, ...s.trips] }));
        get().showToast('Trip published!');
      },

      updateTrip: (id, patch) => {
        set((s) => ({ trips: s.trips.map((t) => (t.id === id ? { ...t, ...patch } : t)) }));
        get().showToast('Trip updated');
      },

      cancelTrip: (id) => {
        set((s) => ({ trips: s.trips.filter((t) => t.id !== id) }));
        get().showToast('Trip cancelled');
      },

      addSavedRoute: (route) => {
        set((s) => ({ savedRoutes: [{ ...route, id: `sr-${Date.now()}` }, ...s.savedRoutes] }));
        get().showToast('Route saved');
      },

      updateSavedRoute: (id, patch) => {
        set((s) => ({
          savedRoutes: s.savedRoutes.map((r) => (r.id === id ? { ...r, ...patch } : r)),
        }));
        get().showToast('Route updated');
      },

      deleteSavedRoute: (id) => {
        set((s) => ({ savedRoutes: s.savedRoutes.filter((r) => r.id !== id) }));
        get().showToast('Route deleted');
      },

      publishSavedRoute: (id) => {
        const route = get().savedRoutes.find((r) => r.id === id);
        if (!route) return;
        const newTrip: ScheduledTrip = {
          id: `trip-${Date.now()}`,
          hire: 'shared',
          status: 'scheduled',
          route: `${route.from} → ${route.to}`,
          via: route.via.join(', ') || undefined,
          date: 'Today',
          startTime: route.startTime,
          endTime: route.endTime,
          capacityKg: (get().vehicle?.capacityTons ?? 5.5) * 1000,
          bookedKg: 0,
        };
        set((s) => ({ trips: [newTrip, ...s.trips] }));
        get().showToast(`Published ${route.from} → ${route.to}!`);
      },

      saveFixedHire: (fixedHire) => {
        set((s) => ({ pricing: { ...s.pricing, fixedHire } }));
        get().showToast('Fixed Hire pricing saved');
      },

      setLoadUnloadEnabled: (enabled) => {
        set((s) => ({
          pricing: {
            ...s.pricing,
            loadUnload: { ...s.pricing.loadUnload, enabled },
          },
        }));
      },

      upsertLoadUnloadCharge: (unit, rate, id) => {
        set((s) => {
          const charges = id
            ? s.pricing.loadUnload.charges.map((c) => (c.id === id ? { ...c, unit, rate } : c))
            : [...s.pricing.loadUnload.charges, { id: `lu-${Date.now()}`, unit, rate }];
          return {
            pricing: {
              ...s.pricing,
              loadUnload: { ...s.pricing.loadUnload, charges },
            },
          };
        });
        get().showToast('Loading charge saved');
      },

      deleteLoadUnloadCharge: (id) => {
        set((s) => ({
          pricing: {
            ...s.pricing,
            loadUnload: {
              ...s.pricing.loadUnload,
              charges: s.pricing.loadUnload.charges.filter((c) => c.id !== id),
            },
          },
        }));
        get().showToast('Unit removed');
      },

      enableCategory: (id) => {
        const cat = get().pricing.categories.find((c) => c.id === id);
        if (!cat) return;
        const defaultRates: Record<string, number> =
          cat.type === 'distance_count'
            ? { '0-50': 15, '51-150': 25, '151-300': 40, '300+': 55 }
            : { '0-50|0-100': 250, '0-50|101-500': 500, '51-150|101-500': 850 };
        set((s) => ({
          pricing: {
            ...s.pricing,
            categories: s.pricing.categories.map((c) =>
              c.id === id ? { ...c, enabled: true, rates: Object.keys(c.rates).length ? c.rates : defaultRates } : c,
            ),
          },
        }));
        get().showToast(`${cat.name} enabled. Default rates are filled in. You can change them anytime.`);
      },

      saveCategoryRates: (id, rates) => {
        set((s) => ({
          pricing: {
            ...s.pricing,
            categories: s.pricing.categories.map((c) => (c.id === id ? { ...c, rates } : c)),
          },
        }));
        get().showToast('Pricing updated successfully!');
      },

      logoutDevice: (id) => {
        set((s) => ({ devices: s.devices.filter((d) => d.id !== id) }));
        get().showToast('Device logged out');
      },

      logoutAllDevices: () => {
        set((s) => ({ devices: s.devices.filter((d) => d.isThisDevice) }));
        get().showToast('Logged out of all other devices');
      },

      toggleMetaSharing: (metaSharing) => {
        set({ privacy: { metaSharing } });
        get().showToast(`Usage data sharing with Meta has been turned ${metaSharing ? 'on' : 'off'}.`);
      },

      login: (phone) => {
        set((s) => ({
          session: { loggedIn: true },
          driver: phone ? { ...s.driver, phone: `+91 ${phone}` } : s.driver,
        }));
      },

      logout: () => {
        set({ session: { loggedIn: false } });
      },

      deleteAccount: () => {
        const fresh = createSeedData();
        set({ ...fresh, session: { loggedIn: false } });
        get().showToast('Your account and personal data have been deleted.');
      },

      resetDemo: () => {
        const fresh = createSeedData();
        set({ ...fresh, isLoading: true });
        setTimeout(() => set({ isLoading: false }), 600);
      },

      jumpHomeState: (preset) => {
        const fresh = createSeedData();
        if (preset === 'loading') {
          set({ isLoading: true });
          setTimeout(() => set({ isLoading: false }), 800);
          return;
        }
        if (preset === 'offline') {
          set({
            activeTrip: null,
            availability: { ...fresh.availability, online: false, onlineSince: null, pausedUntil: null, locationOn: true },
          });
        } else if (preset === 'online_waiting') {
          set({
            activeTrip: null,
            requests: [],
            availability: { ...fresh.availability, online: true, pausedUntil: null, locationOn: true },
          });
        } else if (preset === 'online_requests') {
          set({
            activeTrip: null,
            requests: fresh.requests,
            availability: { ...fresh.availability, online: true, pausedUntil: null, locationOn: true },
          });
        } else if (preset === 'paused') {
          set({
            activeTrip: null,
            availability: {
              ...fresh.availability,
              online: false,
              pausedUntil: new Date(Date.now() + 125 * 60 * 1000).toISOString(),
              pausedReason: "Paused for your Shared trip at 2:00 PM. You'll be live again at 4:30 PM",
              locationOn: true,
            },
          });
        } else if (preset === 'active_trip') {
          set({
            activeTrip: {
              requestId: 'req-1',
              step: 1,
              customerName: 'Caren James',
              customerPhone: '99999*****',
              route: 'Chennai → Trichy',
              amount: 9187,
              paid: false,
            },
            availability: { ...fresh.availability, online: true, pausedUntil: null, locationOn: true },
          });
        } else if (preset === 'location_off') {
          set({
            activeTrip: null,
            availability: { ...fresh.availability, online: false, locationOn: false },
          });
        }
      },

      jumpVehicleState: (preset) => {
        const fresh = createSeedData();
        if (preset === 'none') {
          set({ vehicle: null });
          return;
        }
        if (preset === 'expiring') {
          set({
            vehicle: {
              ...fresh.vehicle,
              verification: 'verified',
              documents: { ...fresh.vehicle.documents, rc: { status: 'verified', expiry: 'Expiring in 5 days' } },
            },
          });
          return;
        }
        set({
          vehicle: {
            ...fresh.vehicle,
            verification: preset,
            rejectReason: preset === 'rejected' ? 'RC Book photo is blurry. Please re-upload a clear photo.' : undefined,
            documents: { ...fresh.vehicle.documents, rc: { status: preset } },
          },
        });
      },

      jumpMaintenanceState: (preset) => {
        const fresh = createSeedData();
        set({ maintenance: preset === 'empty' ? [] : fresh.maintenance });
      },

      jumpCargoState: (preset) => {
        const fresh = createSeedData();
        if (preset === 'not_set_up') {
          set({
            pricing: {
              fixedHire: { basePrice: null, includedKm: null, extraPerKm: null, serviceRadius: 10, labourPerKg: null },
              loadUnload: { enabled: false, charges: [] },
              categories: DEFAULT_CATEGORIES.map((c) => ({ ...c, enabled: false })),
            },
          });
        } else {
          set({ pricing: fresh.pricing });
        }
      },
    }),
    {
      name: 'velaan-driver-demo-v2',
      version: 2,
      migrate: (persistedState: any) => {
        const fresh = createSeedData();
        return { ...fresh, ...persistedState };
      },
      partialize: (state) => ({
        driver: state.driver,
        vehicle: state.vehicle,
        availability: state.availability,
        requests: state.requests,
        trips: state.trips,
        activeTrip: state.activeTrip,
        actionNeeded: state.actionNeeded,
        maintenance: state.maintenance,
        savedRoutes: state.savedRoutes,
        loyalty: state.loyalty,
        notifications: state.notifications,
        pricing: state.pricing,
        tripHistory: state.tripHistory,
        referral: state.referral,
        devices: state.devices,
        privacy: state.privacy,
        session: state.session,
      }),
    },
  ),
);
