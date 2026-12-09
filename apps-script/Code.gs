/**
 * Code.gs — Public Web App entry points (doGet & doPost) and safe request routing.
 *
 * Security notes:
 * - Never exposes Applications, Email Logs, or internal Configuration via doGet.
 * - Exposes ONLY:
 *     ?action=colleges
 *     ?action=internshipDates
 *     ?action=publicConfig
 * - Never exposes spreadsheet IDs, stack traces, or internal script details in responses.
 */

/**
 * Handle public GET requests.
 * @param {GoogleAppsScript.Events.DoGet} e
 * @return {GoogleAppsScript.Content.TextOutput}
 */
function doGet(e) {
  try {
    var action = e && e.parameter && e.parameter.action
      ? String(e.parameter.action).trim().toLowerCase()
      : '';

    if (action === 'colleges') {
      return buildJsonResponse(getActiveCollegesResponse());
    }

    if (action === 'internshipdates') {
      return buildJsonResponse(getActiveInternshipDatesResponse());
    }

    if (action === 'publicconfig') {
      return buildJsonResponse(getPublicConfigurationResponse());
    }

    return buildJsonResponse({
      success: false,
      message: 'Invalid or unsupported request action.'
    });
  } catch (err) {
    Logger.log('doGet error: ' + err.message);
    return buildJsonResponse({
      success: false,
      message: 'Unable to retrieve requested data right now.'
    });
  }
}

/**
 * Handle public POST requests from the Akvora Internship Application form.
 * Reads JSON body from `e.postData.contents` (sent with Content-Type: text/plain;charset=utf-8).
 * @param {GoogleAppsScript.Events.DoPost} e
 * @return {GoogleAppsScript.Content.TextOutput}
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return buildJsonResponse({
        success: false,
        message: 'Empty application submission payload.'
      });
    }

    var rawText = String(e.postData.contents || '');
    if (rawText.length > 20000) {
      return buildJsonResponse({
        success: false,
        message: 'Application payload exceeds allowed size.'
      });
    }

    var parsedPayload = null;
    try {
      parsedPayload = JSON.parse(rawText);
    } catch (parseErr) {
      return buildJsonResponse({
        success: false,
        message: 'Malformed JSON payload.'
      });
    }

    var result = processApplicationSubmission(parsedPayload);
    return buildJsonResponse(result);
  } catch (err) {
    Logger.log('doPost error: ' + err.message);
    return buildJsonResponse({
      success: false,
      message: 'Unable to process your application right now. Please try again shortly.'
    });
  }
}
