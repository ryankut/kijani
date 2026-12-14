// Returns digits only. Kenyan numbers become 2547XXXXXXXX / 2541XXXXXXXX. Null if invalid.
export function normalizePhone(input: string): string | null {
  let d = input.replace(/[\s\-()]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  if (!/^\d+$/.test(d)) return null;

  if (/^0[17]\d{8}$/.test(d)) return "254" + d.slice(1);
  if (/^[17]\d{8}$/.test(d)) return "254" + d;
  if (d.startsWith("254")) return /^254[17]\d{8}$/.test(d) ? d : null;

  // Other countries (virtual consultations)
  if (d.length >= 10 && d.length <= 15 && !d.startsWith("0")) return d;
  return null;
}