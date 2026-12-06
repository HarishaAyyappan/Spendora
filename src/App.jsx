import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowRight, X } from 'lucide-react';
import Header from './components/Header';
import MonthlySummaryCard from './components/MonthlySummaryCard';
import ExpenseForm from './components/ExpenseForm';
import TodayExpensesList from './components/TodayExpensesList';
import CategoryBreakdownCard from './components/CategoryBreakdownCard';
import RecentExpensesCard from './components/RecentExpensesCard';
import ExpenseHistory from './components/ExpenseHistory';
import MonthlyAnalysis from './components/MonthlyAnalysis';
import EditExpenseModal from './components/EditExpenseModal';
import ConfirmDeleteModal from './components/ConfirmDeleteModal';
import { getTodayDateString, isCurrentMonthAndYear } from './utils/dateUtils';
import {
  calculateCategoryBreakdown,
  calculateTotalAmount,
  getExpensesForDate,
  getRecentLocations,
  sortExpensesNewestFirst,
} from './utils/expenseUtils';
import {
  STORAGE_KEY,
  loadExpensesWithStatus,
  saveExpenses,
} from './utils/storage';
import './App.css';

function createExpenseId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `exp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [initialLoad] = useState(() => loadExpensesWithStatus());
  const [expenses, setExpenses] = useState(initialLoad.expenses);
  const [activeView, setActiveView] = useState('dashboard');
  const [expenseToEdit, setExpenseToEdit] = useState(null);
  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const [storageWarning, setStorageWarning] = useState(initialLoad.error);
  const [referenceDate, setReferenceDate] = useState(() => new Date());
  const isInitialMountRef = useRef(true);

  useEffect(() => {
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      return;
    }

    const result = saveExpenses(expenses);
    if (!result.ok) {
      setStorageWarning(result.error);
    } else {
      setStorageWarning(null);
    }
  }, [expenses]);

  useEffect(() => {
    const syncClock = () => {
      setReferenceDate(new Date());
    };

    const now = new Date();
    const nextMidnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
      0,
      0,
      1
    );
    const msUntilMidnight = Math.max(1000, nextMidnight.getTime() - now.getTime());
    const midnightTimer = window.setTimeout(syncClock, msUntilMidnight);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncClock();
      }
    };

    const handleStorageSync = (event) => {
      if (event.key === STORAGE_KEY) {
        const synced = loadExpensesWithStatus();
        if (!synced.error) {
          setExpenses(synced.expenses);
        }
      }
    };

    window.addEventListener('focus', syncClock);
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('storage', handleStorageSync);

    return () => {
      window.clearTimeout(midnightTimer);
      window.removeEventListener('focus', syncClock);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('storage', handleStorageSync);
    };
  }, [referenceDate]);

  const todayDate = getTodayDateString(referenceDate);

  const todayExpenses = useMemo(
    () => getExpensesForDate(expenses, todayDate),
    [expenses, todayDate]
  );

  const todayTotal = useMemo(
    () => calculateTotalAmount(todayExpenses),
    [todayExpenses]
  );

  const currentMonthExpenses = useMemo(
    () =>
      expenses.filter((expense) =>
        isCurrentMonthAndYear(expense.date, referenceDate)
      ),
    [expenses, referenceDate]
  );

  const monthlyTotal = useMemo(
    () => calculateTotalAmount(currentMonthExpenses),
    [currentMonthExpenses]
  );

  const currentMonthBreakdown = useMemo(
    () => calculateCategoryBreakdown(currentMonthExpenses),
    [currentMonthExpenses]
  );

  const recentExpenses = useMemo(
    () => sortExpensesNewestFirst(expenses).slice(0, 5),
    [expenses]
  );

  const recentLocations = useMemo(
    () => getRecentLocations(expenses),
    [expenses]
  );

  const handleAddExpense = useCallback(
    ({ amount, category, customCategory, location, date, description }) => {
      const newExpense = {
        id: createExpenseId(),
        amount,
        category,
        customCategory,
        location,
        description,
        date,
        createdAt: Date.now(),
      };
      setExpenses((prev) => [newExpense, ...prev]);
    },
    []
  );

  const handleSaveEdit = useCallback(
    (id, { amount, category, customCategory, location, date, description }) => {
      setExpenses((prev) =>
        prev.map((expense) =>
          expense.id === id
            ? {
                ...expense,
                amount,
                category,
                customCategory,
                location,
                date,
                description,
              }
            : expense
        )
      );
      setExpenseToEdit(null);
    },
    []
  );

  const handleConfirmDelete = useCallback((id) => {
    setExpenses((prev) => prev.filter((expense) => expense.id !== id));
    setExpenseToDelete(null);
  }, []);

  const handleCancelEdit = useCallback(() => {
    setExpenseToEdit(null);
  }, []);

  const handleCancelDelete = useCallback(() => {
    setExpenseToDelete(null);
  }, []);

  return (
    <div className="app-shell">
      <div className="bg-ambient bg-ambient-purple" aria-hidden="true" />
      <div className="bg-ambient bg-ambient-mint" aria-hidden="true" />

      <main className="dashboard">
        <Header activeView={activeView} onChangeView={setActiveView} />

        {storageWarning && (
          <div className="storage-alert" role="alert">
            <div className="storage-alert-content">
              <AlertTriangle size={17} strokeWidth={2.2} aria-hidden="true" />
              <span>{storageWarning}</span>
            </div>
            <button
              type="button"
              className="storage-alert-dismiss"
              onClick={() => setStorageWarning(null)}
              aria-label="Dismiss storage warning"
            >
              <X size={15} strokeWidth={2.2} />
            </button>
          </div>
        )}

        {activeView === 'dashboard' && (
          <div className="view-stack">
            <MonthlySummaryCard
              monthlyTotal={monthlyTotal}
              todayTotal={todayTotal}
              todayCount={todayExpenses.length}
              referenceDate={referenceDate}
            />

            <ExpenseForm
              onAddExpense={handleAddExpense}
              recentLocations={recentLocations}
            />

            <div className="dashboard-insights-grid">
              <TodayExpensesList
                expenses={todayExpenses}
                todayDate={todayDate}
                onRequestEdit={setExpenseToEdit}
                onRequestDelete={setExpenseToDelete}
                onOpenHistory={() => setActiveView('history')}
              />

              <CategoryBreakdownCard
                title="Monthly Category Breakdown"
                subtitle="Current month spending distribution"
                breakdown={currentMonthBreakdown}
                emptyMessage="Add expenses for this month to see category shares."
                headerAction={
                  <button
                    type="button"
                    className="btn-link"
                    onClick={() => setActiveView('analysis')}
                  >
                    <span>Full Analysis</span>
                    <ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" />
                  </button>
                }
              />
            </div>

            <RecentExpensesCard
              expenses={recentExpenses}
              onRequestEdit={setExpenseToEdit}
              onRequestDelete={setExpenseToDelete}
              onOpenHistory={() => setActiveView('history')}
            />
          </div>
        )}

        {activeView === 'history' && (
          <ExpenseHistory
            expenses={expenses}
            todayDate={todayDate}
            onRequestEdit={setExpenseToEdit}
            onRequestDelete={setExpenseToDelete}
          />
        )}

        {activeView === 'analysis' && (
          <MonthlyAnalysis
            expenses={expenses}
            referenceDate={referenceDate}
            onRequestEdit={setExpenseToEdit}
            onRequestDelete={setExpenseToDelete}
          />
        )}
      </main>

      <EditExpenseModal
        expense={expenseToEdit}
        recentLocations={recentLocations}
        onSave={handleSaveEdit}
        onCancel={handleCancelEdit}
      />

      <ConfirmDeleteModal
        expense={expenseToDelete}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
}
