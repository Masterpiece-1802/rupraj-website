/**
 * Rupraj Website Form Backend (Google Sheets + Gmail)
 * Zero paid services required. Deploy as a Google Apps Script Web App.
 *
 * Run setup() once from the editor to create both tabs and header rows.
 */

var NOTIFY_EMAIL = 'ruprajtech@gmail.com';
/*
 * If you created this script manually at script.google.com (not from inside a Sheet),
 * paste your Google Sheet ID between the single quotes below.
 * Example URL: https://docs.google.com/spreadsheets/d/THIS_PART_IS_THE_ID/edit
 */
var SPREADSHEET_ID = '';
var PROJECT_TAB = 'Project inquiries';
var CAREER_TAB = 'Careers';

var PROJECT_HEADERS = [
  'Timestamp',
  'Name',
  'Email',
  'Phone',
  'Organisation',
  'Service',
  'Budget range',
  'Features',
  'Estimated launch',
  'Reference websites',
  'Message',
  'Consent',
  'Source page',
];

var CAREER_HEADERS = [
  'Timestamp',
  'Name',
  'Email',
  'Phone',
  'Age',
  'Qualification',
  'City',
  'State',
  'Country',
  'Engagement type',
  'Skills',
  'Portfolio link',
  'Availability',
  'Message',
  'Consent',
  'Source page',
];

function getSpreadsheet_() {
  var id = String(SPREADSHEET_ID || '').trim();
  if (id) {
    return SpreadsheetApp.openById(id);
  }
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) {
    return active;
  }
  throw new Error('Missing SPREADSHEET_ID. Paste your Google Sheet ID into SPREADSHEET_ID at the top of Code.gs.');
}

function setup() {
  var ss = getSpreadsheet_();
  ensureSheetWithHeaders_(ss, PROJECT_TAB, PROJECT_HEADERS);
  ensureSheetWithHeaders_(ss, CAREER_TAB, CAREER_HEADERS);
}

function ensureSheetWithHeaders_(ss, tabName, headers) {
  var sheet = ss.getSheetByName(tabName);
  if (!sheet) {
    sheet = ss.insertSheet(tabName);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function sanitiseCell_(value) {
  var str = value === null || value === undefined ? '' : String(value).trim();
  if (/^[=+\-@]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function escapeHtml_(value) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function joinMulti_(params, key) {
  if (!params || !params[key]) return '';
  if (Array.isArray(params[key])) {
    return params[key]
      .map(function (v) { return String(v).trim(); })
      .filter(Boolean)
      .join(', ');
  }
  return String(params[key]).trim();
}

function buildHtmlResponse_(status, formType, heading, message) {
  var safeStatus = status === 'success' ? 'success' : 'error';
  var safeForm = formType === 'career' ? 'career' : 'project';
  var html =
    '<!doctype html>' +
    '<html lang="en-IN">' +
    '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + escapeHtml_(heading) + ' — Rupraj</title>' +
    '<style>' +
    'body{margin:0;padding:32px 20px;background:#F4EFE6;color:#101010;font-family:system-ui,-apple-system,sans-serif;line-height:1.6;}' +
    '.box{max-width:520px;margin:40px auto;background:#FAF7F1;border:1px solid rgba(16,16,16,0.18);padding:28px;border-radius:2px;}' +
    'h1{margin:0 0 12px;font-family:Georgia,serif;font-weight:400;font-size:32px;}' +
    'a{display:inline-block;margin-top:18px;padding:10px 20px;border-radius:999px;background:#B92B13;color:#FAF7F1;text-decoration:none;font-weight:600;font-size:14px;}' +
    '</style>' +
    '</head>' +
    '<body><div class="box">' +
    '<h1>' + escapeHtml_(heading) + '</h1>' +
    '<p>' + escapeHtml_(message) + '</p>' +
    '<a href="https://rupraj.co.in/">Return to rupraj.co.in</a>' +
    '</div>' +
    '<script>' +
    'try {' +
    '  var msg = { type: "rupraj-form", status: "' + safeStatus + '", form: "' + safeForm + '" };' +
    '  if (window.top && window.top !== window) { window.top.postMessage(msg, "*"); }' +
    '  if (window.parent && window.parent !== window && window.parent !== window.top) { window.parent.postMessage(msg, "*"); }' +
    '} catch (err) {}' +
    '</script>' +
    '</body></html>';

  return HtmlService.createHtmlOutput(html)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function buildEmailTable_(pairs) {
  var rows = pairs
    .map(function (p) {
      return (
        '<tr>' +
        '<td style="padding:8px 12px;border-bottom:1px solid #e6dfd2;font-weight:600;width:180px;vertical-align:top;color:#101010;">' +
        escapeHtml_(p[0]) +
        '</td>' +
        '<td style="padding:8px 12px;border-bottom:1px solid #e6dfd2;white-space:pre-wrap;color:#2a2926;">' +
        escapeHtml_(p[1] || '—') +
        '</td>' +
        '</tr>'
      );
    })
    .join('');

  return (
    '<div style="font-family:system-ui,-apple-system,sans-serif;background:#F4EFE6;padding:24px;">' +
    '<div style="max-width:640px;margin:0 auto;background:#FAF7F1;border:1px solid #d9d0c0;padding:24px;">' +
    '<table style="width:100%;border-collapse:collapse;font-size:14px;">' +
    rows +
    '</table>' +
    '</div></div>'
  );
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  var locked = false;
  var formType = 'project';

  try {
    locked = lock.tryLock(10000);
    if (!locked) {
      return buildHtmlResponse_(
        'error',
        formType,
        'Please try again',
        'The inbox is busy for a moment. Please submit again or email ruprajtech@gmail.com.'
      );
    }

    var p = (e && e.parameter) || {};
    var ps = (e && e.parameters) || {};
    formType = String(p.form_type || 'project').trim().toLowerCase() === 'career' ? 'career' : 'project';

    // Honeypot check: quietly return success without storing or sending email
    if (String(p._gotcha || '').trim() !== '') {
      var okMsg =
        formType === 'career'
          ? 'Thanks for sharing. I’ll keep your details on file and reach out when there’s a fit.'
          : 'Got it. I’ll reply from ruprajtech@gmail.com within 2 working days.';
      return buildHtmlResponse_('success', formType, 'Received', okMsg);
    }

    var timestamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm:ss z');
    var ss = getSpreadsheet_();

    if (formType === 'career') {
      var cSheet = ensureSheetWithHeaders_(ss, CAREER_TAB, CAREER_HEADERS);
      var cName = String(p.name || '').trim();
      var cEmail = String(p.email || '').trim();
      var cSkills = joinMulti_(ps, 'skills');

      var cRow = [
        timestamp,
        sanitiseCell_(cName),
        sanitiseCell_(cEmail),
        sanitiseCell_(p.phone),
        sanitiseCell_(p.age),
        sanitiseCell_(p.qualification),
        sanitiseCell_(p.city),
        sanitiseCell_(p.state),
        sanitiseCell_(p.country),
        sanitiseCell_(p.engagement),
        sanitiseCell_(cSkills),
        sanitiseCell_(p.portfolio),
        sanitiseCell_(p.availability),
        sanitiseCell_(p.message),
        sanitiseCell_(p.consent || 'Yes'),
        sanitiseCell_(p.source_page || '/careers/'),
      ];
      cSheet.appendRow(cRow);

      var cPairs = CAREER_HEADERS.map(function (h, i) { return [h, cRow[i]]; });
      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        replyTo: cEmail || NOTIFY_EMAIL,
        subject: '[Careers] New application — ' + (cName || 'Unnamed'),
        htmlBody: buildEmailTable_(cPairs),
      });

      if (cEmail && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cEmail)) {
        MailApp.sendEmail({
          to: cEmail,
          replyTo: NOTIFY_EMAIL,
          subject: 'Thanks for sharing — Rupraj',
          body: 'Thanks for sharing. I’ll keep your details on file and reach out when there’s a fit.\n\n— Rupraj\nhttps://rupraj.co.in',
        });
      }

      return buildHtmlResponse_(
        'success',
        'career',
        'Thanks for sharing.',
        'Thanks for sharing. I’ll keep your details on file and reach out when there’s a fit.'
      );
    }

    // Default route: Project enquiry
    var pSheet = ensureSheetWithHeaders_(ss, PROJECT_TAB, PROJECT_HEADERS);
    var pName = String(p.name || '').trim();
    var pEmail = String(p.email || '').trim();
    var pFeatures = joinMulti_(ps, 'features');

    var pRow = [
      timestamp,
      sanitiseCell_(pName),
      sanitiseCell_(pEmail),
      sanitiseCell_(p.phone),
      sanitiseCell_(p.organisation),
      sanitiseCell_(p.service),
      sanitiseCell_(p.budget_range),
      sanitiseCell_(pFeatures),
      sanitiseCell_(p.launch_date),
      sanitiseCell_(p.reference_urls),
      sanitiseCell_(p.message),
      sanitiseCell_(p.consent || 'Yes'),
      sanitiseCell_(p.source_page || '/contact/'),
    ];
    pSheet.appendRow(pRow);

    var pPairs = PROJECT_HEADERS.map(function (h, i) { return [h, pRow[i]]; });
    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      replyTo: pEmail || NOTIFY_EMAIL,
      subject: '[Project] New enquiry — ' + (pName || 'Unnamed'),
      htmlBody: buildEmailTable_(pPairs),
    });

    if (pEmail && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(pEmail)) {
      MailApp.sendEmail({
        to: pEmail,
        replyTo: NOTIFY_EMAIL,
        subject: 'Received your note — Rupraj',
        body: 'Thanks for writing. I’ve received your note and will reply from ruprajtech@gmail.com within 2 working days.\n\n— Rupraj\nhttps://rupraj.co.in',
      });
    }

    return buildHtmlResponse_(
      'success',
      'project',
      'Got it.',
      'Got it. I’ll reply from ruprajtech@gmail.com within 2 working days.'
    );
  } catch (err) {
    return buildHtmlResponse_(
      'error',
      formType,
      'Submission failed',
      'Could not record your message right now. Please write directly to ruprajtech@gmail.com.'
    );
  } finally {
    if (locked) {
      lock.releaseLock();
    }
  }
}

function doGet() {
  return HtmlService.createHtmlOutput('Rupraj form endpoint is active.');
}
