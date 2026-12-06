import { useEffect, useRef, useState } from 'react';
import { MapPin, Pencil, Save, X } from 'lucide-react';
import { CATEGORIES } from '../constants/categories';
import { validateExpenseInput } from '../utils/expenseUtils';

export default function EditExpenseModal({
  expense,
  recentLocations = [],
  onSave,
  onCancel,
}) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!expense) return undefined;

    setAmount(String(expense.amount ?? ''));
    setCategory(expense.category || '');
    setCustomCategory(expense.customCategory || '');
    setLocation(expense.location || '');
    setDate(expense.date || '');
    setDescription(expense.description || '');
    setErrors({});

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

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = validateExpenseInput({
      amount,
      category,
      customCategory,
      location,
      date,
      description,
    });

    if (!result.isValid) {
      setErrors(result.errors);
      return;
    }

    onSave(expense.id, result.payload);
  };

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
        className="modal-dialog modal-dialog-lg"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-modal-title"
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="modal-icon-badge modal-icon-edit" aria-hidden="true">
              <Pencil size={17} strokeWidth={2.2} />
            </span>
            <h3 id="edit-modal-title" className="modal-title">
              Edit Expense
            </h3>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onCancel}
            aria-label="Close edit dialog"
          >
            <X size={16} strokeWidth={2.2} />
          </button>
        </div>

        <form className="edit-expense-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid form-grid-two">
            <div className="form-field">
              <label htmlFor="edit-expense-amount" className="field-label">
                Amount (₹) <span className="required-mark">*</span>
              </label>
              <div
                className={`input-with-prefix ${
                  errors.amount ? 'has-error' : ''
                }`}
              >
                <span className="input-prefix" aria-hidden="true">
                  ₹
                </span>
                <input
                  id="edit-expense-amount"
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    clearFieldError('amount');
                  }}
                  autoFocus
                />
              </div>
              {errors.amount && (
                <p className="field-error" role="alert">
                  {errors.amount}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="edit-expense-date" className="field-label">
                Date <span className="required-mark">*</span>
              </label>
              <input
                id="edit-expense-date"
                type="date"
                className={errors.date ? 'has-error' : ''}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  clearFieldError('date');
                }}
              />
              {errors.date && (
                <p className="field-error" role="alert">
                  {errors.date}
                </p>
              )}
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="edit-expense-category" className="field-label">
              Category <span className="required-mark">*</span>
            </label>
            <select
              id="edit-expense-category"
              className={errors.category ? 'has-error' : ''}
              value={category}
              onChange={(e) => {
                const nextCategory = e.target.value;
                setCategory(nextCategory);
                if (nextCategory !== 'Other') {
                  setCustomCategory('');
                  clearFieldError('customCategory');
                }
                clearFieldError('category');
              }}
            >
              <option value="">Select category</option>
              {CATEGORIES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="field-error" role="alert">
                {errors.category}
              </p>
            )}
          </div>

          {category === 'Other' && (
            <div className="form-field">
              <label
                htmlFor="edit-expense-custom-category"
                className="field-label"
              >
                Specify Expense (Other){' '}
                <span className="required-mark">*</span>
              </label>
              <input
                id="edit-expense-custom-category"
                type="text"
                className={`text-input ${
                  errors.customCategory ? 'has-error' : ''
                }`}
                maxLength={60}
                placeholder="e.g. Gift, Pet Supplies, Car Maintenance"
                value={customCategory}
                onChange={(e) => {
                  setCustomCategory(e.target.value);
                  clearFieldError('customCategory');
                }}
              />
              {errors.customCategory && (
                <p className="field-error" role="alert">
                  {errors.customCategory}
                </p>
              )}
            </div>
          )}

          <div className="form-field">
            <label htmlFor="edit-expense-location" className="field-label">
              Spending Location / Merchant / App{' '}
              <span className="required-mark">*</span>
            </label>
            <div
              className={`input-with-icon ${
                errors.location ? 'has-error' : ''
              }`}
            >
              <MapPin
                size={15}
                strokeWidth={2.1}
                className="input-leading-icon"
                aria-hidden="true"
              />
              <input
                id="edit-expense-location"
                type="text"
                list="spendora-edit-location-suggestions"
                maxLength={80}
                placeholder="e.g. Zomato, Amazon, Local Supermarket"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  clearFieldError('location');
                }}
              />
            </div>
            <datalist id="spendora-edit-location-suggestions">
              {recentLocations.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
            {errors.location && (
              <p className="field-error" role="alert">
                {errors.location}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="edit-expense-description" className="field-label">
              Description / Notes <span className="optional-mark">(optional)</span>
            </label>
            <input
              id="edit-expense-description"
              type="text"
              className="text-input"
              maxLength={120}
              placeholder="e.g. Dinner, Monthly groceries, Headphones"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              <Save size={15} strokeWidth={2.2} aria-hidden="true" />
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
