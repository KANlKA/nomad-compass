import { format, formatDistance as formatDistanceDate, formatRelative as formatRelativeDate, differenceInDays } from 'date-fns';

export class Formatters {
  // Date formatting
  static formatDate(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return format(d, 'MMM d, yyyy');
  }

  static formatDateTime(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return format(d, 'MMM d, yyyy h:mm a');
  }

  static formatTime(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return format(d, 'h:mm a');
  }

  static formatRelativeTime(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return formatDistanceDate(d, new Date(), { addSuffix: true });
  }

  static formatRelative(date: Date | string, baseDate: Date = new Date()): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return formatRelativeDate(d, baseDate);
  }

  static formatTimeRemaining(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    
    if (d < now) {
      return 'Past';
    }

    const days = differenceInDays(d, now);
    
    if (days === 0) {
      return 'Today';
    } else if (days === 1) {
      return 'Tomorrow';
    } else if (days < 7) {
      return `${days} days`;
    } else if (days < 30) {
      const weeks = Math.floor(days / 7);
      return `${weeks} ${weeks === 1 ? 'week' : 'weeks'}`;
    } else {
      const months = Math.floor(days / 30);
      return `${months} ${months === 1 ? 'month' : 'months'}`;
    }
  }

  static formatShortDate(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return format(d, 'MM/dd/yyyy');
  }

  // Currency formatting
  static formatCurrency(amount: number, currency: string = 'USD'): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  static formatHourlyRate(rate: number): string {
    return `${this.formatCurrency(rate)}/hr`;
  }

  static formatBudgetRange(min?: number, max?: number): string {
    if (min && max) {
      return `${this.formatCurrency(min)} - ${this.formatCurrency(max)}`;
    } else if (min) {
      return `${this.formatCurrency(min)}+`;
    } else if (max) {
      return `Up to ${this.formatCurrency(max)}`;
    } else {
      return 'Flexible';
    }
  }

  // Distance formatting
  static formatDistance(miles: number): string {
    if (miles < 0.1) {
      return 'Nearby';
    } else if (miles < 1) {
      return `${Math.round(miles * 10) / 10} mi`;
    } else {
      return `${Math.round(miles)} mi`;
    }
  }

  static formatKilometers(miles: number): string {
    const km = miles * 1.60934;
    if (km < 0.1) {
      return 'Nearby';
    } else if (km < 1) {
      return `${Math.round(km * 10) / 10} km`;
    } else {
      return `${Math.round(km)} km`;
    }
  }

  // Number formatting
  static formatNumber(num: number): string {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  }

  static formatPercentage(value: number): string {
    return `${Math.round(value)}%`;
  }

  // Duration formatting
  static formatDuration(minutes: number): string {
    if (minutes < 60) {
      return `${minutes} min`;
    }
    
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    
    if (remainingMinutes === 0) {
      return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
    }
    
    return `${hours}h ${remainingMinutes}m`;
  }

  static formatDurationHours(hours: number): string {
    if (hours < 1) {
      const minutes = Math.round(hours * 60);
      return `${minutes} min`;
    }
    
    if (hours % 1 === 0) {
      return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
    }
    
    return `${hours.toFixed(1)} hours`;
  }

  // Name formatting
  static formatDisplayName(name: string, maxLength: number = 20): string {
    if (name.length <= maxLength) {
      return name;
    }
    return `${name.substring(0, maxLength)}...`;
  }

  static formatInitials(name: string): string {
    const parts = name.split(' ');
    if (parts.length === 1) {
      return parts[0].charAt(0).toUpperCase();
    }
    return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
  }

  // Location formatting
  static formatLocation(city?: string, state?: string): string {
    if (city && state) {
      return `${city}, ${state}`;
    } else if (city) {
      return city;
    } else if (state) {
      return state;
    }
    return 'Location not set';
  }

  // Phone formatting
  static formatPhoneNumber(phone: string): string {
    const cleaned = phone.replace(/\D/g, '');
    
    if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    } else if (cleaned.length === 11) {
      return `+${cleaned.slice(0, 1)} (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
    }
    
    return phone;
  }

  // File size formatting
  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  }

  // Van type formatting
  static formatVanType(type: string): string {
    const types: Record<string, string> = {
      sprinter: 'Sprinter',
      transit: 'Ford Transit',
      promaster: 'Ram ProMaster',
      class_b_rv: 'Class B RV',
      school_bus: 'School Bus',
      cargo_van: 'Cargo Van',
      mini_van: 'Mini Van',
      truck_camper: 'Truck Camper',
      other: 'Other',
    };
    
    return types[type] || type;
  }

  // Activity type formatting
  static formatActivityType(type: string): string {
    const types: Record<string, string> = {
      hiking: 'Hiking',
      surfing: 'Surfing',
      campfire: 'Campfire',
      meal: 'Meal',
      skill_share: 'Skill Share',
      climbing: 'Climbing',
      kayaking: 'Kayaking',
      photography: 'Photography',
      yoga: 'Yoga',
      other: 'Other',
    };
    
    return types[type] || type;
  }

  // Urgency formatting
  static formatUrgency(urgency: string): string {
    const urgencies: Record<string, string> = {
      low: 'Low',
      normal: 'Normal',
      high: 'High',
      emergency: 'Emergency',
    };
    
    return urgencies[urgency] || urgency;
  }

  // Status formatting
  static formatStatus(status: string): string {
    const statuses: Record<string, string> = {
      open: 'Open',
      in_progress: 'In Progress',
      completed: 'Completed',
      cancelled: 'Cancelled',
      pending: 'Pending',
      accepted: 'Accepted',
      declined: 'Declined',
      withdrawn: 'Withdrawn',
      confirmed: 'Confirmed',
      disputed: 'Disputed',
    };
    
    return statuses[status] || status;
  }

  // List formatting
  static formatList(items: string[], maxItems: number = 3): string {
    if (items.length === 0) return '';
    if (items.length === 1) return items[0];
    if (items.length <= maxItems) {
      return items.slice(0, -1).join(', ') + ' and ' + items[items.length - 1];
    }
    return `${items.slice(0, maxItems).join(', ')} and ${items.length - maxItems} more`;
  }

  // Count formatting
  static formatCount(count: number, singular: string, plural: string): string {
    return `${count} ${count === 1 ? singular : plural}`;
  }

  // Rating formatting
  static formatRating(rating: number): string {
    return rating.toFixed(1);
  }

  // Search query formatting
  static formatSearchQuery(query: string): string {
    return query.trim().replace(/\s+/g, ' ');
  }

  // Slug formatting
  static formatSlug(text: string): string {
    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}