/**
 * SpreadsheetService.gs — Spreadsheet resolution, schema setup, formatting, and initial seeding.
 */

/**
 * Resolve the primary Akvora Internship Management System spreadsheet.
 * @return {GoogleAppsScript.Spreadsheet.Spreadsheet}
 */
function getInternshipSpreadsheet() {
  var id = getConfiguredSpreadsheetId();
  if (id) {
    return SpreadsheetApp.openById(id);
  }
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) {
    PropertiesService.getScriptProperties().setProperty(
      AKVORA_CONFIG.SCRIPT_PROP_KEYS.SPREADSHEET_ID,
      active.getId()
    );
    return active;
  }
  throw new Error('Internship Management Spreadsheet is not configured.');
}

/**
 * Initialize or repair all five sheets, headers, filters, validations, and default seed data.
 * Safe to run multiple times without overwriting existing Applications, Colleges, or Dates rows.
 */
function initializeSpreadsheetStructure() {
  var ss = getInternshipSpreadsheet();
  var props = PropertiesService.getScriptProperties();
  props.setProperty(AKVORA_CONFIG.SCRIPT_PROP_KEYS.SPREADSHEET_ID, ss.getId());

  // Remove any legacy Application ID counter properties so Google Sheets is the sole source of truth
  var allProps = props.getProperties();
  Object.keys(allProps).forEach(function (k) {
    if (k.indexOf('LAST_APP_SEQ_') === 0) {
      props.deleteProperty(k);
    }
  });

  if (ss.getName() !== AKVORA_CONFIG.SPREADSHEET_NAME) {
    ss.rename(AKVORA_CONFIG.SPREADSHEET_NAME);
  }
  ss.setSpreadsheetTimeZone(AKVORA_CONFIG.TIMEZONE);

  var appsSheet = ensureSheetWithHeaders_(ss, AKVORA_CONFIG.SHEETS.APPLICATIONS, AKVORA_CONFIG.APPLICATION_HEADERS);
  var collegesSheet = ensureSheetWithHeaders_(ss, AKVORA_CONFIG.SHEETS.COLLEGES, AKVORA_CONFIG.COLLEGE_HEADERS);
  var datesSheet = ensureSheetWithHeaders_(ss, AKVORA_CONFIG.SHEETS.INTERNSHIP_DATES, AKVORA_CONFIG.INTERNSHIP_DATE_HEADERS);
  var configSheet = ensureSheetWithHeaders_(ss, AKVORA_CONFIG.SHEETS.CONFIGURATION, AKVORA_CONFIG.CONFIG_HEADERS);
  var logsSheet = ensureSheetWithHeaders_(ss, AKVORA_CONFIG.SHEETS.EMAIL_LOGS, AKVORA_CONFIG.EMAIL_LOG_HEADERS);

  // Remove default "Sheet1" if empty and unused
  var defaultSheet = ss.getSheetByName('Sheet1');
  if (defaultSheet && ss.getSheets().length > 1 && defaultSheet.getLastRow() === 0) {
    ss.deleteSheet(defaultSheet);
  }

  formatApplicationsSheet_(appsSheet);
  formatCollegesSheet_(collegesSheet);
  formatInternshipDatesSheet_(datesSheet);
  formatConfigurationSheet_(configSheet);
  formatEmailLogsSheet_(logsSheet);

  ensureConfigurationDefaults_(configSheet);
  seedCollegesIfEmpty_(collegesSheet);
  seedInternshipDatesIfEmpty_(datesSheet);

  return {
    spreadsheetId: ss.getId(),
    spreadsheetUrl: ss.getUrl(),
    sheets: [
      AKVORA_CONFIG.SHEETS.APPLICATIONS,
      AKVORA_CONFIG.SHEETS.COLLEGES,
      AKVORA_CONFIG.SHEETS.INTERNSHIP_DATES,
      AKVORA_CONFIG.SHEETS.CONFIGURATION,
      AKVORA_CONFIG.SHEETS.EMAIL_LOGS
    ]
  };
}

function ensureSheetWithHeaders_(ss, sheetName, expectedHeaders) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }

  var headerRange = sheet.getRange(1, 1, 1, expectedHeaders.length);
  var currentHeaders = headerRange.getValues()[0];
  var needsHeaders = false;
  for (var i = 0; i < expectedHeaders.length; i++) {
    if (String(currentHeaders[i] || '').trim() !== expectedHeaders[i]) {
      needsHeaders = true;
      break;
    }
  }

  if (needsHeaders) {
    headerRange.setValues([expectedHeaders]);
  }

  styleHeaderRow_(sheet, expectedHeaders.length);
  sheet.setFrozenRows(1);

  if (!sheet.getFilter()) {
    sheet.getRange(1, 1, Math.max(sheet.getLastRow(), 1), expectedHeaders.length).createFilter();
  }

  return sheet;
}

function styleHeaderRow_(sheet, colCount) {
  var range = sheet.getRange(1, 1, 1, colCount);
  range
    .setBackground('#0F172A')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold')
    .setFontSize(10)
    .setVerticalAlignment('middle')
    .setWrap(true);
  sheet.setRowHeight(1, 34);
}

function formatApplicationsSheet_(sheet) {
  var colMap = getHeaderColumnMap(sheet);
  var maxRows = Math.max(sheet.getMaxRows() - 1, 200);

  if (colMap['Submission Date']) {
    sheet.getRange(2, colMap['Submission Date'], maxRows, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  }
  if (colMap['Internship Starting Date']) {
    sheet.getRange(2, colMap['Internship Starting Date'], maxRows, 1).setNumberFormat('yyyy-mm-dd');
  }
  if (colMap['Last Updated']) {
    sheet.getRange(2, colMap['Last Updated'], maxRows, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  }
  if (colMap['Payment Date']) {
    sheet.getRange(2, colMap['Payment Date'], maxRows, 1).setNumberFormat('yyyy-mm-dd');
  }
  if (colMap['Internship Fee']) {
    sheet.getRange(2, colMap['Internship Fee'], maxRows, 1).setNumberFormat('₹#,##0.00');
  }
  if (colMap['Amount Received']) {
    sheet.getRange(2, colMap['Amount Received'], maxRows, 1).setNumberFormat('₹#,##0.00');
  }
  if (colMap['Application Email Sent At']) {
    sheet.getRange(2, colMap['Application Email Sent At'], maxRows, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  }
  if (colMap['Payment Confirmation Email Sent At']) {
    sheet.getRange(2, colMap['Payment Confirmation Email Sent At'], maxRows, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  }

  if (colMap['Application Status']) {
    var statusRule = SpreadsheetApp.newDataValidation()
      .requireValueInList([
        AKVORA_CONFIG.STATUSES.NEW,
        AKVORA_CONFIG.STATUSES.UNDER_REVIEW,
        AKVORA_CONFIG.STATUSES.SHORTLISTED,
        AKVORA_CONFIG.STATUSES.PAYMENT_PENDING,
        AKVORA_CONFIG.STATUSES.PAID,
        AKVORA_CONFIG.STATUSES.INTERNSHIP_CONFIRMED,
        AKVORA_CONFIG.STATUSES.REJECTED
      ], true)
      .setAllowInvalid(false)
      .build();
    sheet.getRange(2, colMap['Application Status'], maxRows, 1).setDataValidation(statusRule);
  }

  var widths = {
    'Application ID': 145,
    'Submission Date': 155,
    'Full Name': 180,
    'Phone Number': 130,
    'Email Address': 220,
    'College Name': 260,
    'District': 155,
    'Degree': 110,
    'Department': 220,
    'Internship Domain': 230,
    'Internship Starting Date': 155,
    'Internship Duration': 140,
    'Duration Unit': 110,
    'Privacy Consent': 115,
    'Application Status': 160,
    'Admin Notes': 220,
    'Last Updated': 155,
    'Internship Fee': 130,
    'Amount Received': 135,
    'Payment Date': 125,
    'Payment Method': 140,
    'Transaction Reference ID': 180,
    'Payment Verified By': 155,
    'Application Email Status': 165,
    'Application Email Sent At': 165,
    'Application Email Error': 220,
    'Payment Confirmation Email Status': 210,
    'Payment Confirmation Email Sent At': 210,
    'Payment Confirmation Email Error': 220
  };

  Object.keys(widths).forEach(function (header) {
    if (colMap[header]) {
      sheet.setColumnWidth(colMap[header], widths[header]);
    }
  });
}

function formatCollegesSheet_(sheet) {
  sheet.setColumnWidth(1, 340);
  sheet.setColumnWidth(2, 175);
  sheet.setColumnWidth(3, 210);
  sheet.setColumnWidth(4, 130);

  var activeRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Active', 'Inactive'], true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, 4, Math.max(sheet.getMaxRows() - 1, 200), 1).setDataValidation(activeRule);
}

function formatInternshipDatesSheet_(sheet) {
  var maxRows = Math.max(sheet.getMaxRows() - 1, 100);
  sheet.setColumnWidth(1, 155);
  sheet.setColumnWidth(2, 200);
  sheet.setColumnWidth(3, 130);
  sheet.setColumnWidth(4, 110);

  sheet.getRange(2, 1, maxRows, 1).setNumberFormat('yyyy-mm-dd');
  sheet.getRange(2, 2, maxRows, 1).setNumberFormat('@');
  sheet.getRange(2, 4, maxRows, 1).setNumberFormat('0');

  var boolRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['TRUE', 'FALSE'], true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, 3, maxRows, 1).setDataValidation(boolRule);
}

function formatConfigurationSheet_(sheet) {
  sheet.setColumnWidth(1, 250);
  sheet.setColumnWidth(2, 420);
  sheet.setColumnWidth(3, 380);
}

function formatEmailLogsSheet_(sheet) {
  var maxRows = Math.max(sheet.getMaxRows() - 1, 200);
  sheet.getRange(2, 1, maxRows, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  sheet.setColumnWidth(1, 160);
  sheet.setColumnWidth(2, 150);
  sheet.setColumnWidth(3, 220);
  sheet.setColumnWidth(4, 195);
  sheet.setColumnWidth(5, 290);
  sheet.setColumnWidth(6, 115);
  sheet.setColumnWidth(7, 260);
  sheet.setColumnWidth(8, 100);
}

/**
 * Ensure all expected Configuration keys exist without overwriting existing administrator values.
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet
 */
function ensureConfigurationDefaults_(sheet) {
  var defaultRows = [
    ['Company Name', AKVORA_CONFIG.COMPANY_NAME, 'Organization name used in emails and records'],
    ['Website URL', AKVORA_CONFIG.WEBSITE_URL, 'Official Akvora website URL'],
    ['Email Sender Display Name', AKVORA_CONFIG.EMAIL_SENDER_NAME, 'Sender display name on outgoing emails'],
    ['Public Logo URL', AKVORA_CONFIG.PUBLIC_LOGO_URL, 'Publicly accessible Akvora logo URL for HTML emails'],
    ['Support Email', AKVORA_CONFIG.SUPPORT_EMAIL, 'Reply-to and student support email address'],
    ['Support Phone', AKVORA_CONFIG.SUPPORT_PHONE, 'Support phone numbers displayed in email footer'],
    ['Default Application Status', AKVORA_CONFIG.STATUSES.NEW, 'Initial status assigned to newly submitted applications'],
    ['Default Email Status', AKVORA_CONFIG.EMAIL_STATUSES.PENDING, 'Initial email tracking status before dispatch'],
    ['REMOTE_INTERNSHIP_ONLY', 'TRUE', 'Set TRUE to display the Remote Internship Only notice on the website, or FALSE to hide it'],
    ['REMOTE_INTERNSHIP_LABEL', AKVORA_CONFIG.DEFAULT_REMOTE_LABEL, 'Badge label for the remote internship notice'],
    ['REMOTE_INTERNSHIP_MESSAGE', AKVORA_CONFIG.DEFAULT_REMOTE_MESSAGE, 'Supporting message shown inside the remote internship notice']
  ];

  var existingKeys = {};
  if (sheet.getLastRow() >= 2) {
    var current = sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues();
    for (var i = 0; i < current.length; i++) {
      var k = String(current[i][0] || '').trim();
      if (k) {
        existingKeys[k] = true;
        if (k === 'Default Application Status') {
          var currentStatusVal = String(current[i][1] || '').trim();
          if (isValidEnumValue_(AKVORA_CONFIG.STATUSES, currentStatusVal, '') !== currentStatusVal || !currentStatusVal) {
            sheet.getRange(i + 2, 2).setValue(AKVORA_CONFIG.STATUSES.NEW);
          }
        }
      }
    }
  }

  var missingRows = [];
  for (var j = 0; j < defaultRows.length; j++) {
    if (!existingKeys[defaultRows[j][0]]) {
      missingRows.push(defaultRows[j]);
    }
  }

  if (missingRows.length > 0) {
    var startRow = Math.max(sheet.getLastRow(), 1) + 1;
    sheet.getRange(startRow, 1, missingRows.length, 3).setValues(missingRows);
  }
}

function seedInternshipDatesIfEmpty_(sheet) {
  if (sheet.getLastRow() >= 2) {
    // Repair any Display Label cells that Sheets auto-parsed into Date objects
    var lastRow = sheet.getLastRow();
    var labels = sheet.getRange(2, 2, lastRow - 1, 1).getValues();
    var changed = false;
    for (var i = 0; i < labels.length; i++) {
      if (Object.prototype.toString.call(labels[i][0]) === '[object Date]') {
        labels[i][0] = formatDisplayDateLabel_(normalizeSheetIsoDate_(labels[i][0]));
        changed = true;
      }
    }
    if (changed) {
      sheet.getRange(2, 2, lastRow - 1, 1).setValues(labels);
    }
    return;
  }

  var initialDates = [
    ['2027-01-05', '5 January 2027', 'TRUE', 1],
    ['2027-01-15', '15 January 2027', 'TRUE', 2],
    ['2027-02-01', '1 February 2027', 'TRUE', 3],
    ['2027-02-15', '15 February 2027', 'FALSE', 4]
  ];

  sheet.getRange(2, 1, initialDates.length, 4).setValues(initialDates);
}

function seedCollegesIfEmpty_(sheet) {
  if (sheet.getLastRow() >= 2) return;

  var verifiedColleges = [
    // Hosur / Krishnagiri
    ['Adhiyamaan College of Engineering', 'Hosur / Krishnagiri', 'Kumudepalli, Hosur', 'Active'],
    ['Er. Perumal Manimekalai College of Engineering', 'Hosur / Krishnagiri', 'Koneripalli, Hosur', 'Active'],
    ['Hosur Institute of Technology and Science', 'Hosur / Krishnagiri', 'Mallasandiram, Hosur', 'Active'],
    ['Government Arts and Science College, Hosur', 'Hosur / Krishnagiri', 'Barath Nagar, Hosur', 'Active'],
    ['M.G.R. College', 'Hosur / Krishnagiri', 'Dr. M.G.R. Nagar, Hosur', 'Active'],
    ["St. Joseph's College of Arts and Science for Women", 'Hosur / Krishnagiri', 'Hosur', 'Active'],
    ['Government Arts and Science College, Thally', 'Hosur / Krishnagiri', 'Thally, Hosur Taluk', 'Active'],
    ['Adhiyamaan Polytechnic College', 'Hosur / Krishnagiri', 'Hosur', 'Active'],

    // Krishnagiri
    ['Government College of Engineering, Bargur', 'Krishnagiri', 'Bargur, Krishnagiri', 'Active'],
    ['P.S.V. College of Engineering and Technology', 'Krishnagiri', 'Elathagiri, Krishnagiri', 'Active'],
    ['Government Arts College for Men, Krishnagiri', 'Krishnagiri', 'Krishnagiri', 'Active'],
    ['Annai Sathiya Government Arts College for Women, Krishnagiri', 'Krishnagiri', 'Krishnagiri', 'Active'],
    ['Government Arts and Science College for Women, Bargur', 'Krishnagiri', 'Bargur, Krishnagiri', 'Active'],
    ['Government Polytechnic College, Krishnagiri', 'Krishnagiri', 'Kattinayanapalli, Krishnagiri', 'Active'],
    ['Government Polytechnic College, Uthangarai', 'Krishnagiri', 'Uthangarai, Krishnagiri', 'Active'],

    // Salem
    ['Government College of Engineering, Salem', 'Salem', 'Karuppur, Salem', 'Active'],
    ['Sona College of Technology', 'Salem', 'Salem', 'Active'],
    ['Knowledge Institute of Technology', 'Salem', 'Kakapalayam, Salem', 'Active'],
    ['Annapoorana Engineering College', 'Salem', 'Seeragapadi, Salem', 'Active'],
    ['A.V.S. Engineering College', 'Salem', 'Salem', 'Active'],
    ['AVS College of Technology', 'Salem', 'Attur Main Road, Salem', 'Active'],
    ['Dhirajlal Gandhi College of Technology', 'Salem', 'Omalur, Salem', 'Active'],
    ["Narasu's Sarathy Institute of Technology", 'Salem', 'Poosaripatty, Salem', 'Active'],
    ['Sri Shanmugha College of Engineering and Technology', 'Salem', 'Sankari, Salem', 'Active'],
    ['The Kavery Engineering College', 'Salem', 'Mecheri, Salem', 'Active'],
    ['Salem College of Engineering and Technology', 'Salem', 'Salem', 'Active'],
    ['Government Arts College, Salem', 'Salem', 'Salem', 'Active'],
    ['Government Arts College for Women, Salem', 'Salem', 'Salem', 'Active'],
    ['Arignar Anna Government Arts College, Attur', 'Salem', 'Attur, Salem', 'Active'],
    ['Sri Sarada College for Women, Salem', 'Salem', 'Salem', 'Active'],
    ['AVS College of Arts and Science', 'Salem', 'Salem', 'Active'],
    ['Vysya College', 'Salem', 'Salem', 'Active'],
    ['Government Polytechnic College, Vanavasi', 'Salem', 'Vanavasi, Salem', 'Active'],

    // Dharmapuri
    ['Government College of Engineering, Dharmapuri', 'Dharmapuri', 'Chettikkarai, Dharmapuri', 'Active'],
    ['Jayalakshmi Institute of Technology', 'Dharmapuri', 'Thoppur, Dharmapuri', 'Active'],
    ['Jayam College of Engineering and Technology', 'Dharmapuri', 'Nallanur, Dharmapuri', 'Active'],
    ['Varuvan Vadivelan Institute of Technology', 'Dharmapuri', 'Gundalapatty, Dharmapuri', 'Active'],
    ['Shreenivasa Engineering College', 'Dharmapuri', 'Bommidi, Dharmapuri', 'Active'],
    ['Sapthagiri College of Engineering', 'Dharmapuri', 'Periyanahalli, Dharmapuri', 'Active'],
    ['Government Arts College, Dharmapuri', 'Dharmapuri', 'Dharmapuri', 'Active'],
    ['Government Arts and Science College for Women, Karimangalam', 'Dharmapuri', 'Karimangalam, Dharmapuri', 'Active'],
    ['Government Arts and Science College, Harur', 'Dharmapuri', 'Harur, Dharmapuri', 'Active'],
    ['Government Arts and Science College, Pappireddipatti', 'Dharmapuri', 'Pappireddipatti, Dharmapuri', 'Active'],
    ['Don Bosco College, Dharmapuri', 'Dharmapuri', 'Sogathur, Dharmapuri', 'Active'],
    ['Pee Gee Arts and Science College', 'Dharmapuri', 'Palacode, Dharmapuri', 'Active'],
    ['Government Polytechnic College, Dharmapuri', 'Dharmapuri', 'Boomandahalli, Dharmapuri', 'Active']
  ];

  sheet.getRange(2, 1, verifiedColleges.length, 4).setValues(verifiedColleges);
}
