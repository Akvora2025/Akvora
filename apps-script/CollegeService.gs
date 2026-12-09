/**
 * CollegeService.gs — Dynamic active college directory retrieval from the Colleges sheet.
 * Exposes ONLY public active college records; never exposes applicant or admin data.
 */

/**
 * Retrieve all active colleges from the Colleges sheet.
 * @return {{success: boolean, colleges: Array<Object>}}
 */
function getActiveCollegesResponse() {
  var ss = getInternshipSpreadsheet();
  var sheet = ss.getSheetByName(AKVORA_CONFIG.SHEETS.COLLEGES);

  if (!sheet || sheet.getLastRow() < 2) {
    return {
      success: true,
      colleges: []
    };
  }

  var colMap = getHeaderColumnMap(sheet);
  var nameCol = colMap['College Name'] || 1;
  var districtCol = colMap['District'] || 2;
  var locationCol = colMap['Location'] || 3;
  var statusCol = colMap['Active Status'] || 4;

  var lastCol = sheet.getLastColumn();
  var values = sheet.getRange(2, 1, sheet.getLastRow() - 1, lastCol).getValues();
  var colleges = [];

  for (var i = 0; i < values.length; i++) {
    var row = values[i];
    var collegeName = normalizeWhitespace(row[nameCol - 1]);
    var activeRaw = row[statusCol - 1];

    if (!collegeName || !isActiveFlag(activeRaw)) {
      continue;
    }

    var district = normalizeWhitespace(row[districtCol - 1]);
    var location = normalizeWhitespace(row[locationCol - 1]);

    colleges.push({
      name: collegeName,
      collegeName: collegeName,
      district: district,
      location: location,
      active: true,
      activeStatus: true
    });
  }

  return {
    success: true,
    colleges: colleges
  };
}

/**
 * Look up a college's district from the Colleges sheet when not explicitly supplied.
 * @param {string} collegeName
 * @return {string}
 */
function lookupCollegeDistrict(collegeName) {
  var target = normalizeWhitespace(collegeName).toLowerCase();
  if (!target) return '';

  try {
    var ss = getInternshipSpreadsheet();
    var sheet = ss.getSheetByName(AKVORA_CONFIG.SHEETS.COLLEGES);
    if (!sheet || sheet.getLastRow() < 2) return '';

    var colMap = getHeaderColumnMap(sheet);
    var nameCol = colMap['College Name'] || 1;
    var districtCol = colMap['District'] || 2;
    var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).getValues();

    for (var i = 0; i < rows.length; i++) {
      var candidate = normalizeWhitespace(rows[i][nameCol - 1]).toLowerCase();
      if (candidate === target) {
        return normalizeWhitespace(rows[i][districtCol - 1]);
      }
    }
  } catch (err) {
    Logger.log('lookupCollegeDistrict warning: ' + err.message);
  }

  return '';
}
