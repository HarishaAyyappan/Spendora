import { PieChart } from 'lucide-react';
import { formatINR } from '../utils/currencyUtils';

export default function CategoryBreakdownCard({
  title = 'Monthly Category Breakdown',
  subtitle,
  breakdown = [],
  emptyMessage = 'No expenses recorded for this period yet.',
  activeCategory = 'ALL',
  onSelectCategory,
  headerAction,
}) {
  return (
    <section className="card breakdown-card" aria-label={title}>
      <div className="section-header">
        <div>
          <h2 className="section-title">{title}</h2>
          {subtitle && <p className="section-subtitle">{subtitle}</p>}
        </div>
        {headerAction}
      </div>

      {breakdown.length === 0 ? (
        <div className="empty-state empty-state-compact">
          <span className="empty-icon" aria-hidden="true">
            <PieChart size={20} strokeWidth={1.9} />
          </span>
          <p className="empty-title">No category data yet</p>
          <p className="empty-description">{emptyMessage}</p>
        </div>
      ) : (
        <ul className="breakdown-list">
          {breakdown.map((item) => {
            const Icon = item.icon;
            const isSelected = activeCategory === item.category;
            const isClickable = typeof onSelectCategory === 'function';

            return (
              <li key={item.category} className="breakdown-item-wrap">
                <div
                  className={`breakdown-item ${
                    isClickable ? 'is-clickable' : ''
                  } ${isSelected ? 'is-selected' : ''}`}
                  role={isClickable ? 'button' : undefined}
                  tabIndex={isClickable ? 0 : undefined}
                  aria-pressed={isClickable ? isSelected : undefined}
                  onClick={
                    isClickable
                      ? () =>
                          onSelectCategory(
                            isSelected ? 'ALL' : item.category
                          )
                      : undefined
                  }
                  onKeyDown={
                    isClickable
                      ? (event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            onSelectCategory(
                              isSelected ? 'ALL' : item.category
                            );
                          }
                        }
                      : undefined
                  }
                >
                  <div className="breakdown-row-top">
                    <div className="breakdown-label-group">
                      <span
                        className={`category-icon category-icon-sm ${item.colorClass}`}
                        aria-hidden="true"
                      >
                        <Icon size={15} strokeWidth={2.1} />
                      </span>
                      <div>
                        <span className="breakdown-name">{item.label}</span>
                        <span className="breakdown-count">
                          {item.count} {item.count === 1 ? 'txn' : 'txns'} ·{' '}
                          {item.percentage}%
                        </span>
                      </div>
                    </div>

                    <span className="breakdown-amount">
                      {formatINR(item.total)}
                    </span>
                  </div>

                  <div className="breakdown-bar-track" aria-hidden="true">
                    <div
                      className={`breakdown-bar-fill ${item.colorClass}`}
                      style={{
                        width: `${Math.min(100, Math.max(4, item.percentage))}%`,
                      }}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
