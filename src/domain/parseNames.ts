export type ParsedNames = { names: string[]; skippedBlank: number };

/**
 * Turns pasted text or an uploaded CSV/TXT file into participant names, one per row.
 * Columns of a row are joined with a space; tab, `;` and `,` separators are detected.
 */
export function parseNames(text: string): ParsedNames {
  const body = text.replace(/^﻿/, "");
  const delimiter = detectDelimiter(body);
  const rows = body.split(/\r?\n/);
  if (rows.at(-1) === "") rows.pop(); // trailing newline at end of file

  const names: string[] = [];
  let skippedBlank = 0;
  for (const row of rows) {
    const name = splitRow(row, delimiter)
      .map((cell) => cell.trim())
      .filter(Boolean)
      .join(" ")
      .replace(/\s+/g, " ");
    if (name) names.push(name);
    else skippedBlank += 1;
  }
  return { names, skippedBlank };
}

function detectDelimiter(text: string): string {
  if (text.includes("\t")) return "\t";
  if (text.includes(";")) return ";";
  return ",";
}

/** Splits one CSV row, honouring double-quoted fields and `""` escapes. */
function splitRow(row: string, delimiter: string): string[] {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < row.length; i++) {
    const char = row[i];
    if (quoted) {
      if (char === '"' && row[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === delimiter) {
      cells.push(cell);
      cell = "";
    } else {
      cell += char;
    }
  }
  cells.push(cell);
  return cells;
}
