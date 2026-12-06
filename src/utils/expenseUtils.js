import { CATEGORIES, CATEGORY_MAP } from '../constants/categories';
import {
  fromPaise,
  normalizeCurrencyAmount,
  sumAmounts,
  toPaise,
} from './currencyUtils';
import { isValidDateString, isYearAndMonth } from './dateUtils';

/**
 * Sorts expenses by date (newest first), breaking ties by createdAt descending.
 */
export function sortExpensesNewestFirst(expenses) {
  if (!Array.isArray(expenses)) return [];
  return [...expenses].sort((a, b) => {
    if (a.date !== b.date) {
      return a.date < b.date ? 1 : -1;
    }
    const aCreated = typeof a.createdAt === 'number' ? a.createdAt : 0;
    const bCreated = typeof b.createdAt === 'number' ? b.createdAt : 0;
    return bCreated - aCreated;
  });
}

/**
 * Returns expenses matching an exact YYYY-MM-DD date, sorted newest first.
 */
export function getExpensesForDate(expenses, dateStr) {
  return sortExpensesNewestFirst(
    (expenses || []).filter((expense) => expense.date === dateStr)
  );
}

/**
 * Returns expenses matching a specific year and month (1-12), sorted newest first.
 */
export function getExpensesForMonth(expenses, year, month) {
  return sortExpensesNewestFirst(
    (expenses || []).filter((expense) =>
      isYearAndMonth(expense.date, year, month)
    )
  );
}

/**
 * Computes category-wise totals, counts, and percentage shares using paise arithmetic.
 */
export function calculateCategoryBreakdown(expenses) {
  if (!Array.isArray(expenses) || expenses.length === 0) return [];

  const totalPaise = expenses.reduce((sum, item) => sum + toPaise(item.amount), 0);
  const buckets = new Map();

  for (const item of expenses) {
    const categoryId = CATEGORY_MAP[item.category] ? item.category : 'Other';
    const current = buckets.get(categoryId) || { paise: 0, count: 0 };
    current.paise += toPaise(item.amount);
    current.count += 1;
    buckets.set(categoryId, current);
  }

  return CATEGORIES.filter((cat) => buckets.has(cat.id))
    .map((cat) => {
      const bucket = buckets.get(cat.id);
      const percentage =
        totalPaise > 0
          ? Math.round((bucket.paise / totalPaise) * 1000) / 10
          : 0;
      return {
        category: cat.id,
        label: cat.label,
        icon: cat.icon,
        colorClass: cat.colorClass,
        total: fromPaise(bucket.paise),
        count: bucket.count,
        percentage,
      };
    })
    .sort((a, b) => b.total - a.total || b.count - a.count);
}

/**
 * Computes spending-location-wise totals, counts, and percentage shares using paise arithmetic.
 */
export function calculateLocationBreakdown(expenses) {
  if (!Array.isArray(expenses) || expenses.length === 0) return [];

  const totalPaise = expenses.reduce((sum, item) => sum + toPaise(item.amount), 0);
  const buckets = new Map();

  for (const item of expenses) {
    const rawLocation =
      typeof item.location === 'string' ? item.location.trim() : '';
    const displayLabel = rawLocation || 'Unspecified Location';
    const normalizedKey = displayLabel.toLowerCase();

    const current = buckets.get(normalizedKey) || {
      location: displayLabel,
      isUnspecified: !rawLocation,
      paise: 0,
      count: 0,
    };

    current.paise += toPaise(item.amount);
    current.count += 1;
    buckets.set(normalizedKey, current);
  }

  return Array.from(buckets.values())
    .map((bucket) => ({
      location: bucket.location,
      isUnspecified: bucket.isUnspecified,
      total: fromPaise(bucket.paise),
      count: bucket.count,
      percentage:
        totalPaise > 0
          ? Math.round((bucket.paise / totalPaise) * 1000) / 10
          : 0,
    }))
    .sort((a, b) => b.total - a.total || b.count - a.count);
}

/**
 * Returns unique non-empty spending locations ordered by recency for form suggestions.
 */
export function getRecentLocations(expenses, limit = 15) {
  if (!Array.isArray(expenses)) return [];
  const seen = new Set();
  const locations = [];

  for (const expense of sortExpensesNewestFirst(expenses)) {
    const loc = typeof expense.location === 'string' ? expense.location.trim() : '';
    if (!loc) continue;
    const key = loc.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      locations.push(loc);
      if (locations.length >= limit) break;
    }
  }

  return locations;
}

/**
 * Filters a list of expenses by category ID and location search query.
 */
export function filterExpenses(expenses, { category = 'ALL', locationQuery = '' }) {
  const query = locationQuery.trim().toLowerCase();

  return (expenses || []).filter((expense) => {
    if (category !== 'ALL' && expense.category !== category) {
      return false;
    }
    if (query) {
      const loc = (expense.location || '').toLowerCase();
      if (!loc.includes(query)) {
        return false;
      }
    }
    return true;
  });
}

/**
 * Computes total rupee amount for a filtered list of expenses accurately.
 */
export function calculateTotalAmount(expenses) {
  return sumAmounts((expenses || []).map((expense) => expense.amount));
}

/**
 * Validates expense form inputs and returns field errors plus normalized values.
 */
export function validateExpenseInput({
  amount,
  category,
  customCategory,
  location,
  date,
  description,
}) {
  const errors = {};
  const trimmedAmount = typeof amount === 'string' ? amount.trim() : String(amount ?? '').trim();
  const parsedAmount = Number(trimmedAmount);

  if (!trimmedAmount) {
    errors.amount = 'Please enter an amount.';
  } else if (!Number.isFinite(parsedAmount) || toPaise(parsedAmount) <= 0) {
    errors.amount = 'Amount must be greater than ₹0.';
  }

  if (!category || !CATEGORY_MAP[category]) {
    errors.category = 'Please select a category.';
  }

  const trimmedCustomCategory =
    typeof customCategory === 'string' ? customCategory.trim() : '';
  if (category === 'Other' && !trimmedCustomCategory) {
    errors.customCategory = 'Please specify what this expense was.';
  }

  const trimmedLocation = typeof location === 'string' ? location.trim() : '';
  if (!trimmedLocation) {
    errors.location = 'Please enter a spending location, merchant, or app.';
  }

  const trimmedDate = typeof date === 'string' ? date.trim() : '';
  if (!trimmedDate) {
    errors.date = 'Please choose a date.';
  } else if (!isValidDateString(trimmedDate)) {
    errors.date = 'Please enter a valid calendar date.';
  }

  const trimmedDescription =
    typeof description === 'string' ? description.trim() : '';

  return {
    errors,
    isValid: Object.keys(errors).length === 0,
    payload: {
      amount: normalizeCurrencyAmount(parsedAmount),
      category,
      customCategory: category === 'Other' ? trimmedCustomCategory : '',
      location: trimmedLocation,
      date: trimmedDate,
      description: trimmedDescription,
    },
  };
}
