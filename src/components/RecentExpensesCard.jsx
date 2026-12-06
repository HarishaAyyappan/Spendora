import { ArrowRight, Clock } from 'lucide-react';
import ExpenseItem from './ExpenseItem';

export default function RecentExpensesCard({
  expenses = [],
  onRequestEdit,
  onRequestDelete,
  onOpenHistory,
}) {
  return (
    <section
      className="card expenses-card"
      aria-labelledby="recent-expenses-heading"
    >
      <div className="section-header">
        <div>
          <h2 id="recent-expenses-heading" className="section-title">
            Recent Expenses
          </h2>
          <p className="section-subtitle">
            Latest transactions across all recorded dates
          </p>
        </div>

        {onOpenHistory && (
          <button
            type="button"
            className="btn-link"
            onClick={onOpenHistory}
          >
            <span>Full History</span>
            <ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" />
          </button>
        )}
      </div>

      {expenses.length === 0 ? (
        <div className="empty-state empty-state-compact">
          <span className="empty-icon" aria-hidden="true">
            <Clock size={20} strokeWidth={1.9} />
          </span>
          <p className="empty-title">No expenses logged yet</p>
          <p className="empty-description">
            Your most recent entries will appear here as soon as you add them.
          </p>
        </div>
      ) : (
        <ul className="expense-list">
          {expenses.map((expense) => (
            <ExpenseItem
              key={expense.id}
              expense={expense}
              showDate
              onRequestEdit={onRequestEdit}
              onRequestDelete={onRequestDelete}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
