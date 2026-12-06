import { normalizeExpenseCategory } from '../constants/categories';
import { normalizeCurrencyAmount, toPaise } from './currencyUtils';
import { isValidDateString } from './dateUtils';

export const STORAGE_KEY = 'daily_expense_tracker_expenses_v1';

function isValidStoredExpense(item) {
  if (!item || typeof item !== 'object') return false;
  if (typeof item.id !== 'string' || item.id.trim().length === 0) return false;

  const parsedAmount =
    typeof item.amount === 'string' ? Number(item.amount) : item.amount;
  if (typeof parsedAmount !== 'number' || !Number.isFinite(parsedAmount)) {
    return false;
  }
  if (toPaise(parsedAmount) <= 0) return false;

  if (typeof item.category !== 'string' || item.category.trim().length === 0) {
    return false;
  }
  if (typeof item.date !== 'string' || !isValidDateString(item.date)) {
    return false;
  }

  return true;
}

/**
 * Safely migrates a v1/legacy stored expense into the complete Spendora expense shape
 * without losing any existing fields or records.
 */
export function migrateStoredExpense(item) {
  const rawAmount =
    typeof item.amount === 'string' ? Number(item.amount) : item.amount;

  const { category, customCategory } = normalizeExpenseCategory(
    item.category,
    item.customCategory
  );

  const location =
    typeof item.location === 'string' ? item.location.trim() : '';
  const description =
    typeof item.description === 'string' ? item.description.trim() : '';
  const createdAt =
    typeof item.createdAt === 'number' && Number.isFinite(item.createdAt)
      ? item.createdAt
      : undefined;

  const migrated = {
    id: item.id,
    amount: normalizeCurrencyAmount(rawAmount),
    category,
    customCategory,
    location,
    description,
    date: item.date.trim(),
  };

  if (createdAt !== undefined) {
    migrated.createdAt = createdAt;
  }

  return migrated;
}

/**
 * Loads saved expenses from browser localStorage along with any storage warning.
 */
export function loadExpensesWithStatus() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return {
        expenses: [],
        error: 'Local storage is unavailable in this browser environment.',
      };
    }

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { expenses: [], error: null };
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return {
        expenses: [],
        error:
          'Saved expense data was in an unexpected format and could not be loaded.',
      };
    }

    const validExpenses = parsed
      .filter(isValidStoredExpense)
      .map(migrateStoredExpense);

    return { expenses: validExpenses, error: null };
  } catch {
    return {
      expenses: [],
      error:
        'Could not read your saved expenses from browser storage. Existing stored data has not been overwritten.',
    };
  }
}

/**
 * Loads saved expenses from browser localStorage safely.
 */
export function loadExpenses() {
  return loadExpensesWithStatus().expenses;
}

/**
 * Saves the expenses array to browser localStorage and reports whether persistence succeeded.
 */
export function saveExpenses(expenses) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return {
        ok: false,
        error: 'Local storage is unavailable. New changes may not persist.',
      };
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    return { ok: true, error: null };
  } catch (err) {
    const isQuotaError =
      err &&
      (err.name === 'QuotaExceededError' ||
        err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
        err.code === 22);

    return {
      ok: false,
      error: isQuotaError
        ? 'Browser storage is full. Unable to save recent expense changes.'
        : 'Unable to save expenses to browser storage (private browsing or restricted storage).',
    };
  }
}
