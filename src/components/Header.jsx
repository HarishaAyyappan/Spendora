import {
  ChartColumn,
  History,
  LayoutDashboard,
  Wallet,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'history', label: 'Expense History', icon: History },
  { id: 'analysis', label: 'Monthly Analysis', icon: ChartColumn },
];

export default function Header({ activeView, onChangeView }) {
  return (
    <header className="app-header">
      <div className="app-header-top">
        <div className="app-brand">
          <span className="app-logo" aria-hidden="true">
            <Wallet size={22} strokeWidth={2.1} />
          </span>
          <div>
            <h1 className="app-title">Spendora</h1>
            <p className="app-subtitle">Your Money, Your Story.</p>
          </div>
        </div>

        <span className="brand-pill">
          <span className="brand-pill-dot" aria-hidden="true" />
          Local &amp; Private
        </span>
      </div>

      <nav className="app-nav" aria-label="Primary navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-tab ${isActive ? 'is-active' : ''}`}
              onClick={() => onChangeView(item.id)}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={16} strokeWidth={2.1} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
