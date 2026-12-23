// Keep only characters that are safe inside a PostgREST filter expression (blocks filter injection via ',' '(' ')' etc.).
export const safeTerm = (s: string) => s.replace(/[^\p{L}\p{N} .@\-_]/gu, " ").trim().slice(0, 80);

// Spreadsheet programs run cells that start with = + - @ as formulas. Neutralise them in exports.
export const csvCell = (v: unknown) => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};
