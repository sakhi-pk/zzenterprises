/**
 * ZZ Enterprises Lead Log: receives website form leads and adds them to the "Leads" tab.
 * Paste into the Lead Log sheet: Extensions > Apps Script, replace everything, Save,
 * then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 * Copy the Web app URL and paste it into CONFIG.leadSheetUrl in index.html.
 */
const AREAS = {
  "Park View City": "Park View City",
  "DHA Margalla Enclave": "Margalla Enclave",
  "Bahria Enclave": "Bahria Enclave"
};
const KEYWORDS = ["PARKVIEW", "MARGALLA", "BAHRIA"];
const PLATFORMS = ["Facebook", "Instagram", "TikTok", "YouTube", "LinkedIn", "Pinterest", "Website", "Google", "Referral", "Other"];

// Text only: stops anything typed into the form from running as a formula.
function clean_(v, max) {
  const s = String(v || "").trim().slice(0, max || 200);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (!p.name || !p.phone) return ContentService.createTextOutput("missing");

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.getActive().getSheetByName("Leads");
    const area = AREAS[p.area] || "Other";
    const notes = [
      p.purpose ? "Purpose: " + p.purpose : "",
      p.size ? "Size: " + p.size : "",
      area === "Other" && p.area ? "Area: " + p.area : "",
      p.message ? "Message: " + p.message : ""
    ].filter(String).join(" | ");

    sheet.appendRow([
      new Date(),                                            // Date
      clean_(p.name, 80),                                    // Name
      "'" + String(p.phone).replace(/[^\d+ ()-]/g, "").slice(0, 25), // WhatsApp number (kept as text)
      area,                                                  // Area
      KEYWORDS.indexOf(p.keyword) > -1 ? p.keyword : "None", // Keyword used
      PLATFORMS.indexOf(p.platform) > -1 ? p.platform : "Website", // Came from
      "Website form (" + clean_(p.ref, 30) + ")",            // Which post or video
      clean_(p.property, 40),                                // Looking for
      clean_(p.budget, 60),                                  // Budget range
      "New",                                                 // Status
      "Reply on WhatsApp",                                   // Next step
      "",                                                    // Follow-up date
      clean_(notes, 700)                                     // Notes
    ]);
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput("ok");
}
