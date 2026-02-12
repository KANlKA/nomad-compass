export class Validators {
  // Email validation
  static isEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Password validation (min 8 chars, at least 1 number, 1 uppercase, 1 lowercase)
  static isStrongPassword(password: string): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (password.length < 8) {
      errors.push('Password must be at least 8 characters');
    }
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    if (!/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  // Phone number validation (US format)
  static isPhoneNumber(phone: string): boolean {
    const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
    return phoneRegex.test(phone);
  }

  // URL validation
  static isUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  // Van year validation
  static isValidVanYear(year: number): boolean {
    const currentYear = new Date().getFullYear();
    return year >= 1950 && year <= currentYear + 1;
  }

  // Age validation (18-100)
  static isValidAge(age: number): boolean {
    return age >= 18 && age <= 100;
  }

  // Date of birth validation (must be at least 18)
  static isValidDateOfBirth(date: Date): boolean {
    const today = new Date();
    const eighteenYearsAgo = new Date(
      today.getFullYear() - 18,
      today.getMonth(),
      today.getDate()
    );
    return date <= eighteenYearsAgo;
  }

  // Budget range validation
  static isValidBudgetRange(min?: number, max?: number): boolean {
    if (min && max && min > max) {
      return false;
    }
    if (min && min < 0) {
      return false;
    }
    if (max && max < 0) {
      return false;
    }
    return true;
  }

  // Coordinates validation
  static isValidLatitude(lat: number): boolean {
    return lat >= -90 && lat <= 90;
  }

  static isValidLongitude(lng: number): boolean {
    return lng >= -180 && lng <= 180;
  }

  // Activity duration validation
  static isValidDuration(minutes: number): boolean {
    return minutes > 0 && minutes <= 1440; // Max 24 hours
  }

  // Attendee count validation
  static isValidAttendeeCount(count: number): boolean {
    return count >= 1 && count <= 100;
  }

  // Price validation
  static isValidPrice(price: number): boolean {
    return price >= 0 && price <= 10000;
  }

  // Rating validation (1-5)
  static isValidRating(rating: number): boolean {
    return rating >= 1 && rating <= 5;
  }

  // Interest/tag validation
  static isValidTag(tag: string): boolean {
    return tag.length >= 2 && tag.length <= 50 && /^[a-zA-Z0-9\s-]+$/.test(tag);
  }

  // Bio validation
  static isValidBio(bio: string): boolean {
    return bio.length <= 500;
  }

  // Display name validation
  static isValidDisplayName(name: string): boolean {
    return name.length >= 2 && name.length <= 50 && /^[a-zA-Z0-9\s-]+$/.test(name);
  }

  // Location name validation
  static isValidLocationName(name: string): boolean {
    return name.length >= 2 && name.length <= 100;
  }

  // Postal code validation
  static isValidPostalCode(code: string): boolean {
    const usRegex = /^\d{5}(-\d{4})?$/;
    const caRegex = /^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/;
    return usRegex.test(code) || caRegex.test(code);
  }

  // License plate validation (basic)
  static isValidLicensePlate(plate: string): boolean {
    return plate.length >= 2 && plate.length <= 10 && /^[A-Z0-9-]+$/.test(plate);
  }

  // VIN validation (basic)
  static isValidVIN(vin: string): boolean {
    return vin.length === 17 && /^[A-HJ-NPR-Z0-9]+$/.test(vin);
  }

  // Form validation helpers
  static validateSignUpForm(data: {
    email: string;
    password: string;
    confirmPassword: string;
    displayName: string;
    phone?: string;
  }): { isValid: boolean; errors: Record<string, string> } {
    const errors: Record<string, string> = {};

    if (!this.isEmail(data.email)) {
      errors.email = 'Please enter a valid email address';
    }

    const passwordValidation = this.isStrongPassword(data.password);
    if (!passwordValidation.isValid) {
      errors.password = passwordValidation.errors.join('. ');
    }

    if (data.password !== data.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    if (!this.isValidDisplayName(data.displayName)) {
      errors.displayName = 'Display name must be 2-50 characters and contain only letters, numbers, spaces, and hyphens';
    }

    if (data.phone && !this.isPhoneNumber(data.phone)) {
      errors.phone = 'Please enter a valid phone number';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  static validateProfileForm(data: {
    displayName?: string;
    bio?: string;
    vanYear?: number;
  }): { isValid: boolean; errors: Record<string, string> } {
    const errors: Record<string, string> = {};

    if (data.displayName && !this.isValidDisplayName(data.displayName)) {
      errors.displayName = 'Display name must be 2-50 characters and contain only letters, numbers, spaces, and hyphens';
    }

    if (data.bio && !this.isValidBio(data.bio)) {
      errors.bio = 'Bio must be less than 500 characters';
    }

    if (data.vanYear && !this.isValidVanYear(data.vanYear)) {
      errors.vanYear = `Van year must be between 1950 and ${new Date().getFullYear() + 1}`;
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  static validateActivityForm(data: {
    title: string;
    description?: string;
    startTime: Date;
    endTime?: Date;
    maxAttendees?: number;
    costPerPerson?: number;
  }): { isValid: boolean; errors: Record<string, string> } {
    const errors: Record<string, string> = {};

    if (!data.title || data.title.length < 3) {
      errors.title = 'Title must be at least 3 characters';
    }

    if (data.title && data.title.length > 100) {
      errors.title = 'Title must be less than 100 characters';
    }

    if (data.startTime < new Date()) {
      errors.startTime = 'Start time must be in the future';
    }

    if (data.endTime && data.endTime <= data.startTime) {
      errors.endTime = 'End time must be after start time';
    }

    if (data.maxAttendees && !this.isValidAttendeeCount(data.maxAttendees)) {
      errors.maxAttendees = 'Attendee count must be between 1 and 100';
    }

    if (data.costPerPerson && !this.isValidPrice(data.costPerPerson)) {
      errors.costPerPerson = 'Price must be between 0 and $10,000';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  static validateServiceRequestForm(data: {
    title: string;
    description: string;
    budgetMin?: number;
    budgetMax?: number;
  }): { isValid: boolean; errors: Record<string, string> } {
    const errors: Record<string, string> = {};

    if (!data.title || data.title.length < 3) {
      errors.title = 'Title must be at least 3 characters';
    }

    if (!data.description || data.description.length < 20) {
      errors.description = 'Description must be at least 20 characters';
    }

    if (data.budgetMin && data.budgetMax && data.budgetMin > data.budgetMax) {
      errors.budget = 'Minimum budget cannot exceed maximum budget';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }
}