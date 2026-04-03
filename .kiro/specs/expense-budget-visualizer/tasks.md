# Implementation Plan: Expense & Budget Visualizer

## Overview

Build a single-page vanilla HTML/CSS/JS expense tracker in three files. No build tools, no frameworks. Chart.js via CDN. Data persists in Local Storage.

## Tasks

- [x] 1. Create project structure and HTML skeleton
  - Create `index.html` with semantic markup: `<header>`, `<main>`, `#balance-card`, `#add-form-card`, `.bottom-row`, `#transactions-card`, `#chart-card`
  - Add Chart.js CDN `<script>` tag before `js/app.js`
  - Create empty `css/styles.css` and `js/app.js` files
  - Link stylesheet in `<head>`
  - _Requirements: 1.1, 2.1, 3.1, 4.1_

- [x] 2. Implement core data layer and storage
  - [x] 2.1 Implement `loadFromStorage()` and `saveToStorage()`
    - `loadFromStorage()`: read `"expense_transactions"` key, parse JSON, return array; wrap in try/catch and fall back to `[]` on error
    - `saveToStorage()`: serialize in-memory array to `localStorage.setItem`; wrap in try/catch so app works in-memory if storage is unavailable
    - _Requirements: 5.1, 5.2_

  - [ ]* 2.2 Write property test for Local Storage round-trip (Property 7)
    - **Property 7: Local Storage round-trip preserves transactions**
    - **Validates: Requirements 5.1, 5.2**
    - Use fast-check: for any `Transaction[]`, `loadFromStorage` after `saveToStorage` deep-equals original

- [x] 3. Implement form validation and transaction mutation
  - [x] 3.1 Implement `validateForm(name, amount)`
    - Return error string if name is empty or whitespace-only after trim
    - Return error string if amount is not a number, ≤ 0, or missing
    - Return `null` when inputs are valid
    - _Requirements: 1.2, 1.3_

  - [ ]* 3.2 Write property tests for input validation (Properties 2 & 3)
    - **Property 2: Whitespace-only names are rejected**
    - **Property 3: Non-positive amounts are rejected**
    - **Validates: Requirements 1.2, 1.3**
    - Use fast-check: generate whitespace-only strings and amounts ≤ 0; assert `validateForm` returns non-null

  - [x] 3.3 Implement `addTransaction(name, amount, category)`
    - Call `validateForm`; show inline error message and abort if invalid
    - Generate `id` via `crypto.randomUUID()` (fallback: `Date.now().toString()`)
    - Push `{ id, name: name.trim(), amount: parseFloat(amount), category }` to array
    - Call `saveToStorage()`, `renderList()`, `renderBalance()`, `renderChart()`
    - Clear form inputs on success
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

  - [ ]* 3.4 Write property test for valid transaction addition (Property 1)
    - **Property 1: Valid transaction addition grows the list**
    - **Validates: Requirements 1.1, 2.1**
    - Use fast-check: for any valid (name, amount, category), array length increases by exactly 1 and new item appears in DOM list

  - [x] 3.5 Implement `deleteTransaction(id)`
    - Filter in-memory array to remove the transaction with matching `id`
    - Call `saveToStorage()`, `renderList()`, `renderBalance()`, `renderChart()`
    - _Requirements: 2.2_

  - [ ]* 3.6 Write property test for delete (Property 4)
    - **Property 4: Delete removes exactly one transaction**
    - **Validates: Requirements 2.2**
    - Use fast-check: for any array and any id in it, after `deleteTransaction` the id is gone and all others are preserved

- [x] 4. Checkpoint — verify mutation logic
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Implement render functions
  - [x] 5.1 Implement `renderBalance()`
    - Sum all `transaction.amount` values; display as `$X.XX` in `#balance-card`
    - Show `$0.00` when array is empty
    - _Requirements: 3.1, 3.2_

  - [ ]* 5.2 Write property test for balance calculation (Property 5)
    - **Property 5: Balance equals sum of all amounts**
    - **Validates: Requirements 3.1**
    - Use fast-check: for any `Transaction[]`, displayed balance equals `array.reduce((s,t) => s+t.amount, 0)`

  - [x] 5.3 Implement `renderList()`
    - Rebuild `#transactions-card` list from in-memory array
    - Each item shows name, amount, category badge, and a delete button wired to `deleteTransaction(id)`
    - Show empty-state message when array is empty
    - _Requirements: 2.1, 2.2, 2.3_

  - [x] 5.4 Implement `renderChart()`
    - Aggregate amounts per category: Food (`#2ecc71`), Transport (`#3498db`), Fun (`#e67e22`)
    - Create or update a Chart.js doughnut/pie chart in `#chart-card`
    - Show empty-state message if Chart.js failed to load or array is empty
    - _Requirements: 4.1, 4.2, 4.3_

  - [ ]* 5.5 Write property test for chart totals (Property 6)
    - **Property 6: Chart totals match transaction data**
    - **Validates: Requirements 4.1, 4.2**
    - Use fast-check: sum of chart dataset values equals sum of all amounts; each category slice equals sum of amounts for that category

  - [ ]* 5.6 Write property test for mutation consistency (Property 8)
    - **Property 8: Balance and chart update after every mutation**
    - **Validates: Requirements 3.2, 4.3**
    - Use fast-check: for any sequence of add/delete operations, balance and chart data are always consistent with the in-memory array

- [x] 6. Implement `init()` and wire up the form
  - Call `loadFromStorage()` to populate the in-memory array on page load
  - Call `renderList()`, `renderBalance()`, `renderChart()`
  - Attach submit handler on the add-transaction form that calls `addTransaction`
  - _Requirements: 1.1, 5.1, 5.2_

- [x] 7. Style the application
  - Apply card-based layout with light gray background in `css/styles.css`
  - Style balance card, form card, transaction list, and chart card
  - Apply category badge colors matching hex values from design
  - Implement responsive layout from 320px to 2560px (fluid grid / flexbox)
  - _Requirements: 6.1, 6.2, 6.3_

- [x] 8. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Property tests require fast-check (`npm install fast-check` or CDN in test HTML)
- No build tools or frameworks — open `index.html` directly in a browser to run the app
- Each task references specific requirements for traceability
