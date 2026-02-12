import { GeoUtils } from './geo';

export class MatchingUtils {
  // Calculate compatibility score between two users
  static calculateCompatibilityScore(
    user1: {
      interests?: string[];
      skills?: string[];
      travelStyle?: string[];
      vanType?: string;
      age?: number;
      pets?: string[];
    },
    user2: {
      interests?: string[];
      skills?: string[];
      travelStyle?: string[];
      vanType?: string;
      age?: number;
      pets?: string[];
    }
  ): {
    score: number;
    breakdown: {
      interests: number;
      skills: number;
      travelStyle: number;
      vanCompatibility: number;
      ageCompatibility: number;
      petsCompatibility: number;
    };
    matches: {
      interests: string[];
      skills: string[];
      travelStyle: string[];
    };
  } {
    const weights = {
      interests: 0.35,
      skills: 0.15,
      travelStyle: 0.25,
      vanCompatibility: 0.1,
      ageCompatibility: 0.1,
      petsCompatibility: 0.05,
    };

    // Calculate interest overlap
    const interestsOverlap = this.calculateOverlap(user1.interests || [], user2.interests || []);
    const interestsScore = interestsOverlap.percentage * 100;

    // Calculate skills overlap
    const skillsOverlap = this.calculateOverlap(user1.skills || [], user2.skills || []);
    const skillsScore = skillsOverlap.percentage * 100;

    // Calculate travel style overlap
    const travelStyleOverlap = this.calculateOverlap(user1.travelStyle || [], user2.travelStyle || []);
    const travelStyleScore = travelStyleOverlap.percentage * 100;

    // Calculate van compatibility
    const vanCompatibilityScore = this.calculateVanCompatibility(user1.vanType, user2.vanType);

    // Calculate age compatibility
    const ageCompatibilityScore = this.calculateAgeCompatibility(user1.age, user2.age);

    // Calculate pets compatibility
    const petsCompatibilityScore = this.calculatePetsCompatibility(user1.pets, user2.pets);

    // Calculate weighted score
    const totalScore = 
      (interestsScore * weights.interests) +
      (skillsScore * weights.skills) +
      (travelStyleScore * weights.travelStyle) +
      (vanCompatibilityScore * weights.vanCompatibility) +
      (ageCompatibilityScore * weights.ageCompatibility) +
      (petsCompatibilityScore * weights.petsCompatibility);

    return {
      score: Math.round(totalScore),
      breakdown: {
        interests: Math.round(interestsScore),
        skills: Math.round(skillsScore),
        travelStyle: Math.round(travelStyleScore),
        vanCompatibility: Math.round(vanCompatibilityScore),
        ageCompatibility: Math.round(ageCompatibilityScore),
        petsCompatibility: Math.round(petsCompatibilityScore),
      },
      matches: {
        interests: interestsOverlap.common,
        skills: skillsOverlap.common,
        travelStyle: travelStyleOverlap.common,
      },
    };
  }

  // Calculate overlap between two arrays
  static calculateOverlap(arr1: string[], arr2: string[]): {
    common: string[];
    percentage: number;
  } {
    if (arr1.length === 0 || arr2.length === 0) {
      return { common: [], percentage: 0 };
    }

    const common = arr1.filter(item => arr2.includes(item));
    const maxLength = Math.max(arr1.length, arr2.length);
    const percentage = common.length / maxLength;

    return { common, percentage };
  }

  // Calculate van compatibility score
  static calculateVanCompatibility(vanType1?: string, vanType2?: string): number {
    if (!vanType1 || !vanType2) {
      return 50; // Neutral if no van type specified
    }

    // Same van type
    if (vanType1 === vanType2) {
      return 100;
    }

    // Similar van categories
    const categories: Record<string, string[]> = {
      'sprinter': ['transit', 'promaster'],
      'transit': ['sprinter', 'promaster'],
      'promaster': ['sprinter', 'transit'],
      'class_b_rv': ['cargo_van'],
      'cargo_van': ['class_b_rv', 'sprinter'],
      'school_bus': ['truck_camper'],
      'truck_camper': ['school_bus'],
    };

    if (categories[vanType1]?.includes(vanType2) || categories[vanType2]?.includes(vanType1)) {
      return 75;
    }

    return 25;
  }

  // Calculate age compatibility score
  static calculateAgeCompatibility(age1?: number, age2?: number): number {
    if (!age1 || !age2) {
      return 50; // Neutral if no age specified
    }

    const ageDifference = Math.abs(age1 - age2);
    
    if (ageDifference <= 3) {
      return 100;
    } else if (ageDifference <= 6) {
      return 75;
    } else if (ageDifference <= 10) {
      return 50;
    } else if (ageDifference <= 15) {
      return 25;
    } else {
      return 0;
    }
  }

  // Calculate pets compatibility score
  static calculatePetsCompatibility(pets1?: string[], pets2?: string[]): number {
    if (!pets1?.length || !pets2?.length) {
      return 50; // Neutral if no pets specified
    }

    const commonPets = pets1.filter(pet => pets2.includes(pet));
    
    if (commonPets.length > 0) {
      return 100;
    }

    // Check for potential conflicts
    const hasDog = pets1.includes('dog') || pets2.includes('dog');
    const hasCat = pets1.includes('cat') || pets2.includes('cat');
    
    if (hasDog && hasCat) {
      return 25; // Possible conflict
    }

    return 0;
  }

  // Filter users by preferences
  static filterByPreferences(
    users: any[],
    preferences: {
      maxDistance?: number;
      ageRange?: { min: number; max: number };
      vanTypes?: string[];
      travelStyles?: string[];
      interests?: string[];
    }
  ): any[] {
    return users.filter(user => {
      // Filter by distance
      if (preferences.maxDistance && user.distance_miles > preferences.maxDistance) {
        return false;
      }

      // Filter by age
      if (preferences.ageRange && user.age) {
        if (user.age < preferences.ageRange.min || user.age > preferences.ageRange.max) {
          return false;
        }
      }

      // Filter by van type
      if (preferences.vanTypes?.length && user.vanType) {
        if (!preferences.vanTypes.includes(user.vanType)) {
          return false;
        }
      }

      // Filter by travel style
      if (preferences.travelStyles?.length && user.travelStyle) {
        if (!user.travelStyle.some((style: string) => 
          preferences.travelStyles!.includes(style)
        )) {
          return false;
        }
      }

      // Filter by interests
      if (preferences.interests?.length && user.interests) {
        if (!user.interests.some((interest: string) => 
          preferences.interests!.includes(interest)
        )) {
          return false;
        }
      }

      return true;
    });
  }

  // Calculate daily likes remaining
  static calculateDailyLikesRemaining(
    likesUsed: number,
    subscriptionTier: string = 'free'
  ): number {
    if (subscriptionTier !== 'free') {
      return Infinity;
    }

    const DAILY_LIMIT = 10;
    return Math.max(0, DAILY_LIMIT - likesUsed);
  }

  // Determine if user is online
  static isUserOnline(lastActiveAt: string, thresholdMinutes: number = 30): boolean {
    const lastActive = new Date(lastActiveAt).getTime();
    const now = new Date().getTime();
    const minutesAgo = (now - lastActive) / (1000 * 60);
    
    return minutesAgo <= thresholdMinutes;
  }

  // Calculate route convergence
  static calculateRouteConvergence(
    route1: Array<{ location: string; lat: number; lng: number; arrivalDate: string }>,
    route2: Array<{ location: string; lat: number; lng: number; arrivalDate: string }>,
    maxDistanceMiles: number = 50,
    maxDaysApart: number = 7
  ): Array<{
    location: string;
    distanceMiles: number;
    daysApart: number;
    user1Date: string;
    user2Date: string;
  }> {
    const convergences: Array<{
      location: string;
      distanceMiles: number;
      daysApart: number;
      user1Date: string;
      user2Date: string;
    }> = [];

    for (const stop1 of route1) {
      for (const stop2 of route2) {
        // Calculate distance
        const distance = GeoUtils.calculateDistance(
          stop1.lat,
          stop1.lng,
          stop2.lat,
          stop2.lng
        );

        if (distance <= maxDistanceMiles) {
          // Calculate days between arrival dates
          const date1 = new Date(stop1.arrivalDate);
          const date2 = new Date(stop2.arrivalDate);
          const daysApart = Math.abs(date1.getTime() - date2.getTime()) / (1000 * 60 * 60 * 24);

          if (daysApart <= maxDaysApart) {
            convergences.push({
              location: stop2.location,
              distanceMiles: Math.round(distance * 10) / 10,
              daysApart: Math.round(daysApart * 10) / 10,
              user1Date: stop1.arrivalDate,
              user2Date: stop2.arrivalDate,
            });
          }
        }
      }
    }

    return convergences;
  }

  // Sort potential matches by compatibility and distance
  static sortPotentialMatches(matches: any[]): any[] {
    return matches.sort((a, b) => {
      // First by compatibility score
      if (a.compatibility_score !== b.compatibility_score) {
        return b.compatibility_score - a.compatibility_score;
      }
      
      // Then by distance
      if (a.distance_miles && b.distance_miles) {
        return a.distance_miles - b.distance_miles;
      }
      
      // Then by verification status
      const aVerified = a.vanVerified ?? a.van_verified ?? false;
      const bVerified = b.vanVerified ?? b.van_verified ?? false;
      if (aVerified !== bVerified) {
        return aVerified ? -1 : 1;
      }
      
      // Finally by trust score
      return (b.trustScore || b.trust_score || 0) - (a.trustScore || a.trust_score || 0);
    });
  }
}