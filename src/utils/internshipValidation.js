import { OTHER_COLLEGE_OPTION } from '../data/colleges';
import { INTERNSHIP_DOMAINS } from '../data/internships';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_MOBILE_DIGITS_REGEX = /^[6-9]\d{9}$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const VALID_DOMAIN_TITLES = new Set(INTERNSHIP_DOMAINS.map((item) => item.title));

/**
 * Collapse consecutive internal spaces and trim surrounding whitespace.
 */
export const normalizeWhitespace = (value = '') => String(value).replace(/\s+/g, ' ').trim();

/**
 * Format a Date object into local YYYY-MM-DD without UTC timezone drift.
 */
export const toLocalIsoDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Return today's date and +12 months bound in YYYY-MM-DD.
 */
export const getStartingDateBounds = () => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const maxDate = new Date(today.getFullYear() + 1, today.getMonth(), today.getDate());
  return {
    minDate: toLocalIsoDate(today),
    maxDate: toLocalIsoDate(maxDate)
  };
};

/**
 * Format an ISO YYYY-MM-DD date string into a readable format (e.g. "15 January 2027").
 */
export const formatReadableDate = (isoDate) => {
  if (!ISO_DATE_REGEX.test(String(isoDate || ''))) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return '';
  }
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(parsed);
};

/**
 * Extract and validate a 10-digit Indian mobile number.
 * Accepts formats like: 9876543210, 09876543210, 919876543210, +91 98765 43210, +91-9876543210.
 * Rejects numbers with invalid characters, wrong length, or invalid leading digit (< 6).
 */
export const parseIndianMobileNumber = (rawValue = '') => {
  const trimmed = String(rawValue).trim();
  if (!trimmed) return { isValid: false, normalized: '' };

  if (!/^[+\d\s-]+$/.test(trimmed)) {
    return { isValid: false, normalized: '' };
  }

  // '+' may only appear as the very first character
  if (trimmed.indexOf('+', 1) !== -1) {
    return { isValid: false, normalized: '' };
  }

  let digits = trimmed.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }

  if (!INDIAN_MOBILE_DIGITS_REGEX.test(digits)) {
    return { isValid: false, normalized: '' };
  }

  return { isValid: true, normalized: digits };
};

/**
 * Sanitize telephone input as the user types to block letters and invalid symbols.
 */
export const sanitizePhoneInput = (rawValue = '') => {
  let cleaned = String(rawValue).replace(/[^\d+\s-]/g, '');
  if (cleaned.includes('+')) {
    const startsWithPlus = cleaned.startsWith('+');
    cleaned = cleaned.replace(/\+/g, '');
    if (startsWithPlus) cleaned = `+${cleaned}`;
  }
  return cleaned;
};

/**
 * Sanitize custom duration numeric input (digits only, preventing '-', '+', 'e', '.', etc.).
 */
export const sanitizePositiveIntegerInput = (rawValue = '') => {
  return String(rawValue).replace(/\D/g, '');
};

/**
 * Validate a single internship application field.
 */
export const validateInternshipField = (fieldName, formData) => {
  switch (fieldName) {
    case 'fullName': {
      const value = normalizeWhitespace(formData.fullName);
      if (!value) return 'Please enter your full name.';
      if (value.length < 2) return 'Full name must be at least 2 characters.';
      return '';
    }

    case 'phoneNumber': {
      const trimmed = String(formData.phoneNumber || '').trim();
      if (!trimmed) return 'Please enter your mobile number.';
      const parsed = parseIndianMobileNumber(trimmed);
      if (!parsed.isValid) {
        return 'Please enter a valid 10-digit Indian mobile number (starting with 6, 7, 8, or 9).';
      }
      return '';
    }

    case 'email': {
      const trimmed = String(formData.email || '').trim();
      if (!trimmed) return 'Please enter your email address.';
      if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address.';
      return '';
    }

    case 'collegeName': {
      const selected = normalizeWhitespace(formData.collegeName);
      if (!selected) return 'Please search and select your college name.';
      return '';
    }

    case 'customCollegeName': {
      if (formData.collegeName !== OTHER_COLLEGE_OPTION) return '';
      const manualCollege = normalizeWhitespace(formData.customCollegeName);
      if (!manualCollege) return 'Please enter your college name.';
      if (manualCollege.length < 3) return 'Please enter a valid college name.';
      return '';
    }

    case 'degree': {
      const selected = normalizeWhitespace(formData.degree);
      if (!selected) return 'Please select your degree.';
      return '';
    }

    case 'customDegree': {
      if (formData.degree !== 'Other') return '';
      const manualDegree = normalizeWhitespace(formData.customDegree);
      if (!manualDegree) return 'Please enter your degree.';
      return '';
    }

    case 'department': {
      const selected = normalizeWhitespace(formData.department);
      if (!selected) return 'Please select your department.';
      return '';
    }

    case 'customDepartment': {
      if (formData.department !== 'Other') return '';
      const manualDepartment = normalizeWhitespace(formData.customDepartment);
      if (!manualDepartment) return 'Please enter your department.';
      return '';
    }

    case 'internshipDomain': {
      const domain = normalizeWhitespace(formData.internshipDomain);
      if (!domain) return 'Please select an internship domain.';
      if (!VALID_DOMAIN_TITLES.has(domain)) {
        return 'Please select a valid internship domain from the list.';
      }
      return '';
    }

    case 'startingDate': {
      const dateStr = String(formData.startingDate || '').trim();
      if (!dateStr) return 'Please select your preferred starting date.';
      if (!ISO_DATE_REGEX.test(dateStr)) return 'Please choose a valid starting date.';
      const readable = formatReadableDate(dateStr);
      if (!readable) return 'Please choose a valid calendar date.';

      const { minDate } = getStartingDateBounds();
      if (dateStr < minDate) {
        return 'Starting date cannot be in the past. Please choose an upcoming available date.';
      }
      return '';
    }

    case 'duration': {
      const duration = normalizeWhitespace(formData.duration);
      if (!duration) return 'Please select an internship duration.';
      return '';
    }

    case 'customDurationValue': {
      if (formData.duration !== 'Custom') return '';
      const rawVal = String(formData.customDurationValue || '').trim();
      if (!rawVal) return 'Please enter your custom internship duration.';
      if (!/^\d+$/.test(rawVal)) {
        return 'Duration must be a positive whole number.';
      }
      const num = Number(rawVal);
      if (!Number.isInteger(num) || num <= 0) {
        return 'Duration must be greater than zero.';
      }
      const maxAllowed = formData.customDurationUnit === 'Months' ? 24 : 365;
      if (num > maxAllowed) {
        return formData.customDurationUnit === 'Months'
          ? 'Custom duration cannot exceed 24 months.'
          : 'Custom duration cannot exceed 365 days.';
      }
      return '';
    }

    case 'privacyConsent': {
      if (!formData.privacyConsent) {
        return 'Please confirm consent so Akvora can process your internship application.';
      }
      return '';
    }

    default:
      return '';
  }
};

export const VALIDATION_FIELD_ORDER = [
  'fullName',
  'phoneNumber',
  'email',
  'collegeName',
  'customCollegeName',
  'degree',
  'customDegree',
  'department',
  'customDepartment',
  'internshipDomain',
  'startingDate',
  'duration',
  'customDurationValue',
  'privacyConsent'
];

/**
 * Validate the entire internship application form in field order.
 */
export const validateInternshipForm = (formData) => {
  const errors = {};
  VALIDATION_FIELD_ORDER.forEach((field) => {
    const message = validateInternshipField(field, formData);
    if (message) errors[field] = message;
  });
  return errors;
};
