/**
 * TriggerService.gs — Installable onEdit trigger setup and duplicate-safe Paid status handler.
 */

var TRIGGER_HANDLER_NAME = 'handleSheetEdit';

/**
 * Create the installable onEdit trigger safely without creating duplicates.
 * Verifies spreadsheet access and required sheet tabs.
 * @return {{success: boolean, message: string, triggerCount: number}}
 */
function setupTriggers() {
  var ss = getInternshipSpreadsheet();
  var requiredSheets = [
    AKVORA_CONFIG.SHEETS.APPLICATIONS,
    AKVORA_CONFIG.SHEETS.COLLEGES,
    AKVORA_CONFIG.SHEETS.INTERNSHIP_DATES,
    AKVORA_CONFIG.SHEETS.CONFIGURATION,
    AKVORA_CONFIG.SHEETS.EMAIL_LOGS
  ];

  for (var i = 0; i < requiredSheets.length; i++) {
    if (!ss.getSheetByName(requiredSheets[i])) {
      throw new Error('Required sheet "' + requiredSheets[i] + '" is missing. Run initializeSpreadsheetStructure() first.');
    }
  }

  var existingTriggers = ScriptApp.getProjectTriggers();
  var alreadyConfigured = false;
  for (var t = 0; t < existingTriggers.length; t++) {
    var trig = existingTriggers[t];
    if (trig.getHandlerFunction() === TRIGGER_HANDLER_NAME && trig.getEventType() === ScriptApp.EventType.ON_EDIT) {
      if (!alreadyConfigured) {
        alreadyConfigured = true;
      } else {
        // Remove any accidental extra duplicate trigger
        ScriptApp.deleteTrigger(trig);
      }
    }
  }

  if (!alreadyConfigured) {
    ScriptApp.newTrigger(TRIGGER_HANDLER_NAME)
      .forSpreadsheet(ss)
      .onEdit()
      .create();
  }

  var finalCount = ScriptApp.getProjectTriggers().filter(function (item) {
    return item.getHandlerFunction() === TRIGGER_HANDLER_NAME;
  }).length;

  var msg = alreadyConfigured
    ? 'Installable onEdit trigger verified (1 active trigger for ' + TRIGGER_HANDLER_NAME + ').'
    : 'Installable onEdit trigger created successfully for ' + TRIGGER_HANDLER_NAME + '.';

  Logger.log(msg);
  return {
    success: true,
    message: msg,
    triggerCount: finalCount
  };
}

/**
 * Installable onEdit trigger handler.
 * Fires payment confirmation email ONLY when Application Status is changed to exactly "Paid"
 * and a confirmation email has not already been delivered for that application.
 * @param {GoogleAppsScript.Events.SheetsOnEdit} e
 */
function handleSheetEdit(e) {
  if (!e || !e.range) return;

  var sheet = e.range.getSheet();
  if (!sheet || sheet.getName() !== AKVORA_CONFIG.SHEETS.APPLICATIONS) {
    return;
  }

  var row = e.range.getRow();
  if (row <= 1 || e.range.getNumRows() !== 1 || e.range.getNumColumns() !== 1) {
    return;
  }

  var colMap = getHeaderColumnMap(sheet);
  var statusCol = colMap['Application Status'];
  if (!statusCol || e.range.getColumn() !== statusCol) {
    return;
  }

  var newStatus = String(e.range.getValue() || '').trim();
  if (newStatus !== AKVORA_CONFIG.STATUSES.PAID) {
    // Update Last Updated on any status edit, without sending payment confirmation email
    if (colMap['Last Updated']) {
      sheet.getRange(row, colMap['Last Updated']).setValue(formatTimestampIST());
    }
    return;
  }

  processPaidStatusForRow_(sheet, row, 0);
}

/**
 * Process a verified Paid row with ScriptLock + duplicate-delivery prevention.
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet
 * @param {number} row
 * @param {number=} retryCount
 * @return {{processed: boolean, skipped: boolean, emailSent: boolean, reason: string}}
 */
function processPaidStatusForRow_(sheet, row, retryCount) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
  } catch (lockErr) {
    return {
      processed: false,
      skipped: false,
      emailSent: false,
      reason: 'Could not acquire lock: ' + lockErr.message
    };
  }

  try {
    var colMap = getHeaderColumnMap(sheet);
    var totalCols = sheet.getLastColumn();
    var rowValues = sheet.getRange(row, 1, 1, totalCols).getValues()[0];
    var getVal = function (header) {
      var idx = colMap[header];
      return idx ? rowValues[idx - 1] : '';
    };

    var currentStatus = String(getVal('Application Status') || '').trim();
    if (currentStatus !== AKVORA_CONFIG.STATUSES.PAID) {
      return { processed: false, skipped: true, emailSent: false, reason: 'Status is not Paid.' };
    }

    var paymentEmailStatus = String(getVal('Payment Confirmation Email Status') || '').trim();
    var paymentEmailSentAt = String(getVal('Payment Confirmation Email Sent At') || '').trim();

    if (paymentEmailStatus === AKVORA_CONFIG.EMAIL_STATUSES.SENT || paymentEmailSentAt !== '') {
      if (colMap['Last Updated']) {
        sheet.getRange(row, colMap['Last Updated']).setValue(formatTimestampIST());
      }
      return {
        processed: false,
        skipped: true,
        emailSent: false,
        reason: 'Payment confirmation email was already sent earlier.'
      };
    }

    var applicationId = String(getVal('Application ID') || '').trim();
    var fullName = String(getVal('Full Name') || '').trim();
    var email = String(getVal('Email Address') || '').trim();
    var domain = String(getVal('Internship Domain') || '').trim();
    var duration = String(getVal('Internship Duration') || '').trim();

    if (!applicationId || !email) {
      return {
        processed: false,
        skipped: true,
        emailSent: false,
        reason: 'Missing Application ID or Email Address.'
      };
    }

    var emailResult = sendPaymentConfirmationEmail({
      applicationId: applicationId,
      fullName: fullName,
      email: email,
      internshipDomain: domain,
      internshipDuration: duration,
      amountReceived: getVal('Amount Received'),
      paymentDate: getVal('Payment Date'),
      paymentMethod: getVal('Payment Method'),
      transactionReferenceId: getVal('Transaction Reference ID')
    }, typeof retryCount === 'number' ? retryCount : 0);

    var nowStr = formatTimestampIST();
    if (colMap['Payment Confirmation Email Status']) {
      sheet.getRange(row, colMap['Payment Confirmation Email Status']).setValue(
        emailResult.success ? AKVORA_CONFIG.EMAIL_STATUSES.SENT : AKVORA_CONFIG.EMAIL_STATUSES.FAILED
      );
    }
    if (colMap['Payment Confirmation Email Sent At'] && emailResult.success) {
      sheet.getRange(row, colMap['Payment Confirmation Email Sent At']).setValue(emailResult.sentAt || nowStr);
    }
    if (colMap['Payment Confirmation Email Error']) {
      sheet.getRange(row, colMap['Payment Confirmation Email Error']).setValue(
        emailResult.success ? '' : sanitizeForSheet(emailResult.error)
      );
    }
    if (colMap['Last Updated']) {
      sheet.getRange(row, colMap['Last Updated']).setValue(nowStr);
    }

    return {
      processed: true,
      skipped: false,
      emailSent: emailResult.success,
      reason: emailResult.success ? 'Sent' : emailResult.error
    };
  } finally {
    lock.releaseLock();
  }
}
