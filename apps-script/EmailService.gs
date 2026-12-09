/**
 * EmailService.gs — Responsive mobile-first HTML + plain-text emails and Email Logs persistence.
 */

var EMAIL_TYPES = {
  APPLICATION_ACK: 'Application Acknowledgement',
  PAYMENT_CONFIRM: 'Payment Confirmation'
};

/**
 * Send Application Acknowledgement email and record the attempt in Email Logs.
 * @param {Object} appData
 * @param {number=} retryCount
 * @return {{success: boolean, sentAt: string, error: string}}
 */
function sendApplicationAcknowledgementEmail(appData, retryCount) {
  var config = getRuntimeConfiguration();
  var subject = 'Application Received – ' + config.companyName;
  var recipient = String(appData.email || '').trim();
  var attempts = typeof retryCount === 'number' ? retryCount : 0;

  if (!recipient) {
    var missingErr = 'Missing recipient email address.';
    appendEmailLog_(appData.applicationId, '', EMAIL_TYPES.APPLICATION_ACK, subject, AKVORA_CONFIG.EMAIL_STATUSES.FAILED, missingErr, attempts);
    return { success: false, sentAt: '', error: missingErr };
  }

  var startingDisplay = appData.startingDateFormatted || '';
  if (!startingDisplay && appData.startingDate) {
    var isoNorm = normalizeSheetIsoDate_(appData.startingDate);
    startingDisplay = isoNorm ? formatDisplayDateLabel_(isoNorm) : formatReadableDate(appData.startingDate);
  }
  var statusDisplay = appData.applicationStatus || AKVORA_CONFIG.STATUSES.NEW;

  var plainBody = [
    'Dear ' + appData.fullName + ',',
    '',
    'Thank you for applying for an internship with ' + config.companyName + '. We have successfully received your application. Our team will review the details and contact you regarding the next steps.',
    '',
    'Please note that submitting this application does not confirm internship admission or payment.',
    '',
    'Application Summary:',
    '- Application ID: ' + appData.applicationId,
    '- Full Name: ' + appData.fullName,
    '- College Name: ' + appData.collegeName,
    '- Internship Domain: ' + appData.internshipDomain,
    '- Internship Starting Date: ' + (startingDisplay || 'Not specified'),
    '- Internship Duration: ' + appData.internshipDuration,
    '- Current Status: ' + statusDisplay,
    '',
    'Please retain your Application ID (' + appData.applicationId + ') for future communication.',
    '',
    'Visit us: ' + config.websiteUrl,
    'Support: ' + config.supportEmail + ' | ' + config.supportPhone,
    '',
    'Regards,',
    config.companyName
  ].join('\n');

  var detailsRowsHtml = [
    buildEmailDetailRow_('Application ID', escapeHtml(appData.applicationId), true),
    buildEmailDetailRow_('Full Name', escapeHtml(appData.fullName), false),
    buildEmailDetailRow_('College Name', escapeHtml(appData.collegeName), false),
    buildEmailDetailRow_('Internship Domain', escapeHtml(appData.internshipDomain), false),
    buildEmailDetailRow_('Internship Starting Date', escapeHtml(startingDisplay || 'Not specified'), false),
    buildEmailDetailRow_('Internship Duration', escapeHtml(appData.internshipDuration), false),
    buildEmailDetailRow_('Current Status', escapeHtml(statusDisplay), false)
  ].join('');

  var htmlBody = buildBrandedEmailShell_({
    config: config,
    badgeText: 'Application Received',
    badgeBg: '#DBEAFE',
    badgeColor: '#1D4ED8',
    heading: 'We Have Received Your Application',
    greeting: 'Dear ' + escapeHtml(appData.fullName) + ',',
    introParagraphs: [
      'Thank you for applying for an internship with <strong>' + escapeHtml(config.companyName) + '</strong>. We have successfully received your application. Our team will review the details and contact you regarding the next steps.',
      'Please note that submitting this application does not confirm internship admission or payment.'
    ],
    detailsTitle: 'Application Details',
    detailsRowsHtml: detailsRowsHtml,
    noticeText: 'Please retain your Application ID (<strong>' + escapeHtml(appData.applicationId) + '</strong>) for all future communication with our team.',
    ctaLabel: 'Visit Akvora Website',
    ctaUrl: config.websiteUrl
  });

  return dispatchEmailAndLog_({
    applicationId: appData.applicationId,
    recipient: recipient,
    emailType: EMAIL_TYPES.APPLICATION_ACK,
    subject: subject,
    plainBody: plainBody,
    htmlBody: htmlBody,
    config: config,
    retryCount: attempts
  });
}

/**
 * Send Payment Confirmation email (ONLY after manual admin verification sets status to Paid).
 * @param {Object} paymentData
 * @param {number=} retryCount
 * @return {{success: boolean, sentAt: string, error: string}}
 */
function sendPaymentConfirmationEmail(paymentData, retryCount) {
  var config = getRuntimeConfiguration();
  var subject = 'Payment Confirmed – ' + config.companyName;
  var recipient = String(paymentData.email || '').trim();
  var attempts = typeof retryCount === 'number' ? retryCount : 0;

  if (!recipient) {
    var missingErr = 'Missing recipient email address.';
    appendEmailLog_(paymentData.applicationId, '', EMAIL_TYPES.PAYMENT_CONFIRM, subject, AKVORA_CONFIG.EMAIL_STATUSES.FAILED, missingErr, attempts);
    return { success: false, sentAt: '', error: missingErr };
  }

  var formattedAmount = formatCurrencyDisplay(paymentData.amountReceived);
  var formattedPaymentDate = paymentData.paymentDate ? formatReadableDate(paymentData.paymentDate) : '';
  var paymentMethod = normalizeWhitespace(paymentData.paymentMethod);
  var txRef = normalizeWhitespace(paymentData.transactionReferenceId);

  var plainLines = [
    'Dear ' + paymentData.fullName + ',',
    '',
    'We are pleased to confirm that your internship payment has been verified by ' + config.companyName + '. Thank you for completing the payment process.',
    '',
    'Please retain your application ID for future communication.',
    '',
    'Payment & Application Summary:',
    '- Application ID: ' + paymentData.applicationId,
    '- Applicant Name: ' + paymentData.fullName,
    '- Internship Domain: ' + paymentData.internshipDomain,
    '- Internship Duration: ' + paymentData.internshipDuration
  ];

  if (formattedAmount) plainLines.push('- Verified Amount Received: ' + formattedAmount);
  if (formattedPaymentDate) plainLines.push('- Payment Date: ' + formattedPaymentDate);
  if (paymentMethod) plainLines.push('- Payment Method: ' + paymentMethod);
  if (txRef) plainLines.push('- Transaction Reference: ' + txRef);

  plainLines.push(
    '',
    'Note: This message confirms receipt and verification of your internship payment. Final internship onboarding and schedule confirmation will be shared separately by the Akvora team.',
    '',
    'Visit us: ' + config.websiteUrl,
    'Support: ' + config.supportEmail + ' | ' + config.supportPhone,
    '',
    'Regards,',
    config.companyName
  );

  var detailsRows = [
    buildEmailDetailRow_('Application ID', escapeHtml(paymentData.applicationId), true),
    buildEmailDetailRow_('Applicant Name', escapeHtml(paymentData.fullName), false),
    buildEmailDetailRow_('Internship Domain', escapeHtml(paymentData.internshipDomain), false),
    buildEmailDetailRow_('Internship Duration', escapeHtml(paymentData.internshipDuration), false)
  ];

  if (formattedAmount) {
    detailsRows.push(buildEmailDetailRow_('Verified Amount Received', escapeHtml(formattedAmount), true));
  }
  if (formattedPaymentDate) {
    detailsRows.push(buildEmailDetailRow_('Payment Date', escapeHtml(formattedPaymentDate), false));
  }
  if (paymentMethod) {
    detailsRows.push(buildEmailDetailRow_('Payment Method', escapeHtml(paymentMethod), false));
  }
  if (txRef) {
    detailsRows.push(buildEmailDetailRow_('Transaction Reference ID', escapeHtml(txRef), true));
  }

  var htmlBody = buildBrandedEmailShell_({
    config: config,
    badgeText: 'Payment Verified',
    badgeBg: '#CCFBF1',
    badgeColor: '#0F766E',
    heading: 'Internship Payment Confirmed',
    greeting: 'Dear ' + escapeHtml(paymentData.fullName) + ',',
    introParagraphs: [
      'We are pleased to confirm that your internship payment has been verified by <strong>' + escapeHtml(config.companyName) + '</strong>. Thank you for completing the payment process.',
      'Please retain your application ID for future communication.'
    ],
    detailsTitle: 'Verified Payment Details',
    detailsRowsHtml: detailsRows.join(''),
    noticeText: 'This confirmation verifies that your payment was received. Final internship onboarding and joining confirmation will be communicated separately by our team.',
    ctaLabel: 'Visit Akvora Website',
    ctaUrl: config.websiteUrl
  });

  return dispatchEmailAndLog_({
    applicationId: paymentData.applicationId,
    recipient: recipient,
    emailType: EMAIL_TYPES.PAYMENT_CONFIRM,
    subject: subject,
    plainBody: plainLines.join('\n'),
    htmlBody: htmlBody,
    config: config,
    retryCount: attempts
  });
}

function dispatchEmailAndLog_(opts) {
  try {
    MailApp.sendEmail({
      to: opts.recipient,
      subject: opts.subject,
      body: opts.plainBody,
      htmlBody: opts.htmlBody,
      name: opts.config.emailSenderDisplayName || AKVORA_CONFIG.EMAIL_SENDER_NAME,
      replyTo: opts.config.supportEmail || AKVORA_CONFIG.SUPPORT_EMAIL
    });

    var sentAt = formatTimestampIST();
    appendEmailLog_(
      opts.applicationId,
      opts.recipient,
      opts.emailType,
      opts.subject,
      AKVORA_CONFIG.EMAIL_STATUSES.SENT,
      '',
      opts.retryCount
    );

    return {
      success: true,
      sentAt: sentAt,
      error: ''
    };
  } catch (err) {
    var errMsg = err && err.message ? err.message : 'Email dispatch failed';
    Logger.log('Email send failure [' + opts.applicationId + ' / ' + maskEmailForLog(opts.recipient) + ']: ' + errMsg);
    appendEmailLog_(
      opts.applicationId,
      opts.recipient,
      opts.emailType,
      opts.subject,
      AKVORA_CONFIG.EMAIL_STATUSES.FAILED,
      errMsg,
      opts.retryCount
    );

    return {
      success: false,
      sentAt: '',
      error: errMsg
    };
  }
}

function appendEmailLog_(applicationId, recipientEmail, emailType, subject, status, errorMsg, retryCount) {
  try {
    var ss = getInternshipSpreadsheet();
    var sheet = ss.getSheetByName(AKVORA_CONFIG.SHEETS.EMAIL_LOGS);
    if (!sheet) return;

    sheet.appendRow([
      formatTimestampIST(),
      applicationId || '',
      recipientEmail || '',
      emailType || '',
      subject || '',
      status || '',
      sanitizeForSheet(errorMsg || ''),
      typeof retryCount === 'number' ? retryCount : 0
    ]);
  } catch (logErr) {
    Logger.log('appendEmailLog_ warning: ' + logErr.message);
  }
}

/**
 * Build a responsive table row that displays side-by-side on desktop and stacks cleanly on narrow mobile screens.
 */
function buildEmailDetailRow_(label, escapedValue, useMonospace) {
  var valueFont = useMonospace
    ? 'font-family:Consolas,Monaco,monospace;font-weight:700;color:#0F172A;'
    : 'font-weight:600;color:#0F172A;';
  return (
    '<tr>' +
    '<td class="detail-label" width="38%" style="padding:11px 14px;border-bottom:1px solid #E2E8F0;font-size:14px;line-height:1.45;color:#475569;width:38%;vertical-align:top;">' +
    escapeHtml(label) +
    '</td>' +
    '<td class="detail-value" width="62%" style="padding:11px 14px;border-bottom:1px solid #E2E8F0;font-size:15px;line-height:1.45;' + valueFont + 'width:62%;vertical-align:top;word-break:break-word;overflow-wrap:anywhere;">' +
    escapedValue +
    '</td>' +
    '</tr>'
  );
}

/**
 * Responsive Gmail-friendly email shell:
 * - Desktop: centered container up to 660px with comfortable 28px padding.
 * - Mobile (<= 620px): ~96% viewport width with compact 18px internal padding, 25px H1,
 *   16px readable body copy, and stacked label/value detail rows so text never cramps or clips.
 */
function buildBrandedEmailShell_(params) {
  var config = params.config;
  var introHtml = params.introParagraphs
    .map(function (p) {
      return '<p class="body-copy" style="margin:0 0 14px 0;font-size:16px;line-height:1.6;color:#334155;">' + p + '</p>';
    })
    .join('');

  return (
    '<!DOCTYPE html>' +
    '<html lang="en">' +
    '<head>' +
    '<meta charset="UTF-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1.0">' +
    '<meta name="x-apple-disable-message-reformatting">' +
    '<style type="text/css">' +
    'body,table,td,a{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;}' +
    'table,td{mso-table-lspace:0pt;mso-table-rspace:0pt;border-collapse:collapse;}' +
    'img{-ms-interpolation-mode:bicubic;border:0;outline:none;text-decoration:none;}' +
    '@media only screen and (max-width:620px){' +
    '.email-outer{padding:10px 8px !important;}' +
    '.email-card{width:100% !important;max-width:100% !important;border-radius:12px !important;}' +
    '.email-header{padding:16px 18px !important;}' +
    '.email-body{padding:22px 18px !important;}' +
    '.email-footer{padding:16px 18px !important;}' +
    '.brand-stack{display:block !important;width:100% !important;text-align:left !important;}' +
    '.badge-wrap{display:block !important;width:100% !important;text-align:left !important;padding-top:10px !important;}' +
    '.email-h1{font-size:25px !important;line-height:1.25 !important;}' +
    '.details-heading{font-size:17px !important;}' +
    '.body-copy{font-size:16px !important;line-height:1.6 !important;}' +
    '.detail-label{display:block !important;width:100% !important;padding:10px 14px 2px 14px !important;border-bottom:none !important;font-size:12px !important;font-weight:700 !important;text-transform:uppercase !important;letter-spacing:0.04em !important;color:#64748B !important;}' +
    '.detail-value{display:block !important;width:100% !important;padding:2px 14px 12px 14px !important;border-bottom:1px solid #E2E8F0 !important;font-size:15px !important;line-height:1.45 !important;}' +
    '.cta-button{display:block !important;width:100% !important;box-sizing:border-box !important;text-align:center !important;}' +
    '}' +
    '</style>' +
    '</head>' +
    '<body style="margin:0;padding:0;width:100% !important;background-color:#F1F5F9;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#0F172A;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background-color:#F1F5F9;">' +
    '<tr><td class="email-outer" align="center" style="padding:20px 10px;">' +
    '<!--[if mso]><table role="presentation" align="center" width="660" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->' +
    '<table role="presentation" class="email-card" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:660px;margin:0 auto;background-color:#FFFFFF;border-radius:14px;overflow:hidden;border:1px solid #E2E8F0;">' +
    // Top Brand Header
    '<tr><td class="email-header" style="background-color:#0F172A;padding:20px 26px;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' +
    '<td class="brand-stack" style="vertical-align:middle;">' +
    '<img src="' + escapeHtml(config.publicLogoUrl) + '" alt="' + escapeHtml(config.companyName) + '" width="36" height="36" style="display:inline-block;vertical-align:middle;border-radius:6px;margin-right:10px;" />' +
    '<span style="font-size:18px;font-weight:700;color:#FFFFFF;vertical-align:middle;">' + escapeHtml(config.companyName) + '</span>' +
    '</td>' +
    '<td class="badge-wrap" align="right" style="vertical-align:middle;">' +
    '<span style="display:inline-block;background-color:' + params.badgeBg + ';color:' + params.badgeColor + ';font-size:11px;font-weight:700;padding:5px 12px;border-radius:999px;white-space:nowrap;">' +
    escapeHtml(params.badgeText) +
    '</span>' +
    '</td>' +
    '</tr></table>' +
    '</td></tr>' +
    // Body Content
    '<tr><td class="email-body" style="padding:28px 26px;">' +
    '<h1 class="email-h1" style="margin:0 0 16px 0;font-size:26px;line-height:1.25;font-weight:700;color:#0F172A;">' + escapeHtml(params.heading) + '</h1>' +
    '<p class="body-copy" style="margin:0 0 12px 0;font-size:16px;font-weight:600;line-height:1.5;color:#0F172A;">' + params.greeting + '</p>' +
    introHtml +
    // Responsive Details Panel
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;margin:20px 0;background-color:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;overflow:hidden;">' +
    '<tr><td colspan="2" class="details-heading" style="background-color:#EFF6FF;padding:12px 14px;border-bottom:1px solid #DBEAFE;font-size:18px;font-weight:700;color:#1D4ED8;">' +
    escapeHtml(params.detailsTitle) +
    '</td></tr>' +
    params.detailsRowsHtml +
    '</table>' +
    // Disclaimer / Notice Box
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;margin:18px 0 24px 0;background-color:#F8FAFC;border-left:4px solid #1D4ED8;border-radius:6px;">' +
    '<tr><td style="padding:13px 15px;font-size:14px;line-height:1.55;color:#334155;">' +
    params.noticeText +
    '</td></tr></table>' +
    // CTA Button
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="left">' +
    '<a class="cta-button" href="' + escapeHtml(params.ctaUrl) + '" target="_blank" style="display:inline-block;padding:13px 26px;background-color:#1D4ED8;font-size:15px;font-weight:600;color:#FFFFFF;text-decoration:none;border-radius:999px;">' +
    escapeHtml(params.ctaLabel) +
    '</a></td></tr></table>' +
    '</td></tr>' +
    // Footer
    '<tr><td class="email-footer" style="background-color:#F8FAFC;padding:18px 26px;border-top:1px solid #E2E8F0;font-size:13px;line-height:1.6;color:#64748B;">' +
    '<strong style="color:#0F172A;">' + escapeHtml(config.companyName) + '</strong><br>' +
    'Hosur, Tamil Nadu &bull; <a href="' + escapeHtml(config.websiteUrl) + '" style="color:#1D4ED8;text-decoration:none;">' + escapeHtml(config.websiteUrl) + '</a><br>' +
    'Email: <a href="mailto:' + escapeHtml(config.supportEmail) + '" style="color:#1D4ED8;text-decoration:none;">' + escapeHtml(config.supportEmail) + '</a><br>' +
    'Phone: ' + escapeHtml(config.supportPhone) +
    '</td></tr>' +
    '</table>' +
    '<!--[if mso]></td></tr></table><![endif]-->' +
    '</td></tr></table>' +
    '</body></html>'
  );
}
