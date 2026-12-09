/**
 * InternshipDateService.gs — Dynamic active internship starting dates from the Internship Dates sheet.
 */

/**
 * Convert a sheet date cell (Date object or YYYY-MM-DD string) to YYYY-MM-DD in Asia/Kolkata.
 * @param {*} rawCellValue
 * @return {string}
 */
function normalizeSheetIsoDate_(rawCellValue) {
  if (!rawCellValue) return '';

  if (Object.prototype.toString.call(rawCellValue) === '[object Date]') {
    if (isNaN(rawCellValue.getTime())) return '';
    return Utilities.formatDate(rawCellValue, AKVORA_CONFIG.TIMEZONE, 'yyyy-MM-dd');
  }

  var str = normalizeWhitespace(rawCellValue);
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return str;
  }

  var parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    return Utilities.formatDate(parsed, AKVORA_CONFIG.TIMEZONE, 'yyyy-MM-dd');
  }

  return '';
}

/**
 * Format an ISO YYYY-MM-DD date cleanly without zero-padding the day (e.g., "5 January 2027").
 * @param {string} isoDate
 * @return {string}
 */
function formatDisplayDateLabel_(isoDate) {
  var match = String(isoDate || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return String(isoDate || '');
  var months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  var year = Number(match[1]);
  var monthIdx = Number(match[2]) - 1;
  var day = Number(match[3]);
  if (monthIdx < 0 || monthIdx > 11 || day < 1 || day > 31) return isoDate;
  return day + ' ' + months[monthIdx] + ' ' + year;
}

/**
 * Retrieve all active internship starting dates from the Internship Dates sheet,
 * sorted by Sort Order ascending, then chronologically by Starting Date.
 * @return {{success: boolean, dates: Array<{date: string, label: string}>}}
 */
function getActiveInternshipDatesResponse() {
  var ss = getInternshipSpreadsheet();
  var sheet = ss.getSheetByName(AKVORA_CONFIG.SHEETS.INTERNSHIP_DATES);

  if (!sheet || sheet.getLastRow() < 2) {
    return {
      success: true,
      dates: []
    };
  }

  var colMap = getHeaderColumnMap(sheet);
  var dateCol = colMap['Starting Date'] || 1;
  var labelCol = colMap['Display Label'] || 2;
  var activeCol = colMap['Active Status'] || 3;
  var sortCol = colMap['Sort Order'] || 4;

  var values = sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).getValues();
  var entries = [];

  for (var i = 0; i < values.length; i++) {
    var row = values[i];
    var activeVal = row[activeCol - 1];
    if (!isActiveFlag(activeVal)) {
      continue;
    }

    var isoDate = normalizeSheetIsoDate_(row[dateCol - 1]);
    if (!isoDate) {
      continue;
    }

    var rawLabel = row[labelCol - 1];
    var customLabel = '';
    if (Object.prototype.toString.call(rawLabel) === '[object Date]') {
      var labelIso = normalizeSheetIsoDate_(rawLabel);
      customLabel = labelIso ? formatDisplayDateLabel_(labelIso) : '';
    } else {
      customLabel = normalizeWhitespace(rawLabel);
    }
    var label = customLabel || formatDisplayDateLabel_(isoDate);

    var rawOrder = row[sortCol - 1];
    var sortOrder = rawOrder !== '' && rawOrder !== null && !isNaN(Number(rawOrder))
      ? Number(rawOrder)
      : Number.MAX_SAFE_INTEGER;

    entries.push({
      date: isoDate,
      label: label,
      sortOrder: sortOrder
    });
  }

  entries.sort(function (a, b) {
    if (a.sortOrder !== b.sortOrder) {
      return a.sortOrder - b.sortOrder;
    }
    return a.date < b.date ? -1 : a.date > b.date ? 1 : 0;
  });

  var publicDates = entries.map(function (item) {
    return {
      date: item.date,
      label: item.label
    };
  });

  return {
    success: true,
    dates: publicDates
  };
}

/**
 * Look up an active starting date entry from the Internship Dates sheet.
 * @param {string} isoDate
 * @return {{sheetConfigured: boolean, activeCount: number, matched: {date: string, label: string}|null}}
 */
function lookupActiveInternshipDate_(isoDate) {
  var ss = getInternshipSpreadsheet();
  var sheet = ss.getSheetByName(AKVORA_CONFIG.SHEETS.INTERNSHIP_DATES);
  if (!sheet) {
    return { sheetConfigured: false, activeCount: 0, matched: null };
  }

  var res = getActiveInternshipDatesResponse();
  var list = res.dates || [];
  var target = String(isoDate || '').trim();
  for (var i = 0; i < list.length; i++) {
    if (list[i].date === target) {
      return { sheetConfigured: true, activeCount: list.length, matched: list[i] };
    }
  }
  return { sheetConfigured: true, activeCount: list.length, matched: null };
}
