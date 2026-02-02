export const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

// ==================== PRICING CONSTANTS ====================
export const MARKUP_RATE = 0.16;
export const VAT_RATE = 0.21;
export const FREESTAYS_DISCOUNT = 0.15;
export const BOOKING_FEE = 15.00;
export const PASS_ONE_TIME_PRICE = 35.00;
export const PASS_ANNUAL_PRICE = 129.00;

// ==================== AMENITY ICONS MAP ====================
export const amenityIconMap = {
  'WiFi': 'Wifi',
  'Wi-Fi': 'Wifi',
  'Wireless internet': 'Wifi',
  'Free WiFi': 'Wifi',
  'Parking': 'Car',
  'Free Parking': 'Car',
  'Car Park': 'Car',
  'Restaurant': 'Utensils',
  'Dining': 'Utensils',
  'Gym': 'Dumbbell',
  'Fitness': 'Dumbbell',
  'Fitness Centre': 'Dumbbell',
  'Pool': 'Waves',
  'Swimming Pool': 'Waves',
  'Outdoor Pool': 'Waves',
  'Indoor Pool': 'Waves',
  'Coffee': 'Coffee',
  'Bar': 'Coffee',
  'Spa': 'Heart',
  'Wellness': 'Heart',
  'Air Conditioning': 'Sparkles',
  'A/C': 'Sparkles',
  '24h Reception': 'Clock',
  '24-hour Front Desk': 'Clock',
  'Room Service': 'UtensilsCrossed',
  'Beach': 'Waves',
  'Garden': 'TreePine',
  'Mountain View': 'Mountain',
  'Airport Shuttle': 'PlaneTakeoff',
};

// ==================== THEME STYLES ====================
export const themeStyles = {
  'beach': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  'city': { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' },
  'mountain': { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  'historic': { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  'family': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  'luxury': { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' },
  'romantic': { bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200' },
  'budget': { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
  'wellness': { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200' },
  'boutique': { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' },
  'ski': { bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200' },
  'golf': { bg: 'bg-lime-50', text: 'text-lime-700', border: 'border-lime-200' },
  'eco': { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
};

// ==================== HOTEL AMENITIES LIST ====================
export const allAmenities = [
  'WiFi', 'Free WiFi', 'Parking', 'Free Parking', 'Pool', 'Swimming Pool',
  'Restaurant', 'Bar', 'Gym', 'Fitness Centre', 'Spa', 'Room Service',
  'Air Conditioning', '24h Reception', 'Beach', 'Garden', 'Mountain View',
  'Airport Shuttle', 'Pet Friendly', 'Business Center', 'Laundry Service'
];

// ==================== HOTEL TYPES ====================
export const hotelTypes = [
  { value: 'hotel', label: 'Hotels' },
  { value: 'resort', label: 'Resorts' },
  { value: 'apartment', label: 'Apartments' },
  { value: 'villa', label: 'Villas' },
  { value: 'boutique', label: 'Boutique Hotels' },
  { value: 'hostel', label: 'Hostels' },
];