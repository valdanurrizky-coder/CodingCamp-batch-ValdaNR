# Requirements Document

## Introduction

The Expense & Budget Visualizer is a client-side web application that allows users to track personal expenses by adding transactions with a name, amount, and category. It displays a running total balance, a scrollable transaction list with delete capability, and a live pie chart showing spending distribution by category. All data is persisted in the browser's Local Storage. The app requires no backend, no build tools, and no complex setup — just a single HTML file, one CSS file, and one JavaScript file.

## Glossary

- **App**: The Expense & Budget Visualizer web application.
- **Transaction**: A single expense entry consisting of an item name, a monetary amount, and a category.
- **Category**: One of three predefined spending labels: Food, Transport, or Fun.
- **Balance**: The sum of all transaction amounts currently stored.
- **Transaction_List**: The scrollable UI panel that displays all stored transactions.
- **Input_Form**: The UI form used to create a new transaction.
- **Chart**: The pie chart that visualizes spending distribution by category.
- **Storage**: The browser's Local Storage API used to persist transaction data.
- **Validator**: The client-side logic that checks Input_Form fields before submission.

---

## Requirements

### Requirement 1: Add a Transaction

**User Story:** As a user, I want to fill out a form with an item name, amount, and category, so that I can record a new expense.

#### Acceptance Criteria

1. THE Input_Form SHALL contain a text field for item name, a numeric field for amount, and a dropdown selector for category with options Food, Transport, and Fun.
2. WHEN the user submits the Input_Form with all fields filled and a valid positive amount, THE App SHALL add the transaction to the Transaction_List and persist it to Storage.
3. IF the user submits the Input_Form with any field empty, THEN THE Validator SHALL prevent submission and display an inline error message indicating which field is missing.
4. IF the user enters a non-positive or non-numeric value in the amount field, THEN THE Validator SHALL prevent submission and display an error message stating the amount must be a positive number.
5. WHEN a transaction is successfully added, THE Input_Form SHALL reset all fields to their default empty/placeholder state.

---

### Requirement 2: Display and Manage the Transaction List

**User Story:** As a user, I want to see all my recorded transactions in a scrollable list, so that I can review and manage my expenses.

#### Acceptance Criteria

1. THE Transaction_List SHALL display each transaction's item name, amount (formatted as currency), and category badge.
2. WHILE one or more transactions exist in Storage, THE Transaction_List SHALL render all stored transactions on page load.
3. THE Transaction_List SHALL be scrollable when the number of transactions exceeds the visible area.
4. WHEN the user clicks the Delete button on a transaction, THE App SHALL remove that transaction from the Transaction_List and from Storage.
5. WHEN the Transaction_List is empty, THE App SHALL display a placeholder message indicating no transactions have been added.

---

### Requirement 3: Display Total Balance

**User Story:** As a user, I want to see my total spending balance at the top of the page, so that I always know how much I have spent in total.

#### Acceptance Criteria

1. THE App SHALL display the total balance as the sum of all transaction amounts, formatted as a currency value (e.g., "$3.56"), in a prominent card at the top of the page.
2. WHEN a transaction is added, THE App SHALL update the displayed balance to reflect the new total without requiring a page reload.
3. WHEN a transaction is deleted, THE App SHALL update the displayed balance to reflect the new total without requiring a page reload.
4. WHILE no transactions exist, THE App SHALL display a balance of "$0.00".

---

### Requirement 4: Visualize Spending by Category

**User Story:** As a user, I want to see a pie chart of my spending broken down by category, so that I can understand where my money is going.

#### Acceptance Criteria

1. THE Chart SHALL display a pie chart with one segment per category that has at least one transaction, sized proportionally to that category's total amount.
2. THE Chart SHALL use distinct colors per category: green for Food, blue for Transport, and orange for Fun.
3. THE Chart SHALL include a legend identifying each category and its corresponding color.
4. WHEN a transaction is added or deleted, THE Chart SHALL update automatically to reflect the current category totals without requiring a page reload.
5. WHILE no transactions exist, THE Chart SHALL display an empty state (no segments rendered).

---

### Requirement 5: Persist Data Across Sessions

**User Story:** As a user, I want my transactions to be saved between browser sessions, so that I don't lose my data when I close or refresh the page.

#### Acceptance Criteria

1. WHEN a transaction is added, THE App SHALL write the updated transaction list to Storage immediately.
2. WHEN a transaction is deleted, THE App SHALL write the updated transaction list to Storage immediately.
3. WHEN the App loads, THE App SHALL read all transactions from Storage and restore the Transaction_List, Balance, and Chart to reflect the persisted data.
4. IF Storage is unavailable or returns malformed data, THEN THE App SHALL initialize with an empty transaction list and display a non-blocking warning message to the user.

---

### Requirement 6: Responsive and Accessible Layout

**User Story:** As a user, I want the app to be usable on different screen sizes and easy to read, so that I can use it on desktop or mobile without difficulty.

#### Acceptance Criteria

1. THE App SHALL use a card-based layout with a light gray background, white cards, clear visual hierarchy, and readable typography.
2. THE App SHALL render correctly and remain fully functional on viewport widths from 320px to 2560px.
3. THE App SHALL load and become interactive in under 2 seconds on a standard broadband connection.
4. WHEN the page renders, THE App SHALL apply consistent spacing, font sizing, and color contrast sufficient for comfortable reading.
5. THE App SHALL use a single CSS file located at `css/styles.css` and a single JavaScript file located at `js/app.js`.
