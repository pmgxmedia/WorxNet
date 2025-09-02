// South African suburbs and towns with coordinates for proximity detection
export interface Location {
  name: string;
  province: string;
  lat: number;
  lng: number;
}

export const southAfricanLocations: Location[] = [
  // Gauteng - Johannesburg area
  { name: "Sandton", province: "Gauteng", lat: -26.1076, lng: 28.0567 },
  { name: "Rosebank", province: "Gauteng", lat: -26.1463, lng: 28.0436 },
  { name: "Randburg", province: "Gauteng", lat: -26.0943, lng: 27.9760 },
  { name: "Midrand", province: "Gauteng", lat: -25.9953, lng: 28.1290 },
  { name: "Fourways", province: "Gauteng", lat: -26.0123, lng: 28.0092 },
  { name: "Roodepoort", province: "Gauteng", lat: -26.1615, lng: 27.8717 },
  { name: "Kempton Park", province: "Gauteng", lat: -26.1009, lng: 28.2293 },
  { name: "Bedfordview", province: "Gauteng", lat: -26.1738, lng: 28.1291 },
  { name: "Boksburg", province: "Gauteng", lat: -26.2085, lng: 28.2621 },
  { name: "Germiston", province: "Gauteng", lat: -26.2251, lng: 28.1772 },
  { name: "Benoni", province: "Gauteng", lat: -26.1888, lng: 28.3207 },
  { name: "Springs", province: "Gauteng", lat: -26.2498, lng: 28.4396 },
  
  // Gauteng - Pretoria area
  { name: "Pretoria Central", province: "Gauteng", lat: -25.7479, lng: 28.2293 },
  { name: "Centurion", province: "Gauteng", lat: -25.8601, lng: 28.1880 },
  { name: "Hatfield", province: "Gauteng", lat: -25.7545, lng: 28.2336 },
  { name: "Menlyn", province: "Gauteng", lat: -25.7842, lng: 28.2779 },
  { name: "Brooklyn", province: "Gauteng", lat: -25.7642, lng: 28.2364 },
  { name: "Waterkloof", province: "Gauteng", lat: -25.7727, lng: 28.2364 },
  
  // Western Cape - Cape Town area
  { name: "Cape Town CBD", province: "Western Cape", lat: -33.9249, lng: 18.4241 },
  { name: "Sea Point", province: "Western Cape", lat: -33.9151, lng: 18.3785 },
  { name: "Camps Bay", province: "Western Cape", lat: -33.9513, lng: 18.3765 },
  { name: "Claremont", province: "Western Cape", lat: -33.9815, lng: 18.4647 },
  { name: "Rondebosch", province: "Western Cape", lat: -33.9702, lng: 18.4749 },
  { name: "Wynberg", province: "Western Cape", lat: -34.0186, lng: 18.4708 },
  { name: "Constantia", province: "Western Cape", lat: -34.0274, lng: 18.4288 },
  { name: "Stellenbosch", province: "Western Cape", lat: -33.9321, lng: 18.8602 },
  { name: "Paarl", province: "Western Cape", lat: -33.7341, lng: 18.9570 },
  { name: "Somerset West", province: "Western Cape", lat: -34.0781, lng: 18.8419 },
  { name: "Bellville", province: "Western Cape", lat: -33.8997, lng: 18.6297 },
  { name: "Durbanville", province: "Western Cape", lat: -33.8279, lng: 18.6505 },
  
  // KwaZulu-Natal - Durban area
  { name: "Durban Central", province: "KwaZulu-Natal", lat: -29.8587, lng: 31.0218 },
  { name: "Umhlanga", province: "KwaZulu-Natal", lat: -29.7277, lng: 31.0822 },
  { name: "Westville", province: "KwaZulu-Natal", lat: -29.8289, lng: 30.9289 },
  { name: "Pinetown", province: "KwaZulu-Natal", lat: -29.7888, lng: 30.8719 },
  { name: "Pietermaritzburg", province: "KwaZulu-Natal", lat: -29.6097, lng: 30.3794 },
  { name: "Ballito", province: "KwaZulu-Natal", lat: -29.5391, lng: 31.2136 },
  { name: "Amanzimtoti", province: "KwaZulu-Natal", lat: -30.0540, lng: 30.8822 },
  { name: "Phoenix", province: "KwaZulu-Natal", lat: -29.6976, lng: 31.0176 },
  
  // Eastern Cape
  { name: "Port Elizabeth", province: "Eastern Cape", lat: -33.9608, lng: 25.6022 },
  { name: "East London", province: "Eastern Cape", lat: -33.0153, lng: 27.9116 },
  { name: "Uitenhage", province: "Eastern Cape", lat: -33.7578, lng: 25.3971 },
  { name: "Despatch", province: "Eastern Cape", lat: -33.7694, lng: 25.4367 },
  { name: "Grahamstown", province: "Eastern Cape", lat: -33.3047, lng: 26.5328 },
  
  // Free State
  { name: "Bloemfontein", province: "Free State", lat: -29.0852, lng: 26.1596 },
  { name: "Welkom", province: "Free State", lat: -27.9770, lng: 26.7322 },
  { name: "Kroonstad", province: "Free State", lat: -27.6506, lng: 27.2340 },
  { name: "Bethlehem", province: "Free State", lat: -28.2307, lng: 28.3041 },
  
  // North West
  { name: "Rustenburg", province: "North West", lat: -25.6672, lng: 27.2424 },
  { name: "Potchefstroom", province: "North West", lat: -26.7136, lng: 27.0961 },
  { name: "Klerksdorp", province: "North West", lat: -26.8515, lng: 26.6596 },
  { name: "Mahikeng", province: "North West", lat: -25.8607, lng: 25.6409 },
  
  // Mpumalanga
  { name: "Nelspruit", province: "Mpumalanga", lat: -25.4753, lng: 30.9698 },
  { name: "Witbank", province: "Mpumalanga", lat: -25.8739, lng: 29.2321 },
  { name: "Secunda", province: "Mpumalanga", lat: -26.5505, lng: 29.1707 },
  { name: "Standerton", province: "Mpumalanga", lat: -26.9333, lng: 29.2439 },
  
  // Limpopo
  { name: "Polokwane", province: "Limpopo", lat: -23.9045, lng: 29.4689 },
  { name: "Tzaneen", province: "Limpopo", lat: -23.8328, lng: 30.1633 },
  { name: "Lephalale", province: "Limpopo", lat: -23.6784, lng: 27.7460 },
  
  // Northern Cape
  { name: "Kimberley", province: "Northern Cape", lat: -28.7282, lng: 24.7499 },
  { name: "Upington", province: "Northern Cape", lat: -28.4478, lng: 21.2561 },
  { name: "Springbok", province: "Northern Cape", lat: -29.6647, lng: 17.8886 }
];

// Calculate distance between two coordinates using Haversine formula
export function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // Distance in kilometers
}

// Get the 12 nearest locations to a given coordinate
export function getNearestLocations(userLat: number, userLng: number, limit: number = 12): Location[] {
  return southAfricanLocations
    .map(location => ({
      ...location,
      distance: calculateDistance(userLat, userLng, location.lat, location.lng)
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit)
    .map(({ distance, ...location }) => location);
}