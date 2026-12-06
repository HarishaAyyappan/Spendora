# Spendora

**Your Money, Your Story.**

A personal expense management web application built with React 18, Vite 5, JavaScript, CSS, and Lucide icons, backed entirely by browser `localStorage`.

## Features
- **Dashboard**: View monthly expenditure, today's spending, today's transaction count, monthly category breakdown, today's expenses, and recent transactions.
- **Log Expense**: Record amount (`₹`), 10 expense categories (`Groceries`, `Food & Dining`, `Travel`, `Shopping`, `Outings`, `Bills`, `Entertainment`, `Health`, `Education`, `Other` with custom specification), free-form spending location / merchant / app name (with recent location suggestions), date, and optional description/notes.
- **Expense History**: Browse any calendar date with previous/next day navigation, a date picker, quick-jump active dates, daily total summary, and full edit/delete support.
- **Monthly Analysis**: Inspect any month and year with total expenditure, transaction count, category-wise breakdown, spending-location-wise breakdown, category filtering, and location search.
- **Local Persistence & Migration**: Stores data locally in `localStorage` (`daily_expense_tracker_expenses_v1`), safely migrates legacy records, validates calendar dates, uses integer-paise arithmetic, and reports storage errors gracefully.

## Run Locally

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
```
