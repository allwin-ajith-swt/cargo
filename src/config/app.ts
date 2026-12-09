export const SUPPORT_PHONE = '+91 1800 123 4567';
export const SUPPORT_EMAIL = 'support@velaancargo.in';
export const APP_VERSION = '1.0.0';

export const STATES_DISTRICTS: Record<string, string[]> = {
  'Tamil Nadu': [
    'Chennai',
    'Coimbatore',
    'Madurai',
    'Tirunelveli',
    'Tiruchirappalli',
    'Salem',
    'Thoothukudi',
    'Kanyakumari',
  ],
  Kerala: ['Thiruvananthapuram', 'Kochi', 'Kozhikode'],
  Karnataka: ['Bengaluru', 'Mysuru', 'Mangaluru'],
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Tirupati'],
  Telangana: ['Hyderabad', 'Warangal', 'Nizamabad'],
  Puducherry: ['Puducherry', 'Karaikal', 'Yanam'],
};

export const TERMS_SECTIONS = [
  {
    heading: '1. Fleet Owner & Driver Responsibilities',
    body: 'You confirm that you own or are authorized to operate the registered vehicle, hold a valid driving license, RC book, insurance, and fitness certificate, and will transport goods safely and on time.',
  },
  {
    heading: '2. Pricing & Payments',
    body: 'Fixed Hire and Shared Hire rates are set by you in Cargo Settings. Customers pay directly via UPI or cash as agreed on the trip. Velaan Cargo does not hold your trip earnings.',
  },
  {
    heading: '3. Cancellations & Conduct',
    body: 'Repeatedly cancelling accepted trips or misbehaving with customers may result in temporary suspension of your account.',
  },
  {
    heading: '4. Data & Privacy',
    body: 'Your live location is shared with customers only while you are online or on an active trip. You can request permanent account deletion at any time from Privacy & Security.',
  },
];
