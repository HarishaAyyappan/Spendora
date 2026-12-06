import { ArrowRight, Receipt } from 'lucide-react';
import ExpenseItem from './ExpenseItem';
import { formatDisplayDate } from '../utils/dateUtils';

export default function TodayExpensesList({
  expenses,
  todayDate,
  onRequestEdit,
  onRequestDelete,
  onOpenHistory,
}) {
  return (
    <section
      className="card expenses-card"
      aria-labelledby="today-expenses-heading"
    >
      <div className="section-header">
        <div>
          <h2 id="today-expenses-heading" className="section-title">
            Today&apos;s Expenses
          </h2>
          <p className="section-subtitle">{formatDisplayDate(todayDate)}</p>
        </div>
        <div className="section-header-actions">
          {expenses.length > 0 && (
            <span className="count-badge">
              {expenses.length} {expenses.length === 1 ? 'item' : 'items'}
            </span>
          )}
          {onOpenHistory && (
            <button
              type="button"
              className="btn-link"
              onClick={onOpenHistory}
            >
              <span>Browse History</span>
              <ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {expenses.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            <Receipt size={22} strokeWidth={1.9} />
          </span>
          <p className="empty-title">No expenses recorded for today</p>
          <p className="empty-description">
            Log an expense above to start capturing today&apos;s story.
          </p>
        </div>
      ) : (
        <ul className="expense-list">
          {expenses.map((expense) => (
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
  );
}
