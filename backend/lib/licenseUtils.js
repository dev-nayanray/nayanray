import crypto from "crypto";

/* ------------------------------------------------------------------ */
/*  Shared license helpers — used by both the license API (plugin      */
/*  activation) and the payment route (checkout), so keys are always   */
/*  generated with the same format and plan limits stay in sync.       */
/* ------------------------------------------------------------------ */

// Generate a license key in WTM-XXXX-XXXX-XXXX-XXXX format
// (no I, O, 0, 1 to avoid confusion when customers read them aloud)
export function generateLicenseKey() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const segment = (len) =>
    Array.from({ length: len }, () => chars[crypto.randomInt(chars.length)]).join("");
  return `WTM-${segment(4)}-${segment(4)}-${segment(4)}-${segment(4)}`;
}

// License keys are credentials: show only the last 4 characters in logs.
export const maskKey = (key) => `…${String(key).slice(-4)}`;

// Generate a unique activation ID (used by the plugin activation flow)
export function generateActivationId() {
  return crypto.randomBytes(8).toString("hex");
}

// Max site activations per plan tier. One-time products count as
// single-site licenses.
export function getMaxActivations(plan) {
  const limits = { personal: 1, business: 3, agency: 10 };
  return limits[plan] || 1;
}

// License duration per billing cycle. One-time products get 1 year of
// updates/support, matching the Terms of Service.
export function getExpiryDate(cycle) {
  const d = new Date();
  if (cycle === "monthly") d.setMonth(d.getMonth() + 1);
  else d.setFullYear(d.getFullYear() + 1);
  return d.toISOString().slice(0, 10);
}
