import {
  Car,
  Compass,
  Film,
  GraduationCap,
  HeartPulse,
  Package,
  Receipt,
  ShoppingBag,
  ShoppingCart,
  Utensils,
} from 'lucide-react';

export const CATEGORIES = [
  { id: 'Groceries', label: 'Groceries', icon: ShoppingCart, colorClass: 'cat-groceries' },
  { id: 'Food & Dining', label: 'Food & Dining', icon: Utensils, colorClass: 'cat-food' },
  { id: 'Travel', label: 'Travel', icon: Car, colorClass: 'cat-travel' },
  { id: 'Shopping', label: 'Shopping', icon: ShoppingBag, colorClass: 'cat-shopping' },
  { id: 'Outings', label: 'Outings', icon: Compass, colorClass: 'cat-outings' },
  { id: 'Bills', label: 'Bills', icon: Receipt, colorClass: 'cat-bills' },
  { id: 'Entertainment', label: 'Entertainment', icon: Film, colorClass: 'cat-entertainment' },
  { id: 'Health', label: 'Health', icon: HeartPulse, colorClass: 'cat-health' },
  { id: 'Education', label: 'Education', icon: GraduationCap, colorClass: 'cat-education' },
  { id: 'Other', label: 'Other', icon: Package, colorClass: 'cat-other' },
];

export const CATEGORY_MAP = Object.fromEntries(
  CATEGORIES.map((category) => [category.id, category])
);

export const LEGACY_CATEGORY_ALIASES = {
  Food: 'Food & Dining',
};

/**
 * Normalizes a category ID from current or legacy data into a valid Spendora category.
 */
export function normalizeExpenseCategory(rawCategory, rawCustomCategory = '') {
  const trimmed = typeof rawCategory === 'string' ? rawCategory.trim() : '';
  const trimmedCustom =
    typeof rawCustomCategory === 'string' ? rawCustomCategory.trim() : '';

  if (!trimmed) {
    return { category: 'Other', customCategory: trimmedCustom };
  }

  const mapped = LEGACY_CATEGORY_ALIASES[trimmed] || trimmed;
  if (CATEGORY_MAP[mapped]) {
    return {
      category: mapped,
      customCategory: mapped === 'Other' ? trimmedCustom : '',
    };
  }

  return {
    category: 'Other',
    customCategory: trimmedCustom || trimmed,
  };
}

/**
 * Returns the display label for an expense category, including custom details for "Other".
 */
export function getCategoryDisplayLabel(expense) {
  if (!expense) return 'Other';
  const meta = CATEGORY_MAP[expense.category];
  const baseLabel = meta ? meta.label : expense.category || 'Other';

  if (baseLabel === 'Other' && expense.customCategory && expense.customCategory.trim()) {
    return `Other · ${expense.customCategory.trim()}`;
  }

  return baseLabel;
}
