import {
  internshipConfig,
  INTERNSHIP_WORKFLOW_STATES,
  DEFAULT_PUBLIC_INTERNSHIP_CONFIG
} from '../config/internshipConfig';
import { FALLBACK_COLLEGES, OTHER_COLLEGE_OPTION } from '../data/colleges';
import {
  formatReadableDate,
  normalizeWhitespace,
  parseIndianMobileNumber
} from '../utils/internshipValidation';

const isRowActive = (statusValue) => {
  if (typeof statusValue === 'boolean') return statusValue;
  if (typeof statusValue === 'number') return statusValue === 1;
  const normalized = String(statusValue ?? 'active').trim().toLowerCase();
  return normalized === 'active' || normalized === 'true' || normalized === 'yes' || normalized === '1';
};

const normalizeCollegeRecord = (row) => {
  if (!row || typeof row !== 'object') return null;

  const collegeName = normalizeWhitespace(
    row.collegeName ?? row['College Name'] ?? row.name ?? ''
  );
  if (!collegeName) return null;

  const activeStatus = row.activeStatus ?? row['Active Status'] ?? row.active ?? true;
  if (!isRowActive(activeStatus)) return null;

  return {
    collegeName,
    district: normalizeWhitespace(row.district ?? row.District ?? ''),
    location: normalizeWhitespace(row.location ?? row.Location ?? ''),
    activeStatus: true
  };
};

const normalizeDateRecord = (row) => {
  if (!row || typeof row !== 'object') return null;
  const dateStr = normalizeWhitespace(row.date ?? row['Starting Date'] ?? '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;

  if (Object.prototype.hasOwnProperty.call(row, 'active') && !isRowActive(row.active)) {
    return null;
  }
  if (Object.prototype.hasOwnProperty.call(row, 'Active Status') && !isRowActive(row['Active Status'])) {
    return null;
  }

  const label = normalizeWhitespace(row.label ?? row['Display Label'] ?? '') || formatReadableDate(dateStr);
  return {
    date: dateStr,
    label
  };
};

/**
 * Fetch active colleges from the configured Google Apps Script endpoint (`Colleges` tab),
 * falling back cleanly to the centralized verified dataset when unconfigured or offline.
 */
export const fetchActiveColleges = async () => {
  if (!internshipConfig.isCollegesEndpointConfigured) {
    return {
      colleges: FALLBACK_COLLEGES,
      source: 'fallback'
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), internshipConfig.apiTimeoutMs);

  try {
    const response = await fetch(internshipConfig.collegesEndpoint, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`Colleges endpoint returned HTTP ${response.status}`);
    }

    const data = await response.json();
    const rawList = Array.isArray(data)
      ? data
      : Array.isArray(data?.colleges)
      ? data.colleges
      : Array.isArray(data?.data)
      ? data.data
      : null;

    if (!rawList) {
      throw new Error('Unexpected college directory response format');
    }

    const normalized = rawList.map(normalizeCollegeRecord).filter(Boolean);
    if (normalized.length === 0) {
      return {
        colleges: FALLBACK_COLLEGES,
        source: 'fallback'
      };
    }

    return {
      colleges: normalized,
      source: 'remote'
    };
  } catch {
    return {
      colleges: FALLBACK_COLLEGES,
      source: 'fallback'
    };
  } finally {
    clearTimeout(timeoutId);
  }
};

/**
 * Fetch active internship starting dates from Google Sheets (`GET ?action=internshipDates`).
 * Never falls back to hardcoded dates; returns explicit status ('loaded' | 'empty' | 'error' | 'unconfigured').
 */
export const fetchActiveInternshipDates = async () => {
  if (!internshipConfig.isDatesEndpointConfigured) {
    return {
      dates: [],
      status: 'unconfigured',
      errorMessage: 'Internship starting dates endpoint is not configured yet.'
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), internshipConfig.apiTimeoutMs);

  try {
    const response = await fetch(internshipConfig.internshipDatesEndpoint, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`Internship dates endpoint returned HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!data || data.success !== true || !Array.isArray(data.dates)) {
      throw new Error('Unexpected internship dates response format');
    }

    const normalized = data.dates.map(normalizeDateRecord).filter(Boolean);
    return {
      dates: normalized,
      status: normalized.length > 0 ? 'loaded' : 'empty',
      errorMessage: ''
    };
  } catch {
    return {
      dates: [],
      status: 'error',
      errorMessage: 'Unable to load available internship starting dates right now.'
    };
  } finally {
    clearTimeout(timeoutId);
  }
};

/**
 * Fetch approved public internship configuration (`GET ?action=publicConfig`).
 * Retains sensible fallback only when endpoint is unconfigured or network request fails.
 */
export const fetchPublicInternshipConfig = async () => {
  if (!internshipConfig.isPublicConfigConfigured) {
    return {
      config: DEFAULT_PUBLIC_INTERNSHIP_CONFIG,
      source: 'fallback'
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), internshipConfig.apiTimeoutMs);

  try {
    const response = await fetch(internshipConfig.publicConfigEndpoint, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`Public config endpoint returned HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!data || data.success !== true || !data.config || typeof data.config !== 'object') {
      throw new Error('Unexpected public config response format');
    }

    const remoteOnly = Boolean(data.config.remoteInternshipOnly);
    const remoteLabel =
      normalizeWhitespace(data.config.remoteInternshipLabel) ||
      DEFAULT_PUBLIC_INTERNSHIP_CONFIG.remoteInternshipLabel;
    const remoteMessage =
      normalizeWhitespace(data.config.remoteInternshipMessage) ||
      DEFAULT_PUBLIC_INTERNSHIP_CONFIG.remoteInternshipMessage;

    return {
      config: {
        remoteInternshipOnly: remoteOnly,
        remoteInternshipLabel: remoteLabel,
        remoteInternshipMessage: remoteMessage
      },
      source: 'remote'
    };
  } catch {
    return {
      config: DEFAULT_PUBLIC_INTERNSHIP_CONFIG,
      source: 'fallback'
    };
  } finally {
    clearTimeout(timeoutId);
  }
};

/**
 * Build a clean, consistent payload matching the Google Apps Script `doPost` contract.
 */
export const buildInternshipApplicationPayload = (
  formData,
  selectedCollegeRecord = null,
  selectedDateRecord = null
) => {
  const isCustomCollege = formData.collegeName === OTHER_COLLEGE_OPTION;
  const resolvedCollegeName = isCustomCollege
    ? normalizeWhitespace(formData.customCollegeName)
    : normalizeWhitespace(formData.collegeName);

  const resolvedDegree =
    formData.degree === 'Other'
      ? normalizeWhitespace(formData.customDegree)
      : normalizeWhitespace(formData.degree);

  const resolvedDepartment =
    formData.department === 'Other'
      ? normalizeWhitespace(formData.customDepartment)
      : normalizeWhitespace(formData.department);

  const isCustomDuration = formData.duration === 'Custom';
  const customDurationValue = isCustomDuration ? Number(formData.customDurationValue) : null;
  const customDurationUnit = isCustomDuration ? formData.customDurationUnit : '';
  const customDurationLabel =
    isCustomDuration && customDurationValue
      ? `${customDurationValue} ${customDurationUnit}`
      : '';

  const mobile = parseIndianMobileNumber(formData.phoneNumber);

  return {
    fullName: normalizeWhitespace(formData.fullName),
    phoneNumber: mobile.isValid ? mobile.normalized : normalizeWhitespace(formData.phoneNumber),
    email: String(formData.email || '').trim().toLowerCase(),
    collegeName: resolvedCollegeName,
    collegeDistrict: isCustomCollege
      ? 'Other'
      : selectedCollegeRecord?.district || '',
    isCustomCollege,
    degree: resolvedDegree,
    department: resolvedDepartment,
    internshipDomain: normalizeWhitespace(formData.internshipDomain),
    startingDate: String(formData.startingDate || '').trim(),
    startingDateFormatted:
      selectedDateRecord?.label || formatReadableDate(formData.startingDate),
    internshipDuration: normalizeWhitespace(formData.duration),
    customDuration: customDurationLabel,
    customDurationValue,
    customDurationUnit,
    privacyConsent: Boolean(formData.privacyConsent),
    applicationTimestamp: new Date().toISOString(),
    applicationStatus: INTERNSHIP_WORKFLOW_STATES.APPLICATION_RECEIVED,
    source: 'akvora-website-internship-form'
  };
};

/**
 * Submit an internship application payload to the configured Google Apps Script Web App.
 */
export const submitInternshipApplication = async (payload) => {
  if (!internshipConfig.isSubmissionConfigured) {
    return {
      ok: false,
      errorCode: 'ENDPOINT_NOT_CONFIGURED',
      message:
        'Online application submission is currently being connected. Please contact our team directly via phone or WhatsApp while we finalize the portal.'
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), internshipConfig.apiTimeoutMs);

  try {
    const response = await fetch(internshipConfig.appsScriptWebAppUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: controller.signal
    });

    if (!response.ok) {
      return {
        ok: false,
        errorCode: 'HTTP_ERROR',
        message: `Unable to submit application right now (server responded with status ${response.status}). Please try again.`
      };
    }

    let data = null;
    try {
      data = await response.json();
    } catch {
      return {
        ok: false,
        errorCode: 'INVALID_RESPONSE',
        message:
          'We received an unexpected response from the application server. Please try again or reach out to Akvora directly.'
      };
    }

    if (!data || data.success !== true) {
      return {
        ok: false,
        errorCode: 'SERVER_REJECTED',
        message:
          (typeof data?.message === 'string' && data.message.trim()) ||
          'Your application could not be recorded by the server. Please verify your details and try again.'
      };
    }

    const referenceId =
      typeof data.referenceId === 'string' && data.referenceId.trim()
        ? data.referenceId.trim()
        : typeof data.applicationId === 'string' && data.applicationId.trim()
        ? data.applicationId.trim()
        : '';

    return {
      ok: true,
      referenceId,
      message: typeof data.message === 'string' ? data.message.trim() : ''
    };
  } catch (error) {
    if (error?.name === 'AbortError') {
      return {
        ok: false,
        errorCode: 'TIMEOUT',
        message:
          'The submission request timed out. Please check your internet connection and try again.'
      };
    }

    return {
      ok: false,
      errorCode: 'NETWORK_ERROR',
      message:
        'Network error while submitting your application. Please check your connection and try again.'
    };
  } finally {
    clearTimeout(timeoutId);
  }
};
