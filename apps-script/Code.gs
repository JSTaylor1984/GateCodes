const REPORT_RECIPIENT = "jstaylor1984@gmail.com";
const MAX_REPORTS_PER_HOUR = 30;

function doPost(event) {
  try {
    const request = JSON.parse(event.postData.contents);
    const gateCode = cleanField(request.gateCode, 100);
    if (!gateCode) return jsonResponse({ ok: false, error: "Gate code is required." });

    const address = cleanField(request.address, 200) || "Not provided";
    const zip = cleanField(request.zip, 20) || "Not provided";
    const latitude = parseCoordinate(request.latitude, -90, 90);
    const longitude = parseCoordinate(request.longitude, -180, 180);

    const lock = LockService.getScriptLock();
    lock.waitLock(5000);
    try {
      const cache = CacheService.getScriptCache();
      const hour = Utilities.formatDate(new Date(), "UTC", "yyyyMMddHH");
      const key = `invalid-reports-${hour}`;
      const count = Number(cache.get(key) || 0);
      if (count >= MAX_REPORTS_PER_HOUR) {
        return jsonResponse({ ok: false, error: "Report limit reached. Try again later." });
      }
      cache.put(key, String(count + 1), 3600);
    } finally {
      lock.releaseLock();
    }

    const body = [
      "A user reported a gate code as invalid.",
      "",
      `Gate code: ${gateCode}`,
      `Address: ${address}`,
      `ZIP: ${zip}`,
      ...(latitude !== null && longitude !== null
        ? [`Latitude: ${latitude}`, `Longitude: ${longitude}`]
        : [])
    ].join("\n");

    MailApp.sendEmail({
      to: REPORT_RECIPIENT,
      subject: "Invalid gate code report",
      body
    });
    return jsonResponse({ ok: true });
  } catch (error) {
    console.error(error);
    return jsonResponse({ ok: false, error: "Unable to send the report." });
  }
}

function cleanField(value, maxLength) {
  return String(value == null ? "" : value)
    .replace(/[\r\n\t]+/g, " ")
    .trim()
    .slice(0, maxLength);
}

function parseCoordinate(value, minimum, maximum) {
  const text = value == null ? "" : String(value).trim();
  if (!text) return null;
  const coordinate = Number(text);
  return Number.isFinite(coordinate) && coordinate >= minimum && coordinate <= maximum
    ? coordinate
    : null;
}

function jsonResponse(result) {
  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}
