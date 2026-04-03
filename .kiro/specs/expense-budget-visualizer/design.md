# Design: Expense & Budget Visualizer

## Overview

A single-page, client-side web application for tracking personal expenses. Built with vanilla HTML/CSS/JS — no frameworks, no build tools, no backend. All data persists in browser Local Storage. Chart.js renders a pie chart of spending by category.

The UI follows a card-based layout on a light gray background. The user can add transactions (name, amount, category), view a scrollable list of past transactions, delete any transaction, and see an auto-updating total balance and pie chart.

---

## Architecture

The entire app lives in three files:

```
index.html       — markup and Chart.js CDN script tag
css/styles.css   — all styling (card layout, colors, responsive)
js/app.js        — all logic (state, DOM manipulation, Local Storage, Chart.js)
```

No module bundler. Scripts load in order: Chart.js CDN first, then `app.js`.

### Data Flow

```
User Action (add / delete)
        │
        ▼
  app.js mutates in-memory transactions array
        │
        ├──► saveToStorage()   → localStorage.setItem(...)
        ├──► renderList()      → updates DOM transaction list
        ├──► renderBalance()   → updates total balance card
        └──► renderChart()     → updates Chart.js pie chart
```

On page load, `init()` reads from Local Storage, populates the array, then calls all three render functions.

---

## Components and Interfaces

### HTML Structure

```
<header>                          — app title
<main>
  <section#balance-card>          — total balance display
  <section#add-form-card>         — add transaction form
  <div.bottom-row>
    <section#transactions-card>   — scrollable transaction list
    <section#chart-card>          — pie chart + legend
```

### JS Public Interface (functions in app.js)

| Function | Responsibility |
|---|---|
| `init()` | Load from storage, render all |
| `addTransaction(name, amount, category)` | Validate, push to array, persist, render |
| `deleteTransaction(id)` | Filter array, persist, render |
| `saveToStorage()` | Serialize array to localStorage |
| `loadFromStorage()` | Deserialize array from localStorage |
| `renderList()` | Rebuild transaction list DOM |
| `renderBalance()` | Update balance card text |
| `renderChart()` | Update/create Chart.js pie chart |
| `validateForm(name, amount)` | Return error string or null |

### Form Inputs

| Field | Type | Validation |
|---|---|---|
| Item Name | text | Required, non-empty after trim |
| Amount | number | Required, must be > 0 |
| Category | select | One of: Food, Transport, Fun |

### Category Colors

| Category | Color | Hex |
|---|---|---|
| Food | Green | `#2ecc71` |
| Transport | Blue | `#3498db` |
| Fun | Orange | `#e67e22` |

---

## Data Models

### Transaction Object

```js
{
  id: string,        // crypto.randomUUID() or Date.now().toString()
  name: string,      // trimmed, non-empty
  amount: number,    // positive float
  category: string   // "Food" | "Transport" | "Fun"
}
```

### Local Storage Schema

```
Key:   "expense_transactions"
Value: JSON.stringify(Transaction[])
```

### Chart Data Shape (passed to Chart.js)

```js
{
  labels: ["Food", "Transport", "Fun"],
  datasets: [{
    data: [foodTotal, transportTotal, funTotal],
    backgroundColor: ["#2ecc71", "#3498db", "#e67e22"]
  }]
}
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Valid transaction addition grows the list

*For any* non-empty name, positive amount, and valid category, calling `addTransaction` should result in the transactions array length increasing by exactly one, and the new transaction appearing in the rendered list.

**Validates: Requirements 1.1, 2.1**

### Property 2: Whitespace-only names are rejected

*For any* string composed entirely of whitespace characters (spaces, tabs, newlines), `validateForm` should return a non-null error and the transactions array should remain unchanged.

**Validates: Requirements 1.2**

### Property 3: Non-positive amounts are rejected

*For any* amount ≤ 0 (including zero, negative numbers), `validateForm` should return a non-null error and the transactions array should remain unchanged.

**Validates: Requirements 1.3**

### Property 4: Delete removes exactly one transaction

*For any* transactions array and any transaction id present in that array, calling `deleteTransaction(id)` should result in the array no longer containing that id, with all other transactions preserved and the array length reduced by exactly one.

**Validates: Requirements 2.2**

### Property 5: Balance equals sum of all amounts

*For any* transactions array, the value displayed in the balance card should equal the arithmetic sum of all transaction amounts in the array.

**Validates: Requirements 3.1**

### Property 6: Chart totals match transaction data

*For any* transactions array, the sum of all values in the pie chart dataset should equal the sum of all transaction amounts, and each category slice value should equal the sum of amounts for transactions in that category.

**Validates: Requirements 4.1, 4.2**

### Property 7: Local Storage round-trip preserves transactions

*For any* transactions array, serializing to Local Storage and then deserializing should produce an array that is deeply equal to the original (same ids, names, amounts, categories, same order).

**Validates: Requirements 5.1, 5.2**

### Property 8: Balance and chart update after every mutation

*For any* sequence of add and delete operations, after each operation the displayed balance and chart data should be consistent with the current in-memory transactions array (no stale state).

**Validates: Requirements 3.2, 4.3**

---

## Error Handling

| Scenario | Handling |
|---|---|
| Empty name submitted | Show inline validation message, do not add transaction |
| Amount ≤ 0 or non-numeric | Show inline validation message, do not add transaction |
| localStorage unavailable | Catch exception, app still works in-memory for the session |
| Corrupted localStorage JSON | `JSON.parse` wrapped in try/catch; fall back to empty array |
| Chart.js CDN fails to load | Chart section shows a fallback message; rest of app still works |
| No transactions yet | Pie chart shows empty state message; balance shows $0.00 |

---

## Testing Strategy

### Unit Tests

Focus on pure logic functions that have no DOM dependency:

- `validateForm("")` → returns error string
- `validateForm("  ")` → returns error string (whitespace-only)
- `validateForm("Coffee", -5)` → returns error string
- `validateForm("Coffee", 0)` → returns error string
- `validateForm("Coffee", 4.99)` → returns null
- `loadFromStorage()` with corrupted JSON → returns `[]`
- Balance calculation: sum of `[{amount:10},{amount:5.5}]` → `15.5`
- Category aggregation: correct totals per category

### Property-Based Tests

Use a property-based testing library (e.g., [fast-check](https://github.com/dubzzz/fast-check) for JS).

Each test runs a minimum of **100 iterations**.

Tag format: `// Feature: expense-budget-visualizer, Property N: <property_text>`

| Property | Test Description |
|---|---|
| P1 | For any valid (name, amount, category), `addTransaction` grows array by 1 |
| P2 | For any whitespace-only string as name, `validateForm` returns non-null |
| P3 | For any amount ≤ 0, `validateForm` returns non-null |
| P4 | For any array and any id in it, `deleteTransaction` removes exactly that id |
| P5 | For any array, `computeBalance()` equals `array.reduce((s,t) => s+t.amount, 0)` |
| P6 | For any array, sum of chart dataset values equals sum of all amounts |
| P7 | For any array, `loadFromStorage(saveToStorage(array))` deep-equals original |
| P8 | For any sequence of mutations, balance and chart are always consistent with array |

Properties P2 and P3 can be combined into a single "invalid input rejection" property test since both validate the same guard function with different invalid input generators.

### Integration / Manual Smoke Tests

- Add 3 transactions across all 3 categories → verify chart shows 3 slices
- Delete all transactions → verify balance shows $0.00 and chart is empty
- Reload page → verify all transactions are restored from Local Storage
- Resize viewport from 320px to 2560px → verify layout reflows correctly
