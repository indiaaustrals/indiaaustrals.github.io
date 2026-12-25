type Cell = string | number | null | undefined;

/** Quotes a cell, and stops a spreadsheet running text such as "=HYPERLINK(…)" that someone typed into the form. */
const cell = (v: Cell) => {
  const s = String(v ?? "");
  const safe = typeof v === "string" && /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

export function toCsv(rows: Record<string, Cell>[]): string {
  if (!rows.length) return "";
  const heads = Object.keys(rows[0]);
  return [heads.map(cell), ...rows.map((r) => heads.map((h) => cell(r[h])))].map((r) => r.join(",")).join("\r\n");
}

export function downloadCsv(name: string, rows: Record<string, Cell>[]) {
  // The mark at the start makes Excel read accents and other scripts correctly.
  const url = URL.createObjectURL(new Blob(["\uFEFF", toCsv(rows)], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
