import { Cell, Compatible } from "../Model/PublicModel";
import { parseLocaleNumber } from "./parseLocaleNumber";

const shortMonths = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

// A date without a time represents a local calendar day, just like the date editor.
// Date.parse would interpret YYYY-MM-DD as midnight UTC.
function localDate(year: number, month: number, day: number): Date | null {
  const date = new Date(0);

  date.setFullYear(year, month - 1, day);
  date.setHours(0, 0, 0, 0);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

function parseExcelDate(text: string): Date | null {
  const slash = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text);
  if (slash) return localDate(Number(slash[3]), Number(slash[1]), Number(slash[2]));

  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (iso) return localDate(Number(iso[1]), Number(iso[2]), Number(iso[3]));

  const named = /^(\d{1,2})-([a-z]{3})-(\d{2}|\d{4})$/i.exec(text);
  if (named) {
    const month = shortMonths.indexOf(named[2].toLowerCase()) + 1;
    let year = Number(named[3]);
    // Keep the two-digit year convention previously used for dates like 8-Jul-25.
    if (named[3].length === 2) year += year < 50 ? 2000 : 1900;
    return localDate(year, month, Number(named[1]));
  }

  // Keep the remaining formats explicit so numbers such as 990.06 stay numeric.
  if (!/^\d{2}\.\d{2}\.\d{4}$|^\d{2}-\d{2}-\d{4}$|^\d{4}\.\d{2}\.\d{2}$/.test(text)) return null;
  const timestamp = Date.parse(text);
  return isNaN(timestamp) ? null : new Date(timestamp);
}

export function parseClipboardText(text: string): Compatible<Cell>[][] {
  return text.replace(/\r\n$/, "").split(/\r?\n/).map((line) =>
    line.split("\t").map((value) => {
      const date = parseExcelDate(value.trim());
      return date
        ? { type: "date", text: value, value: date.getTime() }
        : { type: "text", text: value, value: parseLocaleNumber(value) };
    })
  );
}
