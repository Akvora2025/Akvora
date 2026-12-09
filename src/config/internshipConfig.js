/**
 * Centralized Google Apps Script & Internship Integration Configuration
 *
 * Connect the live Google Apps Script Web App by setting:
 *   VITE_INTERNSHIP_APPS_SCRIPT_URL=https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec
 * Optionally set a separate colleges directory endpoint via:
 *   VITE_INTERNSHIP_COLLEGES_ENDPOINT=https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec?action=colleges
 */

const rawAppsScriptUrl = (import.meta.env.VITE_INTERNSHIP_APPS_SCRIPT_URL || '').trim();
const rawCollegesEndpoint = (import.meta.env.VITE_INTERNSHIP_COLLEGES_ENDPOINT || '').trim();
const rawDatesEndpoint = (import.meta.env.VITE_INTERNSHIP_DATES_ENDPOINT || '').trim();
const rawPublicConfigEndpoint = (import.meta.env.VITE_INTERNSHIP_PUBLIC_CONFIG_ENDPOINT || '').trim();
const rawTimeoutMs = Number(import.meta.env.VITE_INTERNSHIP_API_TIMEOUT_MS);

const buildActionEndpoint = (baseUrl, action) => {
  if (!baseUrl) return '';
  const separator = baseUrl.includes('?') ? '&' : '?';
  return `${baseUrl}${separator}action=${encodeURIComponent(action)}`;
};

/**
 * Future backend workflow states (documented for schema alignment; not surfaced as payment UI).
 */
export const INTERNSHIP_WORKFLOW_STATES = Object.freeze({
  APPLICATION_RECEIVED: 'Application Received',
  UNDER_REVIEW: 'Under Review',
  SHORTLISTED: 'Shortlisted',
  PAYMENT_PENDING: 'Payment Pending',
  PAYMENT_RECEIVED: 'Payment Received',
  INTERNSHIP_CONFIRMED: 'Internship Confirmed'
});

export const INTERNSHIP_SHEETS_SCHEMA = Object.freeze({
  collegesTabName: 'Colleges',
  collegeColumns: ['College Name', 'District', 'Location', 'Active Status'],
  internshipDatesTabName: 'Internship Dates',
  internshipDateColumns: ['Starting Date', 'Display Label', 'Active Status', 'Sort Order'],
  applicationsTabName: 'Applications'
});

export const DEFAULT_PUBLIC_INTERNSHIP_CONFIG = Object.freeze({
  remoteInternshipOnly: true,
  remoteInternshipLabel: 'REMOTE INTERNSHIP ONLY',
  remoteInternshipMessage:
    'All internship programmes are currently conducted remotely. Students can participate from their location without travelling to an office.'
});

export const internshipConfig = Object.freeze({
  appsScriptWebAppUrl: rawAppsScriptUrl,
  collegesEndpoint: rawCollegesEndpoint || buildActionEndpoint(rawAppsScriptUrl, 'colleges'),
  internshipDatesEndpoint:
    rawDatesEndpoint || buildActionEndpoint(rawAppsScriptUrl, 'internshipDates'),
  publicConfigEndpoint:
    rawPublicConfigEndpoint || buildActionEndpoint(rawAppsScriptUrl, 'publicConfig'),
  apiTimeoutMs: Number.isFinite(rawTimeoutMs) && rawTimeoutMs >= 3000 ? rawTimeoutMs : 15000,
  isSubmissionConfigured: Boolean(rawAppsScriptUrl),
  isCollegesEndpointConfigured: Boolean(rawCollegesEndpoint || rawAppsScriptUrl),
  isDatesEndpointConfigured: Boolean(rawDatesEndpoint || rawAppsScriptUrl),
  isPublicConfigConfigured: Boolean(rawPublicConfigEndpoint || rawAppsScriptUrl),
  sheetsSchema: INTERNSHIP_SHEETS_SCHEMA
});
