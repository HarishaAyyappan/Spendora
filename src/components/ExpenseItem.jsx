import { MapPin, Package, Pencil, Trash2 } from 'lucide-react';
import {
  CATEGORY_MAP,
  getCategoryDisplayLabel,
} from '../constants/categories';
import { formatINR } from '../utils/currencyUtils';
import { formatDisplayDate } from '../utils/dateUtils';

export default function ExpenseItem({
  expense,
  onRequestEdit,
  onRequestDelete,
  showDate = true,
}) {
  const categoryMeta = CATEGORY_MAP[expense.category] || {
    icon: Package,
    label: expense.category || 'Other',
    colorClass: 'cat-other',
  };
  const CategoryIcon = categoryMeta.icon;
  const categoryLabel = getCategoryDisplayLabel(expense);
  const locationText =
    expense.location && expense.location.trim()
      ? expense.location.trim()
      : 'Unspecified location';
  const descriptionText =
    expense.description && expense.description.trim()
      ? expense.description.trim()
      : '';

  return (
    <li className="expense-item">
      <div className="expense-main">
        <span
          className={`category-icon ${categoryMeta.colorClass}`}
          aria-hidden="true"
        >
          <CategoryIcon size={18} strokeWidth={2} />
        </span>

        <div className="expense-details">
          <div className="expense-title-row">
            <span className="expense-location">
              <MapPin size={13} strokeWidth={2.1} aria-hidden="true" />
              {locationText}
            </span>
            <span className={`expense-category-pill ${categoryMeta.colorClass}`}>
              {categoryLabel}
            </span>
          </div>

          <div className="expense-sub-row">
            {descriptionText && (
              <span className="expense-description">{descriptionText}</span>
            )}
            {descriptionText && showDate && (
              <span className="expense-dot" aria-hidden="true">
                •
              </span>
            )}
            {showDate && (
              <span className="expense-date">
                {formatDisplayDate(expense.date)}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="expense-right">
        <span className="expense-amount">{formatINR(expense.amount)}</span>
        <div className="expense-actions">
          {onRequestEdit && (
            <button
              type="button"
              className="btn-icon-action btn-edit"
              onClick={() => onRequestEdit(expense)}
              aria-label={`Edit ${categoryLabel} expense of ${formatINR(
                expense.amount
              )}`}
              title="Edit expense"
            >
              <Pencil size={14} strokeWidth={2.1} aria-hidden="true" />
              <span>Edit</span>
            </button>
          )}
          <button
            type="button"
            className="btn-icon-action btn-delete"
            onClick={() => onRequestDelete(expense)}
            aria-label={`Delete ${categoryLabel} expense of ${formatINR(
              expense.amount
            )}`}
            title="Delete expense"
          >
            <Trash2 size={14} strokeWidth={2.1} aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </li>
  );
}
