/**
 * Utils.gs — Shared sanitization, formatting, validation, and JSON response helpers.
 */

/**
 * Create a JSON ContentService response for Web App endpoints.
 * @param {Object} payload
 * @return {GoogleAppsScript.Content.TextOutput}
 */
function buildJsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Collapse consecutive internal whitespace and trim surrounding whitespace.
 * @param {*} value
 * @return {string}
 */
function normalizeWhitespace(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/\s+/g, ' ').trim();
}

/**
 * Guard against spreadsheet formula injection by prefixing cells beginning
 * with '=', '+', '-', '@', tab, or carriage return with a leading apostrophe.
 * @param {*} value
 * @return {string}
 */
function sanitizeForSheet(value) {
  var str = normalizeWhitespace(value);
  if (!str) return '';
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

/**
 * Escape HTML special characters for safe interpolation inside HTML email templates.
 * @param {*} value
 * @return {string}
 */
function escapeHtml(value) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Format a Date object into ISO-like readable timestamp in Asia/Kolkata.
 * @param {Date=} date
 * @return {string}
 */
function formatTimestampIST(date) {
  return Utilities.formatDate(date || new Date(), AKVORA_CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm:ss');
}

/**
 * Return today's date in YYYY-MM-DD (Asia/Kolkata).
 * @return {string}
 */
function getTodayIsoIST() {
  return Utilities.formatDate(new Date(), AKVORA_CONFIG.TIMEZONE, 'yyyy-MM-dd');
}

/**
 * Format an ISO YYYY-MM-DD date string or Date object to readable display text (e.g. "30 December 2026").
 * @param {string|Date} dateValue
 * @return {string}
 */
function formatReadableDate(dateValue) {
  if (!dateValue) return '';
  var dateObj = null;

  if (Object.prototype.toString.call(dateValue) === '[object Date]') {
    dateObj = dateValue;
  } else {
    var str = String(dateValue).trim();
    var match = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return str;
    dateObj = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }

  if (isNaN(dateObj.getTime())) return String(dateValue);
  return Utilities.formatDate(dateObj, AKVORA_CONFIG.TIMEZONE, 'dd MMMM yyyy');
}

/**
 * Format currency value safely if manually entered by admin; returns '' when blank.
 * @param {*} rawAmount
 * @return {string}
 */
function formatCurrencyDisplay(rawAmount) {
  if (rawAmount === null || rawAmount === undefined || String(rawAmount).trim() === '') {
    return '';
  }

  if (typeof rawAmount === 'number' && !isNaN(rawAmount)) {
    return 'INR ' + rawAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  var str = String(rawAmount).trim();
  var numeric = Number(str.replace(/[^0-9.]/g, ''));
  if (!isNaN(numeric) && /^[₹INR\s0-9,.]+$/i.test(str)) {
    return 'INR ' + numeric.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  return str;
}

/**
 * Validate and normalize an Indian mobile number to 10 digits.
 * @param {*} rawPhone
 * @return {{isValid: boolean, normalized: string}}
 */
function parseIndianMobileNumber(rawPhone) {
  var trimmed = String(rawPhone || '').trim();
  if (!trimmed || !/^[+\d\s-]+$/.test(trimmed)) {
    return { isValid: false, normalized: '' };
  }
  if (trimmed.indexOf('+', 1) !== -1) {
    return { isValid: false, normalized: '' };
  }

  var digits = trimmed.replace(/\D/g, '');
  if (digits.length === 12 && digits.indexOf('91') === 0) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.indexOf('0') === 0) {
    digits = digits.slice(1);
  }

  if (!/^[6-9]\d{9}$/.test(digits)) {
    return { isValid: false, normalized: '' };
  }

  return { isValid: true, normalized: digits };
}

/**
 * Validate an email address format.
 * @param {*} rawEmail
 * @return {{isValid: boolean, normalized: string}}
 */
function parseEmailAddress(rawEmail) {
  var normalized = String(rawEmail || '').trim().toLowerCase();
  var isValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized) && normalized.length <= 254;
  return { isValid: isValid, normalized: normalized };
}

/**
 * Build a 1-based column index map from a sheet's header row.
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet
 * @return {Object<string, number>}
 */
function getHeaderColumnMap(sheet) {
  var lastCol = sheet.getLastColumn();
  if (lastCol < 1) return {};
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  var map = {};
  for (var i = 0; i < headers.length; i++) {
    var name = String(headers[i] || '').trim();
    if (name) {
      map[name] = i + 1;
    }
  }
  return map;
}

/**
 * Check whether an Active Status value represents an active record.
 * @param {*} value
 * @return {boolean}
 */
function isActiveFlag(value) {
  if (value === true || value === 1) return true;
  if (value === false || value === 0) return false;
  var norm = String(value || '').trim().toLowerCase();
  return norm === 'active' || norm === 'true' || norm === 'yes' || norm === '1';
}

/**
 * Mask email slightly for safe operational logging without exposing full PII unnecessarily.
 * @param {string} email
 * @return {string}
 */
function maskEmailForLog(email) {
  var parts = String(email || '').split('@');
  if (parts.length !== 2) return '***';
  var local = parts[0];
  var visible = local.length > 2 ? local.slice(0, 2) : local.slice(0, 1);
  return visible + '***@' + parts[1];
}
