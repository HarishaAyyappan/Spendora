import { useState } from 'react';
import { CheckCircle2, MapPin, Plus } from 'lucide-react';
import { CATEGORIES } from '../constants/categories';
import { formatDisplayDate, getTodayDateString } from '../utils/dateUtils';
import { validateExpenseInput } from '../utils/expenseUtils';

export default function ExpenseForm({
  onAddExpense,
  recentLocations = [],
}) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(() => getTodayDateString());
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState('');

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
    if (statusMessage) {
      setStatusMessage('');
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
      setStatusMessage('');
      return;
    }

    const todayStr = getTodayDateString();
    onAddExpense(result.payload);

    setAmount('');
    setCategory('');
    setCustomCategory('');
    setLocation('');
    setDate(todayStr);
    setDescription('');
    setErrors({});

    if (result.payload.date !== todayStr) {
      setStatusMessage(
        `Saved for ${formatDisplayDate(result.payload.date)}. Totals updated.`
      );
    } else {
      setStatusMessage('Expense added to your ledger.');
    }
  };

  return (
    <section className="card form-card" aria-labelledby="add-expense-heading">
      <div className="card-heading-row">
        <div>
          <h2 id="add-expense-heading" className="section-title">
            Log Expense
          </h2>
          <p className="section-subtitle">
            Record amount, category, spending location, and optional notes.
          </p>
        </div>
      </div>

      <form className="expense-form" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="expense-amount" className="field-label">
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
                id="expense-amount"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  clearFieldError('amount');
                }}
                aria-invalid={Boolean(errors.amount)}
                aria-describedby={errors.amount ? 'amount-error' : undefined}
              />
            </div>
            {errors.amount && (
              <p id="amount-error" className="field-error" role="alert">
                {errors.amount}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="expense-category" className="field-label">
              Category <span className="required-mark">*</span>
            </label>
            <select
              id="expense-category"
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
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? 'category-error' : undefined}
            >
              <option value="">Select category</option>
              {CATEGORIES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            {errors.category && (
              <p id="category-error" className="field-error" role="alert">
                {errors.category}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="expense-date" className="field-label">
              Date <span className="required-mark">*</span>
            </label>
            <input
              id="expense-date"
              type="date"
              className={errors.date ? 'has-error' : ''}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                clearFieldError('date');
              }}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? 'date-error' : undefined}
            />
            {errors.date && (
              <p id="date-error" className="field-error" role="alert">
                {errors.date}
              </p>
            )}
          </div>
        </div>

        {category === 'Other' && (
          <div className="form-field">
            <label htmlFor="expense-custom-category" className="field-label">
              Specify Expense (Other) <span className="required-mark">*</span>
            </label>
            <input
              id="expense-custom-category"
              type="text"
              className={`text-input ${errors.customCategory ? 'has-error' : ''}`}
              placeholder="e.g. Gift, Pet Supplies, Car Maintenance"
              maxLength={60}
              value={customCategory}
              onChange={(e) => {
                setCustomCategory(e.target.value);
                clearFieldError('customCategory');
              }}
              aria-invalid={Boolean(errors.customCategory)}
              aria-describedby={
                errors.customCategory ? 'custom-category-error' : undefined
              }
            />
            {errors.customCategory && (
              <p
                id="custom-category-error"
                className="field-error"
                role="alert"
              >
                {errors.customCategory}
              </p>
            )}
          </div>
        )}

        <div className="form-grid form-grid-two">
          <div className="form-field">
            <label htmlFor="expense-location" className="field-label">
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
                id="expense-location"
                type="text"
                list="spendora-location-suggestions"
                placeholder="e.g. Zomato, Local Supermarket, Amazon, Bus"
                maxLength={80}
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  clearFieldError('location');
                }}
                aria-invalid={Boolean(errors.location)}
                aria-describedby={
                  errors.location ? 'location-error' : undefined
                }
              />
            </div>
            <datalist id="spendora-location-suggestions">
              {recentLocations.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
            {errors.location && (
              <p id="location-error" className="field-error" role="alert">
                {errors.location}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="expense-description" className="field-label">
              Description / Notes <span className="optional-mark">(optional)</span>
            </label>
            <input
              id="expense-description"
              type="text"
              className="text-input"
              placeholder="e.g. Dinner, Monthly groceries, Headphones"
              maxLength={120}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (statusMessage) setStatusMessage('');
              }}
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary">
            <Plus size={17} strokeWidth={2.3} aria-hidden="true" />
            Add Expense
          </button>
          {statusMessage && (
            <p className="form-status" role="status">
              <CheckCircle2 size={15} strokeWidth={2.2} aria-hidden="true" />
              {statusMessage}
            </p>
          )}
        </div>
      </form>
    </section>
  );
}
