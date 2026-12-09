/**
 * Config.gs — Centralized constants, sheet schemas, and runtime configuration readers.
 */

var AKVORA_CONFIG = {
  SPREADSHEET_NAME: 'Akvora Internship Management System',
  TIMEZONE: 'Asia/Kolkata',
  ID_PREFIX: 'AKV',
  PUBLIC_LOGO_URL: 'https://akvora.in/transpareny_logo.png',
  WEBSITE_URL: 'https://akvora.in',
  COMPANY_NAME: 'Akvora Technology Solutions',
  EMAIL_SENDER_NAME: 'Akvora Technology Solutions',
  SUPPORT_EMAIL: 'contactakvora@gmail.com',
  SUPPORT_PHONE: '+91 93619 92041 / +91 80569 63761',

  DEFAULT_REMOTE_ONLY: true,
  DEFAULT_REMOTE_LABEL: 'REMOTE INTERNSHIP ONLY',
  DEFAULT_REMOTE_MESSAGE:
    'All internship programmes are currently conducted remotely. Students can participate from their location without travelling to an office.',

  SHEETS: {
    APPLICATIONS: 'Applications',
    COLLEGES: 'Colleges',
    INTERNSHIP_DATES: 'Internship Dates',
    CONFIGURATION: 'Configuration',
    EMAIL_LOGS: 'Email Logs'
  },

  STATUSES: {
    NEW: 'New',
    UNDER_REVIEW: 'Under Review',
    SHORTLISTED: 'Shortlisted',
    PAYMENT_PENDING: 'Payment Pending',
    PAID: 'Paid',
    INTERNSHIP_CONFIRMED: 'Internship Confirmed',
    REJECTED: 'Rejected'
  },

  EMAIL_STATUSES: {
    PENDING: 'Pending',
    SENT: 'Sent',
    FAILED: 'Failed',
    NOT_REQUIRED: 'Not Required'
  },

  SUPPORTED_DOMAINS: [
    'Python & AI Development',
    'ML & Data Science',
    'GenAI & LLM Apps',
    'AI Agents & RAG',
    'Deep Learning & NLP',
    'Python Data Analytics',
    'AI App Development (FastAPI/Streamlit)',
    'Full-Stack Web Development',
    'Digital Marketing'
  ],

  PREDEFINED_DURATIONS: ['1 Month', '2 Months', '3 Months'],
  CUSTOM_DURATION_UNITS: ['Days', 'Months'],

  APPLICATION_HEADERS: [
    // Applicant information
    'Application ID',
    'Submission Date',
    'Full Name',
    'Phone Number',
    'Email Address',
    'College Name',
    'District',
    'Degree',
    'Department',
    'Internship Domain',
    'Internship Starting Date',
    'Internship Duration',
    'Duration Unit',
    'Privacy Consent',
    // Application management
    'Application Status',
    'Admin Notes',
    'Last Updated',
    // Pricing and payment management
    'Internship Fee',
    'Amount Received',
    'Payment Date',
    'Payment Method',
    'Transaction Reference ID',
    'Payment Verified By',
    // Email automation tracking
    'Application Email Status',
    'Application Email Sent At',
    'Application Email Error',
    'Payment Confirmation Email Status',
    'Payment Confirmation Email Sent At',
    'Payment Confirmation Email Error'
  ],

  COLLEGE_HEADERS: [
    'College Name',
    'District',
    'Location',
    'Active Status'
  ],

  INTERNSHIP_DATE_HEADERS: [
    'Starting Date',
    'Display Label',
    'Active Status',
    'Sort Order'
  ],

  CONFIG_HEADERS: [
    'Setting',
    'Value',
    'Description'
  ],

  EMAIL_LOG_HEADERS: [
    'Timestamp',
    'Application ID',
    'Recipient Email',
    'Email Type',
    'Subject',
    'Email Status',
    'Error Message',
    'Retry Count'
  ],

  SCRIPT_PROP_KEYS: {
    SPREADSHEET_ID: 'AKVORA_SPREADSHEET_ID'
  }
};

/**
 * Retrieve the configured Spreadsheet ID from ScriptProperties (or active bound sheet).
 * @return {string}
 */
function getConfiguredSpreadsheetId() {
  var props = PropertiesService.getScriptProperties();
  var storedId = props.getProperty(AKVORA_CONFIG.SCRIPT_PROP_KEYS.SPREADSHEET_ID);
  if (storedId) {
    return storedId;
  }

  var activeSs = SpreadsheetApp.getActiveSpreadsheet();
  if (activeSs) {
    var activeId = activeSs.getId();
    props.setProperty(AKVORA_CONFIG.SCRIPT_PROP_KEYS.SPREADSHEET_ID, activeId);
    return activeId;
  }

  return '';
}

/**
 * Read key/value map from the Configuration sheet safely, preserving boolean false values.
 * @return {Object<string, *>}
 */
function readConfigurationSheetMap_() {
  var map = {};
  try {
    var ss = getInternshipSpreadsheet();
    var sheet = ss.getSheetByName(AKVORA_CONFIG.SHEETS.CONFIGURATION);
    if (!sheet || sheet.getLastRow() < 2) {
      return map;
    }

    var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues();
    for (var i = 0; i < rows.length; i++) {
      var key = String(rows[i][0] || '').trim();
      var rawVal = rows[i][1];
      if (key && rawVal !== '' && rawVal !== null && rawVal !== undefined) {
        map[key] = rawVal;
      }
    }
  } catch (err) {
    Logger.log('readConfigurationSheetMap_ fallback: ' + err.message);
  }
  return map;
}

/**
 * Read administrator-editable configuration from the Configuration sheet,
 * falling back cleanly to defaults in AKVORA_CONFIG.
 * @return {Object}
 */
function getRuntimeConfiguration() {
  var defaults = {
    companyName: AKVORA_CONFIG.COMPANY_NAME,
    websiteUrl: AKVORA_CONFIG.WEBSITE_URL,
    emailSenderDisplayName: AKVORA_CONFIG.EMAIL_SENDER_NAME,
    publicLogoUrl: AKVORA_CONFIG.PUBLIC_LOGO_URL,
    supportEmail: AKVORA_CONFIG.SUPPORT_EMAIL,
    supportPhone: AKVORA_CONFIG.SUPPORT_PHONE,
    defaultApplicationStatus: AKVORA_CONFIG.STATUSES.NEW,
    defaultEmailStatus: AKVORA_CONFIG.EMAIL_STATUSES.PENDING,
    remoteInternshipOnly: AKVORA_CONFIG.DEFAULT_REMOTE_ONLY,
    remoteInternshipLabel: AKVORA_CONFIG.DEFAULT_REMOTE_LABEL,
    remoteInternshipMessage: AKVORA_CONFIG.DEFAULT_REMOTE_MESSAGE
  };

  var map = readConfigurationSheetMap_();
  var strOr = function (key, fallback) {
    var val = map[key];
    if (val === undefined || val === null) return fallback;
    var trimmed = String(val).trim();
    return trimmed || fallback;
  };

  var remoteOnly = defaults.remoteInternshipOnly;
  if (Object.prototype.hasOwnProperty.call(map, 'REMOTE_INTERNSHIP_ONLY')) {
    remoteOnly = isActiveFlag(map['REMOTE_INTERNSHIP_ONLY']);
  }

  var safeDefaultStatus = isValidEnumValue_(
    AKVORA_CONFIG.STATUSES,
    strOr('Default Application Status', defaults.defaultApplicationStatus),
    defaults.defaultApplicationStatus
  );
  var safeEmailStatus = isValidEnumValue_(
    AKVORA_CONFIG.EMAIL_STATUSES,
    strOr('Default Email Status', defaults.defaultEmailStatus),
    defaults.defaultEmailStatus
  );

  return {
    companyName: strOr('Company Name', defaults.companyName),
    websiteUrl: strOr('Website URL', defaults.websiteUrl),
    emailSenderDisplayName: strOr('Email Sender Display Name', defaults.emailSenderDisplayName),
    publicLogoUrl: strOr('Public Logo URL', defaults.publicLogoUrl),
    supportEmail: strOr('Support Email', defaults.supportEmail),
    supportPhone: strOr('Support Phone', defaults.supportPhone),
    defaultApplicationStatus: safeDefaultStatus,
    defaultEmailStatus: safeEmailStatus,
    remoteInternshipOnly: remoteOnly,
    remoteInternshipLabel: strOr('REMOTE_INTERNSHIP_LABEL', defaults.remoteInternshipLabel),
    remoteInternshipMessage: strOr('REMOTE_INTERNSHIP_MESSAGE', defaults.remoteInternshipMessage)
  };
}

/**
 * Return candidate if it matches any value on enumObj, else fallback.
 * @param {Object} enumObj
 * @param {string} candidate
 * @param {string} fallback
 * @return {string}
 */
function isValidEnumValue_(enumObj, candidate, fallback) {
  for (var key in enumObj) {
    if (Object.prototype.hasOwnProperty.call(enumObj, key) && enumObj[key] === candidate) {
      return candidate;
    }
  }
  return fallback;
}

/**
 * Return ONLY approved public website configuration fields (no admin/internal settings).
 * @return {{success: boolean, config: Object}}
 */
function getPublicConfigurationResponse() {
  var runtime = getRuntimeConfiguration();
  return {
    success: true,
    config: {
      remoteInternshipOnly: Boolean(runtime.remoteInternshipOnly),
      remoteInternshipLabel: runtime.remoteInternshipLabel,
      remoteInternshipMessage: runtime.remoteInternshipMessage
    }
  };
}
