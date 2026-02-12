export class GeoUtils {
  // Earth's radius in miles (3958.8) and kilometers (6371)
  private static readonly EARTH_RADIUS_MILES = 3958.8;
  private static readonly EARTH_RADIUS_KM = 6371;

  // Convert degrees to radians
  static toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  // Convert radians to degrees
  static toDegrees(radians: number): number {
    return radians * (180 / Math.PI);
  }

  // Calculate distance between two points using Haversine formula
  static calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
    unit: 'miles' | 'km' = 'miles'
  ): number {
    const R = unit === 'miles' 
      ? this.EARTH_RADIUS_MILES 
      : this.EARTH_RADIUS_KM;

    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) *
      Math.cos(this.toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    return Math.round(distance * 10) / 10; // Round to 1 decimal
  }

  // Calculate distance between two points using PostGIS style point strings
  static calculateDistanceFromPoints(
    point1: string,
    point2: string,
    unit: 'miles' | 'km' = 'miles'
  ): number {
    const [lon1, lat1] = point1.replace('POINT(', '').replace(')', '').split(' ').map(Number);
    const [lon2, lat2] = point2.replace('POINT(', '').replace(')', '').split(' ').map(Number);
    
    return this.calculateDistance(lat1, lon1, lat2, lon2, unit);
  }

  // Calculate bounding box for a given radius
  static getBoundingBox(
    latitude: number,
    longitude: number,
    radiusMiles: number
  ): {
    minLat: number;
    maxLat: number;
    minLng: number;
    maxLng: number;
  } {
    const latRadians = this.toRadians(latitude);
    const degPerMileLat = 1 / 69.0;
    const degPerMileLng = 1 / (69.0 * Math.cos(latRadians));

    return {
      minLat: latitude - radiusMiles * degPerMileLat,
      maxLat: latitude + radiusMiles * degPerMileLat,
      minLng: longitude - radiusMiles * degPerMileLng,
      maxLng: longitude + radiusMiles * degPerMileLng,
    };
  }

  // Check if a point is within a radius of another point
  static isWithinRadius(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
    radiusMiles: number
  ): boolean {
    const distance = this.calculateDistance(lat1, lon1, lat2, lon2);
    return distance <= radiusMiles;
  }

  // Calculate the center point of multiple coordinates
  static calculateCenter(coordinates: Array<{ latitude: number; longitude: number }>): {
    latitude: number;
    longitude: number;
  } {
    if (coordinates.length === 0) {
      return { latitude: 0, longitude: 0 };
    }

    const sum = coordinates.reduce(
      (acc, coord) => ({
        latitude: acc.latitude + coord.latitude,
        longitude: acc.longitude + coord.longitude,
      }),
      { latitude: 0, longitude: 0 }
    );

    return {
      latitude: sum.latitude / coordinates.length,
      longitude: sum.longitude / coordinates.length,
    };
  }

  // Calculate the bounding box that contains all points
  static getBounds(coordinates: Array<{ latitude: number; longitude: number }>): {
    minLat: number;
    maxLat: number;
    minLng: number;
    maxLng: number;
  } {
    if (coordinates.length === 0) {
      return { minLat: 0, maxLat: 0, minLng: 0, maxLng: 0 };
    }

    return coordinates.reduce(
      (bounds, coord) => ({
        minLat: Math.min(bounds.minLat, coord.latitude),
        maxLat: Math.max(bounds.maxLat, coord.latitude),
        minLng: Math.min(bounds.minLng, coord.longitude),
        maxLng: Math.max(bounds.maxLng, coord.longitude),
      }),
      {
        minLat: coordinates[0].latitude,
        maxLat: coordinates[0].latitude,
        minLng: coordinates[0].longitude,
        maxLng: coordinates[0].longitude,
      }
    );
  }

  // Generate a random point within a radius
  static getRandomPoint(
    latitude: number,
    longitude: number,
    radiusMiles: number
  ): { latitude: number; longitude: number } {
    const radiusInDegreesLat = radiusMiles / 69.0;
    const radiusInDegreesLng = radiusMiles / (69.0 * Math.cos(this.toRadians(latitude)));

    const randomLat = latitude + (Math.random() * 2 - 1) * radiusInDegreesLat;
    const randomLng = longitude + (Math.random() * 2 - 1) * radiusInDegreesLng;

    return { latitude: randomLat, longitude: randomLng };
  }

  // Calculate the midpoint between two points
  static getMidpoint(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): { latitude: number; longitude: number } {
    const dLon = this.toRadians(lon2 - lon1);

    const lat1Rad = this.toRadians(lat1);
    const lat2Rad = this.toRadians(lat2);
    const lon1Rad = this.toRadians(lon1);

    const bx = Math.cos(lat2Rad) * Math.cos(dLon);
    const by = Math.cos(lat2Rad) * Math.sin(dLon);

    const lat3 = Math.atan2(
      Math.sin(lat1Rad) + Math.sin(lat2Rad),
      Math.sqrt((Math.cos(lat1Rad) + bx) * (Math.cos(lat1Rad) + bx) + by * by)
    );
    const lon3 = lon1Rad + Math.atan2(by, Math.cos(lat1Rad) + bx);

    return {
      latitude: this.toDegrees(lat3),
      longitude: this.toDegrees(lon3),
    };
  }

  // Convert miles to kilometers
  static milesToKilometers(miles: number): number {
    return miles * 1.60934;
  }

  // Convert kilometers to miles
  static kilometersToMiles(km: number): number {
    return km * 0.621371;
  }

  // Calculate travel time based on distance and average speed
  static estimateTravelTime(distanceMiles: number, speedMph: number = 60): number {
    return distanceMiles / speedMph; // Hours
  }

  // Format travel time
  static formatTravelTime(hours: number): string {
    if (hours < 1) {
      const minutes = Math.round(hours * 60);
      return `${minutes} min`;
    }
    
    if (hours % 1 === 0) {
      return `${hours} hr${hours === 1 ? '' : 's'}`;
    }
    
    const wholeHours = Math.floor(hours);
    const minutes = Math.round((hours - wholeHours) * 60);
    return `${wholeHours} hr ${minutes} min`;
  }

  // Parse location string from PostGIS point
  static parsePoint(point: string): { latitude: number; longitude: number } | null {
    try {
      const matches = point.match(/POINT\(([-\d.]+) ([-\d.]+)\)/);
      if (matches && matches.length === 3) {
        return {
          longitude: parseFloat(matches[1]),
          latitude: parseFloat(matches[2]),
        };
      }
    } catch (error) {
      console.error('Error parsing point:', error);
    }
    return null;
  }

  // Format coordinates as PostGIS point
  static formatPoint(latitude: number, longitude: number): string {
    return `POINT(${longitude} ${latitude})`;
  }

  // Check if a location is in the US (simple check)
  static isInUS(latitude: number, longitude: number): boolean {
    return (
      latitude >= 24.396308 &&
      latitude <= 49.384358 &&
      longitude >= -124.848974 &&
      longitude <= -66.885444
    );
  }

  // Get approximate US state from coordinates
  static getUSState(latitude: number, longitude: number): string | null {
    // Simplified state boundaries - for production use a proper geocoding service
    const states: Array<{ name: string; bounds: { minLat: number; maxLat: number; minLng: number; maxLng: number } }> = [
      { name: 'California', bounds: { minLat: 32.5, maxLat: 42, minLng: -124.5, maxLng: -114.1 } },
      { name: 'Texas', bounds: { minLat: 25.8, maxLat: 36.5, minLng: -106.6, maxLng: -93.5 } },
      { name: 'Florida', bounds: { minLat: 24.5, maxLat: 31, minLng: -87.6, maxLng: -80 } },
      { name: 'New York', bounds: { minLat: 40.5, maxLat: 45, minLng: -79.8, maxLng: -71.8 } },
      { name: 'Colorado', bounds: { minLat: 37, maxLat: 41, minLng: -109, maxLng: -102 } },
      { name: 'Arizona', bounds: { minLat: 31.3, maxLat: 37, minLng: -114.8, maxLng: -109 } },
      { name: 'Utah', bounds: { minLat: 37, maxLat: 42, minLng: -114, maxLng: -109 } },
      { name: 'Oregon', bounds: { minLat: 42, maxLat: 46.3, minLng: -124.6, maxLng: -116.5 } },
      { name: 'Washington', bounds: { minLat: 45.5, maxLat: 49, minLng: -124.8, maxLng: -117 } },
      { name: 'Nevada', bounds: { minLat: 35, maxLat: 42, minLng: -120, maxLng: -114 } },
    ];

    for (const state of states) {
      if (
        latitude >= state.bounds.minLat &&
        latitude <= state.bounds.maxLat &&
        longitude >= state.bounds.minLng &&
        longitude <= state.bounds.maxLng
      ) {
        return state.name;
      }
    }

    return null;
  }

  // Calculate bearing between two points
  static calculateBearing(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const lat1Rad = this.toRadians(lat1);
    const lat2Rad = this.toRadians(lat2);
    const dLon = this.toRadians(lon2 - lon1);

    const y = Math.sin(dLon) * Math.cos(lat2Rad);
    const x =
      Math.cos(lat1Rad) * Math.sin(lat2Rad) -
      Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLon);

    let bearing = this.toDegrees(Math.atan2(y, x));
    bearing = (bearing + 360) % 360;

    return bearing;
  }

  // Format bearing as cardinal direction
  static formatBearing(bearing: number): string {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(bearing / 45) % 8;
    return directions[index];
  }
}