/**
 * AdminService.gs — Custom Google Sheets Admin menu, email retries, and sheet health checks.
 * All retry operations run strictly from the Google Sheets admin context (never via public Web App).
 */

/**
 * Simple onOpen trigger to create the Akvora Internship Admin menu in Google Sheets.
 */
function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('Akvora Internship Admin')
      .addItem('Retry Failed Application Emails', 'retryFailedApplicationEmails')
      .addItem('Retry Failed Payment Confirmation Emails', 'retryFailedPaymentEmails')
      .addSeparator()
      .addItem('Check Configuration', 'checkConfigurationHealth')
      .addItem('Refresh College Data / Validate College Sheet', 'validateCollegeSheet')
      .addItem('Validate Internship Dates Sheet', 'validateInternshipDatesSheet')
      .addItem('Verify / Setup Triggers', 'adminVerifyTriggersMenu')
      .addToUi();
  } catch (err) {
    Logger.log('onOpen menu warning: ' + err.message);
  }
}

/**
 * Retry sending Application Acknowledgement emails ONLY for rows marked Failed or Pending.
 * Preserves all original application details and updates retry counts in Email Logs.
 * @return {{attempted: number, sent: number, failed: number}}
 */
function retryFailedApplicationEmails() {
  var ss = getInternshipSpreadsheet();
  var sheet = ss.getSheetByName(AKVORA_CONFIG.SHEETS.APPLICATIONS);
  if (!sheet || sheet.getLastRow() < 2) {
    showAdminAlert_('Retry Application Emails', 'No application rows found.');
    return { attempted: 0, sent: 0, failed: 0 };
  }

  var colMap = getHeaderColumnMap(sheet);
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).getValues();
  var attempted = 0;
  var sent = 0;
  var failed = 0;

  for (var i = 0; i < rows.length; i++) {
    var rowNum = i + 2;
    var row = rows[i];
    var emailStatus = String(row[(colMap['Application Email Status'] || 0) - 1] || '').trim();
    var sentAt = String(row[(colMap['Application Email Sent At'] || 0) - 1] || '').trim();

    if (emailStatus === AKVORA_CONFIG.EMAIL_STATUSES.SENT || sentAt !== '') {
      continue;
    }
    if (emailStatus !== AKVORA_CONFIG.EMAIL_STATUSES.FAILED && emailStatus !== AKVORA_CONFIG.EMAIL_STATUSES.PENDING) {
      continue;
    }

    var applicationId = String(row[(colMap['Application ID'] || 0) - 1] || '').trim();
    var recipient = String(row[(colMap['Email Address'] || 0) - 1] || '').trim();
    if (!applicationId || !parseEmailAddress(recipient).isValid) {
      continue;
    }

    attempted++;
    var retryCount = getNextRetryCountForApplication_(applicationId, EMAIL_TYPES.APPLICATION_ACK);
    var result = sendApplicationAcknowledgementEmail({
      applicationId: applicationId,
      fullName: String(row[(colMap['Full Name'] || 0) - 1] || '').trim(),
      email: recipient,
      collegeName: String(row[(colMap['College Name'] || 0) - 1] || '').trim(),
      internshipDomain: String(row[(colMap['Internship Domain'] || 0) - 1] || '').trim(),
      startingDate: row[(colMap['Internship Starting Date'] || 0) - 1],
      internshipDuration: String(row[(colMap['Internship Duration'] || 0) - 1] || '').trim(),
      applicationStatus: String(row[(colMap['Application Status'] || 0) - 1] || AKVORA_CONFIG.STATUSES.NEW).trim()
    }, retryCount);

    updateApplicationEmailTracking_(sheet, rowNum, result);
    if (result.success) sent++; else failed++;
  }

  var summary = 'Attempted: ' + attempted + '\nSent: ' + sent + '\nFailed: ' + failed;
  showAdminAlert_('Retry Application Emails', summary);
  return { attempted: attempted, sent: sent, failed: failed };
}

/**
 * Retry sending Payment Confirmation emails ONLY for rows where Application Status is Paid
 * and Payment Confirmation Email Status is Failed (never resends already Sent rows).
 * @return {{attempted: number, sent: number, failed: number}}
 */
function retryFailedPaymentEmails() {
  var ss = getInternshipSpreadsheet();
  var sheet = ss.getSheetByName(AKVORA_CONFIG.SHEETS.APPLICATIONS);
  if (!sheet || sheet.getLastRow() < 2) {
    showAdminAlert_('Retry Payment Confirmation Emails', 'No application rows found.');
    return { attempted: 0, sent: 0, failed: 0 };
  }

  var colMap = getHeaderColumnMap(sheet);
  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).getValues();
  var attempted = 0;
  var sent = 0;
  var failed = 0;

  for (var i = 0; i < rows.length; i++) {
    var rowNum = i + 2;
    var row = rows[i];
    var appStatus = String(row[(colMap['Application Status'] || 0) - 1] || '').trim();
    var payEmailStatus = String(row[(colMap['Payment Confirmation Email Status'] || 0) - 1] || '').trim();
    var paySentAt = String(row[(colMap['Payment Confirmation Email Sent At'] || 0) - 1] || '').trim();

    if (appStatus !== AKVORA_CONFIG.STATUSES.PAID) continue;
    if (payEmailStatus === AKVORA_CONFIG.EMAIL_STATUSES.SENT || paySentAt !== '') continue;
    if (payEmailStatus !== AKVORA_CONFIG.EMAIL_STATUSES.FAILED && payEmailStatus !== AKVORA_CONFIG.EMAIL_STATUSES.NOT_REQUIRED) {
      continue;
    }

    var applicationId = String(row[(colMap['Application ID'] || 0) - 1] || '').trim();
    var recipient = String(row[(colMap['Email Address'] || 0) - 1] || '').trim();
    if (!applicationId || !parseEmailAddress(recipient).isValid) continue;

    attempted++;
    var retryCount = getNextRetryCountForApplication_(applicationId, EMAIL_TYPES.PAYMENT_CONFIRM);
    var res = processPaidStatusForRow_(sheet, rowNum, retryCount);
    if (res.emailSent) sent++; else if (!res.skipped) failed++;
  }

  var summary = 'Attempted: ' + attempted + '\nSent: ' + sent + '\nFailed: ' + failed;
  showAdminAlert_('Retry Payment Confirmation Emails', summary);
  return { attempted: attempted, sent: sent, failed: failed };
}

/**
 * Inspect Configuration sheet values, Logo URL reachability, and trigger status.
 */
function checkConfigurationHealth() {
  var config = getRuntimeConfiguration();
  var triggers = ScriptApp.getProjectTriggers().filter(function (t) {
    return t.getHandlerFunction() === TRIGGER_HANDLER_NAME;
  });

  var logoReachable = 'Unknown';
  try {
    var logoResp = UrlFetchApp.fetch(config.publicLogoUrl, { muteHttpExceptions: true });
    logoReachable = 'HTTP ' + logoResp.getResponseCode();
  } catch (err) {
    logoReachable = 'Error: ' + err.message;
  }

  var message = [
    'Company Name: ' + config.companyName,
    'Website URL: ' + config.websiteUrl,
    'Sender Display Name: ' + config.emailSenderDisplayName,
    'Public Logo URL: ' + config.publicLogoUrl + ' (' + logoReachable + ')',
    'Support Email: ' + config.supportEmail,
    'Remote Internship Only: ' + (config.remoteInternshipOnly ? 'TRUE (' + config.remoteInternshipLabel + ')' : 'FALSE (Hidden)'),
    'Remaining Daily Email Quota: ' + MailApp.getRemainingDailyQuota(),
    'Installable onEdit Triggers: ' + triggers.length
  ].join('\n');

  showAdminAlert_('Configuration Health Check', message);
  return message;
}

/**
 * Validate Colleges sheet structure and count active vs inactive entries.
 */
function validateCollegeSheet() {
  var ss = getInternshipSpreadsheet();
  var sheet = ss.getSheetByName(AKVORA_CONFIG.SHEETS.COLLEGES);
  if (!sheet) {
    showAdminAlert_('College Sheet Validation', 'Colleges sheet is missing!');
    return { total: 0, active: 0, inactive: 0 };
  }

  var lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    showAdminAlert_('College Sheet Validation', 'Colleges sheet has no entries yet.');
    return { total: 0, active: 0, inactive: 0 };
  }

  var colMap = getHeaderColumnMap(sheet);
  var nameCol = colMap['College Name'] || 1;
  var statusCol = colMap['Active Status'] || 4;
  var rows = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues();

  var activeCount = 0;
  var inactiveCount = 0;
  var blankRows = 0;

  for (var i = 0; i < rows.length; i++) {
    var name = normalizeWhitespace(rows[i][nameCol - 1]);
    if (!name) {
      blankRows++;
      continue;
    }
    if (isActiveFlag(rows[i][statusCol - 1])) {
      activeCount++;
    } else {
      inactiveCount++;
    }
  }

  var summary = [
    'Total Valid Colleges: ' + (activeCount + inactiveCount),
    'Active Colleges (visible on website): ' + activeCount,
    'Inactive Colleges (hidden from website): ' + inactiveCount,
    'Blank Rows Ignored: ' + blankRows
  ].join('\n');

  showAdminAlert_('College Sheet Validation', summary);
  return { total: activeCount + inactiveCount, active: activeCount, inactive: inactiveCount };
}

/**
 * Validate Internship Dates sheet structure and report active vs inactive dates.
 */
function validateInternshipDatesSheet() {
  var res = getActiveInternshipDatesResponse();
  var dates = res.dates || [];
  var preview = dates.slice(0, 5).map(function (d) { return d.date + ' (' + d.label + ')'; }).join(', ');
  var summary = 'Active Internship Dates: ' + dates.length + (preview ? '\nUpcoming: ' + preview : '\nNo active starting dates configured.');
  showAdminAlert_('Internship Dates Validation', summary);
  return { activeCount: dates.length, dates: dates };
}

function adminVerifyTriggersMenu() {
  var res = setupTriggers();
  showAdminAlert_('Trigger Setup', res.message);
}

function getNextRetryCountForApplication_(applicationId, emailType) {
  try {
    var ss = getInternshipSpreadsheet();
    var logsSheet = ss.getSheetByName(AKVORA_CONFIG.SHEETS.EMAIL_LOGS);
    if (!logsSheet || logsSheet.getLastRow() < 2) return 1;

    var rows = logsSheet.getRange(2, 1, logsSheet.getLastRow() - 1, 8).getValues();
    var count = 0;
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i][1] || '').trim() === applicationId && String(rows[i][3] || '').trim() === emailType) {
        count++;
      }
    }
    return Math.max(count, 1);
  } catch (err) {
    return 1;
  }
}

function showAdminAlert_(title, message) {
  try {
    SpreadsheetApp.getUi().alert(title, message, SpreadsheetApp.getUi().ButtonSet.OK);
  } catch (err) {
    Logger.log(title + ': ' + message);
  }
}
