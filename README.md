# Loan EMI Calculator

A clean, responsive Loan EMI Calculator built with **React** and **Vite**, also exportable as a Shadow DOM **Web Component** (`<loan-emi-calculator>`).

## Features

- **Real-time EMI calculation**: Computes **Monthly EMI**, **Total Interest**, **Principal Amount**, and **Total Payable** as you type or drag sliders.
- **Synced Inputs & Sliders**: Adjust loan amount, annual interest rate (% p.a.), and tenure via numeric inputs or smooth range sliders.
- **Flexible Tenure & Currency**: Toggle tenure between **Years** and **Months** (with automatic conversion) and switch between `$`, `₹`, and `€`.
- **Input Validation**: Validates required, numeric, whole-number (tenure), and bounded values with accessible inline alerts (`role="alert"`), preventing invalid or `NaN` output.
- **Visual Breakdown**: Interactive SVG donut chart showing the principal-to-interest ratio.

## Formula & Validation Rules

### Reducing-Balance EMI Formula

For principal $P$, annual interest rate $R$ (%), and tenure $n$ in months:

$$r = \frac{R}{12 \times 100}$$

- When $r > 0$:
  $$\text{EMI} = \frac{P \cdot r \cdot (1 + r)^n}{(1 + r)^n - 1}$$
- When $r = 0$:
  $$\text{EMI} = \frac{P}{n}$$
- $\text{Total Payable} = \text{EMI} \times n$
- $\text{Total Interest} = \text{Total Payable} - P$

### Input Constraints

| Field | Allowed Range | Notes |
| --- | --- | --- |
| Loan Amount | `100` – `100,000,000` | Required, finite number |
| Interest Rate (% p.a.) | `0` – `50` | Required, supports decimals and `0%` |
| Loan Tenure | `1` – `40` yrs or `1` – `480` mos | Required, whole number |

## Getting Started

```bash
npm install
npm run dev
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Vite development server |
| `npm run test` | Run unit and component tests with Vitest |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

## Component Usage

### As a React Component

```jsx
import { LoanEmiCalculator } from './components/LoanEmiCalculator';

export function App() {
  return (
    <LoanEmiCalculator
      defaultAmount={50000}
      defaultInterestRate={7.5}
      defaultTenure={10}
      defaultTenureUnit="years"
      defaultCurrency="USD"
    />
  );
}
```

#### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultAmount` | `number` | `25000` | Initial loan principal |
| `defaultInterestRate` | `number` | `8.5` | Initial annual interest rate (%) |
| `defaultTenure` | `number` | `5` | Initial loan tenure |
| `defaultTenureUnit` | `'years' \| 'months'` | `'years'` | Initial tenure unit |
| `defaultCurrency` | `'USD' \| 'INR' \| 'EUR'` | `'USD'` | Initial currency format |
| `title` | `string` | `'Loan EMI Calculator'` | Card heading |
| `subtitle` | `string` | `'Calculate monthly installments...'` | Card subheading |

### As a Web Component

```js
import { registerLoanEmiCalculator } from './web-component';

registerLoanEmiCalculator();
```

```html
<loan-emi-calculator
  amount="30000"
  rate="7.2"
  tenure="48"
  tenure-unit="months"
  currency="EUR"
></loan-emi-calculator>
```

## Project Structure

```text
src/
├── components/
│   ├── LoanEmiCalculator.jsx       # Interactive React calculator component
│   ├── LoanEmiCalculator.css       # Component styles
│   └── LoanEmiCalculator.test.jsx  # Component & validation UI tests
├── utils/
│   ├── emi.js                      # EMI formula, validation, and formatting
│   └── emi.test.js                 # Math & validation unit tests
├── web-component.jsx               # Custom Element wrapper (<loan-emi-calculator>)
├── App.jsx                         # App entry wrapper
└── main.jsx                        # React root mount
```
