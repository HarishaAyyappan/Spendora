import { Calendar } from 'lucide-react';
import { formatINR } from '../utils/currencyUtils';
import { formatCurrentMonthLabel } from '../utils/dateUtils';

export default function MonthlySummaryCard({
  monthlyTotal,
  todayTotal = 0,
  todayCount = 0,
  referenceDate,
}) {
  const monthLabel = formatCurrentMonthLabel(referenceDate);

  return (
    <section className="card summary-card" aria-label="Monthly expense summary">
      <div className="summary-glow" aria-hidden="true" />
      <div className="summary-top">
        <span className="summary-label">Total Spent This Month</span>
        <span className="summary-month-badge">
          <Calendar size={13} strokeWidth={2.2} aria-hidden="true" />
          {monthLabel}
        </span>
      </div>

      <p className="summary-amount" data-testid="monthly-total">
        {formatINR(monthlyTotal)}
      </p>

      <div className="summary-meta">
        <div className="summary-meta-item">
          <span className="summary-meta-label">Today&apos;s Spend</span>
          <span className="summary-meta-value">{formatINR(todayTotal)}</span>
        </div>
        <div className="summary-meta-divider" aria-hidden="true" />
        <div className="summary-meta-item">
          <span className="summary-meta-label">Today&apos;s Entries</span>
          <span className="summary-meta-value">
            {todayCount} {todayCount === 1 ? 'expense' : 'expenses'}
          </span>
        </div>
      </div>
    </section>
  );
}
