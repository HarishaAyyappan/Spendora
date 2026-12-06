import { useMemo, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  History,
  RotateCcw,
} from 'lucide-react';
import ExpenseItem from './ExpenseItem';
import { formatINR } from '../utils/currencyUtils';
import {
  formatDisplayDate,
  formatWeekdayDate,
  isValidDateString,
  shiftDateString,
} from '../utils/dateUtils';
import {
  calculateTotalAmount,
  getExpensesForDate,
  sortExpensesNewestFirst,
} from '../utils/expenseUtils';

export default function ExpenseHistory({
  expenses,
  todayDate,
  onRequestEdit,
  onRequestDelete,
}) {
  const [selectedDate, setSelectedDate] = useState(todayDate);

  const dateExpenses = useMemo(
    () => getExpensesForDate(expenses, selectedDate),
    [expenses, selectedDate]
  );

  const dateTotal = useMemo(
    () => calculateTotalAmount(dateExpenses),
    [dateExpenses]
  );

  const recentActiveDates = useMemo(() => {
    const seen = new Set();
    const dates = [];
    for (const item of sortExpensesNewestFirst(expenses)) {
      if (!seen.has(item.date)) {
        seen.add(item.date);
        dates.push(item.date);
        if (dates.length >= 6) break;
      }
    }
    return dates;
  }, [expenses]);

  const handlePrevDate = () => {
    setSelectedDate((prev) => shiftDateString(prev, -1));
  };

  const handleNextDate = () => {
    setSelectedDate((prev) => shiftDateString(prev, 1));
  };

  const handleDatePickerChange = (event) => {
    const value = event.target.value;
    if (isValidDateString(value)) {
      setSelectedDate(value);
    }
  };

  return (
    <div className="view-stack">
      <section className="card history-controls-card" aria-label="Date navigation">
        <div className="section-header history-header">
          <div>
            <h2 className="section-title">Expense History</h2>
            <p className="section-subtitle">
              Browse, edit, or delete transactions for any calendar date.
            </p>
          </div>
          {selectedDate !== todayDate && (
            <button
              type="button"
              className="btn-soft-pill"
              onClick={() => setSelectedDate(todayDate)}
            >
              <RotateCcw size={13} strokeWidth={2.2} aria-hidden="true" />
              <span>Jump to Today</span>
            </button>
          )}
        </div>

        <div className="date-nav-bar">
          <button
            type="button"
            className="btn-nav-step"
            onClick={handlePrevDate}
            aria-label="Previous date"
          >
            <ChevronLeft size={18} strokeWidth={2.2} aria-hidden="true" />
            <span>Prev Day</span>
          </button>

          <label className="date-picker-box" aria-label="Select date">
            <Calendar size={16} strokeWidth={2.1} aria-hidden="true" />
            <input
              type="date"
              value={selectedDate}
              onChange={handleDatePickerChange}
            />
          </label>

          <button
            type="button"
            className="btn-nav-step"
            onClick={handleNextDate}
            aria-label="Next date"
          >
            <span>Next Day</span>
            <ChevronRight size={18} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>

        {recentActiveDates.length > 0 && (
          <div className="quick-dates-row" aria-label="Recent dates with expenses">
            <span className="quick-dates-label">Recent active dates:</span>
            <div className="quick-dates-pills">
              {recentActiveDates.map((dateStr) => (
                <button
                  key={dateStr}
                  type="button"
                  className={`quick-date-chip ${
                    selectedDate === dateStr ? 'is-active' : ''
                  }`}
                  onClick={() => setSelectedDate(dateStr)}
                >
                  {dateStr === todayDate ? 'Today' : formatDisplayDate(dateStr)}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="card date-summary-strip" aria-label="Selected date summary">
        <div>
          <span className="date-summary-kicker">Selected Date</span>
          <h3 className="date-summary-title">
            {formatWeekdayDate(selectedDate)}
          </h3>
        </div>
        <div className="date-summary-metrics">
          <div className="metric-pill">
            <span className="metric-pill-label">Day Total</span>
            <strong className="metric-pill-value">{formatINR(dateTotal)}</strong>
          </div>
          <div className="metric-pill">
            <span className="metric-pill-label">Transactions</span>
            <strong className="metric-pill-value">{dateExpenses.length}</strong>
          </div>
        </div>
      </section>

      <section className="card expenses-card" aria-label="Expenses for selected date">
        <div className="section-header">
          <div>
            <h3 className="section-title">
              Transactions on {formatDisplayDate(selectedDate)}
            </h3>
            <p className="section-subtitle">
              All recorded expenses for this day
            </p>
          </div>
          {dateExpenses.length > 0 && (
            <span className="count-badge">
              {dateExpenses.length}{' '}
              {dateExpenses.length === 1 ? 'item' : 'items'}
            </span>
          )}
        </div>

        {dateExpenses.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon" aria-hidden="true">
              <History size={22} strokeWidth={1.9} />
            </span>
            <p className="empty-title">
              No expenses recorded on {formatDisplayDate(selectedDate)}
            </p>
            <p className="empty-description">
              Use the previous/next buttons or date picker above to view another
              date.
            </p>
          </div>
        ) : (
          <ul className="expense-list">
            {dateExpenses.map((expense) => (
              <ExpenseItem
                key={expense.id}
                expense={expense}
                showDate={false}
                onRequestEdit={onRequestEdit}
                onRequestDelete={onRequestDelete}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
