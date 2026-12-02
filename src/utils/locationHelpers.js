export const LOCATION_DIRECTORY = [
  { country: 'India', state: 'Tamil Nadu', district: 'Madurai', city: 'Madurai', region: 'Asia' },
  { country: 'India', state: 'Tamil Nadu', district: 'Chennai', city: 'Chennai', region: 'Asia' },
  { country: 'India', state: 'Tamil Nadu', district: 'Coimbatore', city: 'Coimbatore', region: 'Asia' },
  { country: 'India', state: 'Tamil Nadu', district: 'Tiruchirappalli', city: 'Tiruchirappalli', region: 'Asia' },
  { country: 'India', state: 'Tamil Nadu', district: 'Salem', city: 'Salem', region: 'Asia' },
  { country: 'India', state: 'Tamil Nadu', district: 'Tirunelveli', city: 'Tirunelveli', region: 'Asia' },
  { country: 'India', state: 'Tamil Nadu', district: 'Theni', city: 'Theni', region: 'Asia' },
  { country: 'India', state: 'Tamil Nadu', district: 'Dindigul', city: 'Dindigul', region: 'Asia' },
  { country: 'India', state: 'Tamil Nadu', district: 'Erode', city: 'Erode', region: 'Asia' },
  { country: 'India', state: 'Tamil Nadu', district: 'Thanjavur', city: 'Thanjavur', region: 'Asia' },
  { country: 'India', state: 'Karnataka', district: 'Bengaluru Urban', city: 'Bengaluru', region: 'Asia' },
  { country: 'India', state: 'Maharashtra', district: 'Mumbai', city: 'Mumbai', region: 'Asia' },
  { country: 'India', state: 'Delhi', district: 'New Delhi', city: 'New Delhi', region: 'Asia' },
  { country: 'India', state: 'Kerala', district: 'Ernakulam', city: 'Kochi', region: 'Asia' },
  { country: 'India', state: 'Telangana', district: 'Hyderabad', city: 'Hyderabad', region: 'Asia' },
  { country: 'United Kingdom', state: 'England', district: 'Greater London', city: 'London', region: 'Europe' },
  { country: 'United States', state: 'New York', district: 'New York', city: 'New York', region: 'North America' },
  { country: 'Singapore', state: 'Singapore', district: 'Central', city: 'Singapore', region: 'Asia' },
  { country: 'United Arab Emirates', state: 'Dubai', district: 'Dubai', city: 'Dubai', region: 'Middle East' },
  { country: 'Australia', state: 'New South Wales', district: 'Sydney', city: 'Sydney', region: 'Oceania' },
];

// Nearby districts map so Madurai prioritizes Dindigul, Theni, Sivaganga, Virudhunagar, etc.
export const NEARBY_DISTRICTS_MAP = {
  Madurai: ['Theni', 'Dindigul', 'Sivaganga', 'Virudhunagar', 'Ramanathapuram'],
  Chennai: ['Chengalpattu', 'Thiruvallur', 'Kanchipuram'],
  Coimbatore: ['Tiruppur', 'Erode', 'Nilgiris', 'Salem'],
  Tiruchirappalli: ['Thanjavur', 'Pudukkottai', 'Karur', 'Perambalur'],
  Tirunelveli: ['Thoothukudi', 'Tenkasi', 'Kanniyakumari'],
  Bengaluru: ['Bengaluru Urban', 'Bengaluru Rural', 'Mysuru'],
};

export const WORLD_REGIONS = [
  'All Regions',
  'Asia',
  'Europe',
  'North America',
  'South America',
  'Africa',
  'Middle East',
  'Oceania',
];

/**
 * Computes location priority score:
 * 5: Exact city match
 * 4: Exact district match
 * 3: Nearby district match
 * 2: Same state match
 * 1: Same country match
 * 0: International / other
 */
export function getLocationPriorityScore(articleLocation, userLocation) {
  if (!articleLocation || !userLocation) return 0;
  const aCity = (articleLocation.city || '').toLowerCase();
  const aDistrict = (articleLocation.district || '').toLowerCase();
  const aState = (articleLocation.state || '').toLowerCase();
  const aCountry = (articleLocation.country || '').toLowerCase();

  const uCity = (userLocation.city || '').toLowerCase();
  const uDistrict = (userLocation.district || '').toLowerCase();
  const uState = (userLocation.state || '').toLowerCase();
  const uCountry = (userLocation.country || '').toLowerCase();

  if (uCity && aCity === uCity) return 5;
  if (uDistrict && aDistrict === uDistrict) return 4;

  const nearbyList = (NEARBY_DISTRICTS_MAP[userLocation.district] || NEARBY_DISTRICTS_MAP[userLocation.city] || []).map(
    (d) => d.toLowerCase()
  );
  if (nearbyList.includes(aDistrict) || nearbyList.includes(aCity)) return 3;
  if (uState && aState === uState) return 2;
  if (uCountry && aCountry === uCountry) return 1;
  return 0;
}

export function formatLocationLabel(loc) {
  if (!loc) return 'Global';
  return [loc.city, loc.state, loc.country].filter(Boolean).join(', ');
}
