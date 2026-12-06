/**
 * Returns today's local date formatted as YYYY-MM-DD.
 */
export function getTodayDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Creates a local midnight Date for exact year, month (1-12), and day without 2-digit year coercion.
 */
export function createLocalDate(year, month, day) {
  const localDate = new Date(0);
  localDate.setFullYear(year, month - 1, day);
  localDate.setHours(0, 0, 0, 0);
  return localDate;
}

/**
 * Parses and strictly validates a YYYY-MM-DD string against the real calendar.
 */
export function parseDateParts(dateStr) {
  if (typeof dateStr !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const candidate = createLocalDate(year, month, day);
  if (
    candidate.getFullYear() !== year ||
    candidate.getMonth() !== month - 1 ||
    candidate.getDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

/**
 * Returns true if dateStr represents a valid YYYY-MM-DD calendar date.
 */
export function isValidDateString(dateStr) {
  return parseDateParts(dateStr) !== null;
}

/**
 * Shifts a valid YYYY-MM-DD string by deltaDays in local calendar time.
 */
export function shiftDateString(dateStr, deltaDays) {
  const parts = parseDateParts(dateStr);
  if (!parts) return getTodayDateString();

  const shifted = createLocalDate(parts.year, parts.month, parts.day + deltaDays);
  return getTodayDateString(shifted);
}

/**
 * Checks whether a valid YYYY-MM-DD string belongs to a specific year and month (1-12).
 */
export function isYearAndMonth(dateStr, year, month) {
  const parts = parseDateParts(dateStr);
  if (!parts) return false;
  return parts.year === year && parts.month === month;
}

/**
 * Checks whether a valid YYYY-MM-DD string belongs to the current month and year.
 */
export function isCurrentMonthAndYear(dateStr, referenceDate = new Date()) {
  return isYearAndMonth(
    dateStr,
    referenceDate.getFullYear(),
    referenceDate.getMonth() + 1
  );
}

/**
 * Formats a YYYY-MM-DD string into a readable local date (e.g., "6 Dec 2026").
 */
export function formatDisplayDate(dateStr) {
  const parts = parseDateParts(dateStr);
  if (!parts) return dateStr;

  const localDate = createLocalDate(parts.year, parts.month, parts.day);
  return localDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Formats a YYYY-MM-DD string with weekday context (e.g., "Sun, 6 Dec 2026").
 */
export function formatWeekdayDate(dateStr) {
  const parts = parseDateParts(dateStr);
  if (!parts) return dateStr;

  const localDate = createLocalDate(parts.year, parts.month, parts.day);
  return localDate.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Formats a numeric year and month (1-12) into a readable label (e.g., "December 2026").
 */
export function formatMonthYearLabel(year, month) {
  const localDate = createLocalDate(year, month, 1);
  return localDate.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Returns the current month and year label (e.g., "December 2026").
 */
export function formatCurrentMonthLabel(referenceDate = new Date()) {
  return referenceDate.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Returns sorted descending list of month-year options and years available across expenses.
 */
export function getAvailableYears(expenses, referenceDate = new Date()) {
  const years = new Set([referenceDate.getFullYear()]);
  if (Array.isArray(expenses)) {
    for (const expense of expenses) {
      const parts = parseDateParts(expense?.date);
      if (parts) {
        years.add(parts.year);
      }
    }
  }
  return Array.from(years).sort((a, b) => b - a);
}

export const MONTH_OPTIONS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];
