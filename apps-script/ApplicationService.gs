/**
 * ApplicationService.gs — Server-side validation, sheet-backed Application ID generation,
 * duplicate protection, and application persistence.
 */

/**
 * Validate and normalize incoming internship application payload.
 * Mirrors and enforces all frontend rules independently on the server.
 * @param {Object} payload
 * @return {{valid: boolean, message: string, data: Object=}}
 */
function validateApplicationPayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { valid: false, message: 'Invalid application payload format.' };
  }

  var fullName = normalizeWhitespace(payload.fullName);
  if (!fullName || fullName.length < 2 || fullName.length > 120) {
    return { valid: false, message: 'Please provide a valid full name.' };
  }

  var phoneParsed = parseIndianMobileNumber(payload.phoneNumber);
  if (!phoneParsed.isValid) {
    return { valid: false, message: 'Please provide a valid 10-digit Indian mobile number.' };
  }

  var emailParsed = parseEmailAddress(payload.email);
  if (!emailParsed.isValid) {
    return { valid: false, message: 'Please provide a valid email address.' };
  }

  var collegeName = normalizeWhitespace(payload.collegeName);
  if (!collegeName || collegeName === 'Other / College Not Listed' || collegeName.length < 3 || collegeName.length > 200) {
    return { valid: false, message: 'Please provide a valid college name.' };
  }

  var degree = normalizeWhitespace(payload.degree);
  if (!degree || degree === 'Other' || degree.length > 100) {
    return { valid: false, message: 'Please provide a valid degree.' };
  }

  var department = normalizeWhitespace(payload.department);
  if (!department || department === 'Other' || department.length > 140) {
    return { valid: false, message: 'Please provide a valid department.' };
  }

  var domain = normalizeWhitespace(payload.internshipDomain);
  if (AKVORA_CONFIG.SUPPORTED_DOMAINS.indexOf(domain) === -1) {
    return { valid: false, message: 'Please select a supported internship domain.' };
  }

  var startingDate = String(payload.startingDate || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startingDate)) {
    return { valid: false, message: 'Please select a valid internship starting date.' };
  }

  var dateParts = startingDate.split('-').map(Number);
  var parsedDate = new Date(dateParts[0], dateParts[1] - 1, dateParts[2]);
  if (
    parsedDate.getFullYear() !== dateParts[0] ||
    parsedDate.getMonth() !== dateParts[1] - 1 ||
    parsedDate.getDate() !== dateParts[2]
  ) {
    return { valid: false, message: 'Invalid calendar starting date.' };
  }

  var todayIso = getTodayIsoIST();
  if (startingDate < todayIso) {
    return { valid: false, message: 'Internship starting date cannot be in the past.' };
  }

  // Validate against active Internship Dates sheet entries when the sheet is configured
  var dateLookup = lookupActiveInternshipDate_(startingDate);
  var startingDateDisplay = '';
  if (dateLookup.sheetConfigured) {
    if (dateLookup.activeCount === 0) {
      return { valid: false, message: 'No active internship starting dates are currently available.' };
    }
    if (!dateLookup.matched) {
      return { valid: false, message: 'Please select an active internship starting date from the available list.' };
    }
    startingDateDisplay = dateLookup.matched.label;
  } else {
    startingDateDisplay = formatDisplayDateLabel_(startingDate);
  }

  // Duration validation (predefined or Custom with positive integer + unit)
  var rawDuration = normalizeWhitespace(payload.internshipDuration || payload.duration);
  var resolvedDuration = '';
  var resolvedDurationUnit = '';

  if (AKVORA_CONFIG.PREDEFINED_DURATIONS.indexOf(rawDuration) !== -1) {
    resolvedDuration = rawDuration;
    resolvedDurationUnit = rawDuration === '1 Month' ? 'Month' : 'Months';
  } else if (rawDuration === 'Custom') {
    var customValRaw = payload.customDurationValue;
    var customUnit = normalizeWhitespace(payload.customDurationUnit);
    var customNum = Number(customValRaw);

    if (
      customValRaw === null ||
      customValRaw === undefined ||
      customValRaw === '' ||
      !isFinite(customNum) ||
      Math.floor(customNum) !== customNum ||
      customNum <= 0
    ) {
      return { valid: false, message: 'Custom duration must be a positive whole number.' };
    }

    if (AKVORA_CONFIG.CUSTOM_DURATION_UNITS.indexOf(customUnit) === -1) {
      return { valid: false, message: 'Custom duration unit must be Days or Months.' };
    }

    var maxAllowed = customUnit === 'Months' ? 24 : 365;
    if (customNum > maxAllowed) {
      return {
        valid: false,
        message: 'Custom duration exceeds the maximum allowed limit (' + maxAllowed + ' ' + customUnit + ').'
      };
    }

    resolvedDuration = customNum + ' ' + customUnit;
    resolvedDurationUnit = customUnit;
  } else {
    return { valid: false, message: 'Please select a valid internship duration.' };
  }

  var consent = payload.privacyConsent === true || String(payload.privacyConsent).toLowerCase() === 'true';
  if (!consent) {
    return { valid: false, message: 'Privacy consent is required before submitting an application.' };
  }

  var collegeDistrict = normalizeWhitespace(payload.collegeDistrict);
  if (!collegeDistrict) {
    collegeDistrict = payload.isCustomCollege ? 'Other' : (lookupCollegeDistrict(collegeName) || '');
  }

  return {
    valid: true,
    message: '',
    data: {
      fullName: fullName,
      phoneNumber: phoneParsed.normalized,
      email: emailParsed.normalized,
      collegeName: collegeName,
      district: collegeDistrict,
      degree: degree,
      department: department,
      internshipDomain: domain,
      startingDate: startingDate,
      startingDateFormatted: startingDateDisplay,
      internshipDuration: resolvedDuration,
      durationUnit: resolvedDurationUnit,
      privacyConsent: true
    }
  };
}

/**
 * Generate the next unique Application ID (`AKV-YYYY-00001`) strictly from the actual
 * records in the `Applications` sheet.
 *
 * Uses NO PropertiesService, UserProperties, CacheService, or independent counters:
 * if all rows are deleted, sequence restarts at 00001; if rows exist (including manually
 * added IDs), the next ID is (highest numeric suffix for current year) + 1.
 *
 * Must be invoked only while holding the ScriptLock.
 * @param {GoogleAppsScript.Spreadsheet.Sheet} appsSheet
 * @return {string}
 */
function generateNextApplicationIdLocked_(appsSheet) {
  var yearStr = Utilities.formatDate(new Date(), AKVORA_CONFIG.TIMEZONE, 'yyyy');
  var prefix = AKVORA_CONFIG.ID_PREFIX + '-' + yearStr + '-';
  var idPattern = new RegExp('^' + AKVORA_CONFIG.ID_PREFIX + '-' + yearStr + '-(\\d+)$');

  var colMap = getHeaderColumnMap(appsSheet);
  var idCol = colMap['Application ID'] || 1;

  var maxSeq = 0;
  var lastRow = appsSheet.getLastRow();
  if (lastRow >= 2) {
    var existingIds = appsSheet.getRange(2, idCol, lastRow - 1, 1).getValues();
    for (var i = 0; i < existingIds.length; i++) {
      var val = String(existingIds[i][0] || '').trim();
      if (!val) continue;
      var match = val.match(idPattern);
      if (!match) continue;
      var seqNum = parseInt(match[1], 10);
      if (!isNaN(seqNum) && seqNum > maxSeq) {
        maxSeq = seqNum;
      }
    }
  }

  var nextSeq = maxSeq + 1;
  var padded = String(nextSeq);
  while (padded.length < 5) {
    padded = '0' + padded;
  }

  return prefix + padded;
}

/**
 * Build a deterministic short cache key to guard against rapid duplicate submissions
 * for the same applicant email + domain + startingDate within 20 seconds.
 * @param {Object} cleanData
 * @return {string}
 */
function buildDuplicateGuardKey_(cleanData) {
  var raw = [cleanData.email, cleanData.internshipDomain, cleanData.startingDate].join('|');
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, raw);
  var hex = digest.map(function (b) {
    var v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
  return 'DUP_APP_' + hex.slice(0, 32);
}

/**
 * Persist a validated internship application and dispatch the acknowledgement email.
 * Persistence and email dispatch are decoupled: email failures never roll back a saved row.
 * @param {Object} rawPayload
 * @return {{success: boolean, referenceId?: string, message?: string}}
 */
function processApplicationSubmission(rawPayload) {
  var validation = validateApplicationPayload(rawPayload);
  if (!validation.valid) {
    return {
      success: false,
      message: validation.message
    };
  }

  var clean = validation.data;
  var runtimeConfig = getRuntimeConfiguration();
  var lock = LockService.getScriptLock();

  try {
    lock.waitLock(15000);
  } catch (lockErr) {
    Logger.log('processApplicationSubmission lock timeout: ' + lockErr.message);
    return {
      success: false,
      message: 'The server is currently busy handling applications. Please try submitting again in a moment.'
    };
  }

  var applicationId = '';
  var savedRowIndex = -1;
  var appsSheet = null;
  var submissionNow = new Date();
  var submissionTimestamp = formatTimestampIST(submissionNow);

  try {
    // Guard against rapid duplicate POSTs (e.g., double clicks or retries within 20 seconds)
    var cache = CacheService.getScriptCache();
    var dupKey = buildDuplicateGuardKey_(clean);
    if (cache.get(dupKey)) {
      return {
        success: false,
        message: 'A recent application with these details was already received. Please check your email or wait a moment before submitting again.'
      };
    }

    var ss = getInternshipSpreadsheet();
    appsSheet = ss.getSheetByName(AKVORA_CONFIG.SHEETS.APPLICATIONS);
    if (!appsSheet) {
      throw new Error('Applications sheet missing');
    }

    applicationId = generateNextApplicationIdLocked_(appsSheet);
    var colMap = getHeaderColumnMap(appsSheet);
    var totalCols = Math.max(appsSheet.getLastColumn(), AKVORA_CONFIG.APPLICATION_HEADERS.length);
    var rowBuffer = new Array(totalCols);
    for (var i = 0; i < totalCols; i++) {
      rowBuffer[i] = '';
    }

    var setCol = function (header, val) {
      var idx = colMap[header];
      if (idx) rowBuffer[idx - 1] = val;
    };

    setCol('Application ID', applicationId);
    setCol('Submission Date', submissionTimestamp);
    setCol('Full Name', sanitizeForSheet(clean.fullName));
    setCol('Phone Number', clean.phoneNumber);
    setCol('Email Address', clean.email);
    setCol('College Name', sanitizeForSheet(clean.collegeName));
    setCol('District', sanitizeForSheet(clean.district));
    setCol('Degree', sanitizeForSheet(clean.degree));
    setCol('Department', sanitizeForSheet(clean.department));
    setCol('Internship Domain', clean.internshipDomain);
    setCol('Internship Starting Date', clean.startingDate);
    setCol('Internship Duration', clean.internshipDuration);
    setCol('Duration Unit', clean.durationUnit);
    setCol('Privacy Consent', 'Yes');

    setCol('Application Status', runtimeConfig.defaultApplicationStatus || AKVORA_CONFIG.STATUSES.NEW);
    setCol('Admin Notes', '');
    setCol('Last Updated', submissionTimestamp);

    // Pricing & Payment columns remain blank (manual admin verification only)
    setCol('Internship Fee', '');
    setCol('Amount Received', '');
    setCol('Payment Date', '');
    setCol('Payment Method', '');
    setCol('Transaction Reference ID', '');
    setCol('Payment Verified By', '');

    setCol('Application Email Status', runtimeConfig.defaultEmailStatus || AKVORA_CONFIG.EMAIL_STATUSES.PENDING);
    setCol('Application Email Sent At', '');
    setCol('Application Email Error', '');
    setCol('Payment Confirmation Email Status', AKVORA_CONFIG.EMAIL_STATUSES.NOT_REQUIRED);
    setCol('Payment Confirmation Email Sent At', '');
    setCol('Payment Confirmation Email Error', '');

    savedRowIndex = appsSheet.getLastRow() + 1;
    appsSheet.getRange(savedRowIndex, 1, 1, totalCols).setValues([rowBuffer]);
    SpreadsheetApp.flush();

    cache.put(dupKey, applicationId, 20);
  } catch (saveErr) {
    Logger.log('processApplicationSubmission save error: ' + saveErr.message);
    return {
      success: false,
      message: 'Unable to record your application right now. Please try again shortly.'
    };
  } finally {
    lock.releaseLock();
  }

  // Send acknowledgement email OUTSIDE the lock; failure must NOT roll back the saved application.
  try {
    var emailResult = sendApplicationAcknowledgementEmail({
      applicationId: applicationId,
      fullName: clean.fullName,
      email: clean.email,
      collegeName: clean.collegeName,
      internshipDomain: clean.internshipDomain,
      startingDate: clean.startingDate,
      startingDateFormatted: clean.startingDateFormatted,
      internshipDuration: clean.internshipDuration,
      applicationStatus: runtimeConfig.defaultApplicationStatus || AKVORA_CONFIG.STATUSES.NEW
    }, 0);

    updateApplicationEmailTracking_(appsSheet, savedRowIndex, emailResult);
  } catch (trackingErr) {
    Logger.log('Email tracking warning for ' + applicationId + ': ' + trackingErr.message);
  }

  return {
    success: true,
    referenceId: applicationId
  };
}

/**
 * Update Application Email tracking columns on a specific Applications row.
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet
 * @param {number} rowIndex
 * @param {{success: boolean, sentAt: string, error: string}} emailResult
 */
function updateApplicationEmailTracking_(sheet, rowIndex, emailResult) {
  if (!sheet || rowIndex < 2) return;
  var colMap = getHeaderColumnMap(sheet);
  var nowStr = formatTimestampIST();

  if (colMap['Application Email Status']) {
    sheet.getRange(rowIndex, colMap['Application Email Status']).setValue(
      emailResult.success ? AKVORA_CONFIG.EMAIL_STATUSES.SENT : AKVORA_CONFIG.EMAIL_STATUSES.FAILED
    );
  }
  if (colMap['Application Email Sent At'] && emailResult.success) {
    sheet.getRange(rowIndex, colMap['Application Email Sent At']).setValue(emailResult.sentAt || nowStr);
  }
  if (colMap['Application Email Error']) {
    sheet.getRange(rowIndex, colMap['Application Email Error']).setValue(emailResult.success ? '' : sanitizeForSheet(emailResult.error));
  }
  if (colMap['Last Updated']) {
    sheet.getRange(rowIndex, colMap['Last Updated']).setValue(nowStr);
  }
}
