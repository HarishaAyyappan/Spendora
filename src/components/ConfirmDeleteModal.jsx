import { useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { getCategoryDisplayLabel } from '../constants/categories';
import { formatINR } from '../utils/currencyUtils';
import { formatDisplayDate } from '../utils/dateUtils';

export default function ConfirmDeleteModal({ expense, onConfirm, onCancel }) {
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!expense) return undefined;

    previousFocusRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (
        previousFocusRef.current &&
        typeof previousFocusRef.current.focus === 'function'
      ) {
        previousFocusRef.current.focus();
      }
    };
  }, [expense, onCancel]);

  if (!expense) return null;

  const categoryLabel = getCategoryDisplayLabel(expense);
  const locationText =
    expense.location && expense.location.trim()
      ? ` at ${expense.location.trim()}`
      : '';

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="modal-icon-badge" aria-hidden="true">
              <AlertTriangle size={18} strokeWidth={2.2} />
            </span>
            <h3 id="delete-modal-title" className="modal-title">
              Delete Expense?
            </h3>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
          >
            <X size={16} strokeWidth={2.2} />
          </button>
        </div>

        <p className="modal-message">
          Are you sure you want to delete this{' '}
          <strong>{categoryLabel}</strong> expense{locationText} of{' '}
          <strong>{formatINR(expense.amount)}</strong> on{' '}
          {formatDisplayDate(expense.date)}?
        </p>

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="btn-danger"
            onClick={() => onConfirm(expense.id)}
            autoFocus
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
