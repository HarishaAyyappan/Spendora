import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  MapPin,
  RotateCcw,
  Search,
  Store,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../constants/categories';
import CategoryBreakdownCard from './CategoryBreakdownCard';
import ExpenseItem from './ExpenseItem';
import { formatINR } from '../utils/currencyUtils';
import {
  MONTH_OPTIONS,
  formatMonthYearLabel,
  getAvailableYears,
} from '../utils/dateUtils';
import {
  calculateCategoryBreakdown,
  calculateLocationBreakdown,
  calculateTotalAmount,
  filterExpenses,
  getExpensesForMonth,
} from '../utils/expenseUtils';

export default function MonthlyAnalysis({
  expenses,
  referenceDate,
  onRequestEdit,
  onRequestDelete,
}) {
  const currentYear = referenceDate.getFullYear();
  const currentMonth = referenceDate.getMonth() + 1;

  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [locationSearch, setLocationSearch] = useState('');

  const availableYears = useMemo(
    () => getAvailableYears(expenses, referenceDate),
    [expenses, referenceDate]
  );

  const monthExpenses = useMemo(
    () => getExpensesForMonth(expenses, selectedYear, selectedMonth),
    [expenses, selectedYear, selectedMonth]
  );

  const monthTotal = useMemo(
    () => calculateTotalAmount(monthExpenses),
    [monthExpenses]
  );

  const categoryBreakdown = useMemo(
    () => calculateCategoryBreakdown(monthExpenses),
    [monthExpenses]
  );

  const locationBreakdown = useMemo(
    () => calculateLocationBreakdown(monthExpenses),
    [monthExpenses]
  );

  const filteredTransactions = useMemo(
    () =>
      filterExpenses(monthExpenses, {
        category: categoryFilter,
        locationQuery: locationSearch,
      }),
    [monthExpenses, categoryFilter, locationSearch]
  );

  const filteredTotal = useMemo(
    () => calculateTotalAmount(filteredTransactions),
    [filteredTransactions]
  );

  const monthLabel = formatMonthYearLabel(selectedYear, selectedMonth);
  const hasActiveFilters =
    categoryFilter !== 'ALL' || locationSearch.trim().length > 0;
  const isCurrentMonthSelected =
    selectedYear === currentYear && selectedMonth === currentMonth;

  const topCategory = categoryBreakdown[0] || null;
  const topLocation = locationBreakdown[0] || null;

  const stepMonth = (delta) => {
    const shifted = new Date(selectedYear, selectedMonth - 1 + delta, 1);
    setSelectedYear(shifted.getFullYear());
    setSelectedMonth(shifted.getMonth() + 1);
  };

  return (
    <div className="view-stack">
      <section
        className="card analysis-controls-card"
        aria-label="Month and year selector"
      >
        <div className="section-header">
          <div>
            <h2 className="section-title">Monthly Expense Analysis</h2>
            <p className="section-subtitle">
              Inspect category totals, spending locations, and every transaction
              for any month.
            </p>
          </div>
          {!isCurrentMonthSelected && (
            <button
              type="button"
              className="btn-soft-pill"
              onClick={() => {
                setSelectedYear(currentYear);
                setSelectedMonth(currentMonth);
              }}
            >
              <RotateCcw size={13} strokeWidth={2.2} aria-hidden="true" />
              <span>Current Month</span>
            </button>
          )}
        </div>

        <div className="month-picker-bar">
          <button
            type="button"
            className="btn-nav-step"
            onClick={() => stepMonth(-1)}
            aria-label="Previous month"
          >
            <ChevronLeft size={18} strokeWidth={2.2} aria-hidden="true" />
            <span>Prev</span>
          </button>

          <div className="month-select-group">
            <select
              aria-label="Select month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
            >
              {MONTH_OPTIONS.map((month) => (
                <option key={month.value} value={month.value}>
                  {month.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Select year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
            >
              {availableYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="btn-nav-step"
            onClick={() => stepMonth(1)}
            aria-label="Next month"
          >
            <span>Next</span>
            <ChevronRight size={18} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
      </section>

      <section className="kpi-grid" aria-label={`Summary for ${monthLabel}`}>
        <div className="card kpi-card kpi-card-primary">
          <span className="kpi-label">Total Expenditure ({monthLabel})</span>
          <strong className="kpi-value">{formatINR(monthTotal)}</strong>
        </div>

        <div className="card kpi-card">
          <span className="kpi-label">Transactions</span>
          <strong className="kpi-value">{monthExpenses.length}</strong>
        </div>

        <div className="card kpi-card">
          <span className="kpi-label">Top Category</span>
          <strong className="kpi-value kpi-value-sm">
            {topCategory ? topCategory.label : '—'}
          </strong>
          {topCategory && (
            <span className="kpi-subvalue">
              {formatINR(topCategory.total)} ({topCategory.percentage}%)
            </span>
          )}
        </div>

        <div className="card kpi-card">
          <span className="kpi-label">Top Spending Location</span>
          <strong className="kpi-value kpi-value-sm">
            {topLocation ? topLocation.location : '—'}
          </strong>
          {topLocation && (
            <span className="kpi-subvalue">
              {formatINR(topLocation.total)} ({topLocation.count}{' '}
              {topLocation.count === 1 ? 'txn' : 'txns'})
            </span>
          )}
        </div>
      </section>

      <div className="analysis-breakdown-grid">
        <CategoryBreakdownCard
          title="Category-wise Breakdown"
          subtitle="Click a category to filter the monthly list"
          breakdown={categoryBreakdown}
          emptyMessage={`No expenses recorded in ${monthLabel}.`}
          activeCategory={categoryFilter}
          onSelectCategory={setCategoryFilter}
        />

        <section
          className="card breakdown-card"
          aria-label="Spending-location-wise breakdown"
        >
          <div className="section-header">
            <div>
              <h2 className="section-title">Spending Location Breakdown</h2>
              <p className="section-subtitle">
                Click a merchant or location to filter transactions
              </p>
            </div>
          </div>

          {locationBreakdown.length === 0 ? (
            <div className="empty-state empty-state-compact">
              <span className="empty-icon" aria-hidden="true">
                <Store size={20} strokeWidth={1.9} />
              </span>
              <p className="empty-title">No location data yet</p>
              <p className="empty-description">
                Merchants, apps, and spending places for {monthLabel} will
                appear here.
              </p>
            </div>
          ) : (
            <ul className="breakdown-list">
              {locationBreakdown.map((item) => {
                const isSelected =
                  !item.isUnspecified &&
                  locationSearch.trim().toLowerCase() ===
                    item.location.toLowerCase();

                return (
                  <li key={item.location} className="breakdown-item-wrap">
                    <div
                      className={`breakdown-item ${
                        !item.isUnspecified ? 'is-clickable' : ''
                      } ${isSelected ? 'is-selected' : ''}`}
                      role={!item.isUnspecified ? 'button' : undefined}
                      tabIndex={!item.isUnspecified ? 0 : undefined}
                      onClick={
                        !item.isUnspecified
                          ? () =>
                              setLocationSearch(isSelected ? '' : item.location)
                          : undefined
                      }
                      onKeyDown={
                        !item.isUnspecified
                          ? (event) => {
                              if (event.key === 'Enter' || event.key === ' ') {
                                event.preventDefault();
                                setLocationSearch(
                                  isSelected ? '' : item.location
                                );
                              }
                            }
                          : undefined
                      }
                    >
                      <div className="breakdown-row-top">
                        <div className="breakdown-label-group">
                          <span
                            className="category-icon category-icon-sm location-badge-icon"
                            aria-hidden="true"
                          >
                            <MapPin size={15} strokeWidth={2.1} />
                          </span>
                          <div>
                            <span className="breakdown-name">
                              {item.location}
                            </span>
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
                          className="breakdown-bar-fill location-bar-fill"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(4, item.percentage)
                            )}%`,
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
      </div>

      <section
        className="card expenses-card"
        aria-labelledby="monthly-transactions-heading"
      >
        <div className="section-header">
          <div>
            <h2 id="monthly-transactions-heading" className="section-title">
              Monthly Transactions ({monthLabel})
            </h2>
            <p className="section-subtitle">
              Showing {filteredTransactions.length} of {monthExpenses.length}{' '}
              {monthExpenses.length === 1 ? 'transaction' : 'transactions'}
              {hasActiveFilters
                ? ` · Filtered total: ${formatINR(filteredTotal)}`
                : ''}
            </p>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              className="btn-soft-pill"
              onClick={() => {
                setCategoryFilter('ALL');
                setLocationSearch('');
              }}
            >
              <X size={13} strokeWidth={2.2} aria-hidden="true" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>

        <div className="filter-bar">
          <div className="form-field">
            <label htmlFor="analysis-category-filter" className="field-label">
              Filter by Category
            </label>
            <div className="input-with-icon">
              <Filter
                size={15}
                strokeWidth={2.1}
                className="input-leading-icon"
                aria-hidden="true"
              />
              <select
                id="analysis-category-filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="ALL">All Categories</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="analysis-location-search" className="field-label">
              Search by Spending Location
            </label>
            <div className="input-with-icon input-search-wrap">
              <Search
                size={15}
                strokeWidth={2.1}
                className="input-leading-icon"
                aria-hidden="true"
              />
              <input
                id="analysis-location-search"
                type="text"
                placeholder="e.g. Zomato, Amazon, Supermarket"
                value={locationSearch}
                onChange={(e) => setLocationSearch(e.target.value)}
              />
              {locationSearch && (
                <button
                  type="button"
                  className="input-clear-btn"
                  onClick={() => setLocationSearch('')}
                  aria-label="Clear location search"
                >
                  <X size={14} strokeWidth={2.2} />
                </button>
              )}
            </div>
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon" aria-hidden="true">
              <Search size={20} strokeWidth={1.9} />
            </span>
            <p className="empty-title">
              {monthExpenses.length === 0
                ? `No transactions recorded in ${monthLabel}`
                : 'No matching transactions found'}
            </p>
            <p className="empty-description">
              {monthExpenses.length === 0
                ? 'Log expenses or switch to another month above.'
                : 'Try adjusting your category filter or spending location search.'}
            </p>
          </div>
        ) : (
          <ul className="expense-list">
            {filteredTransactions.map((expense) => (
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
    </div>
  );
}
