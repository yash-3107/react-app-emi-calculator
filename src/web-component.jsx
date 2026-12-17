import React from 'react';
import ReactDOM from 'react-dom/client';
import { LoanEmiCalculator } from './components/LoanEmiCalculator';
import styles from './components/LoanEmiCalculator.css?inline';

class LoanEmiCalculatorElement extends HTMLElement {
  static get observedAttributes() {
    return ['amount', 'rate', 'tenure', 'tenure-unit', 'currency'];
  }

  constructor() {
    super();
    this._root = null;
    this._mountPoint = null;
  }

  connectedCallback() {
    if (!this.shadowRoot) {
      const shadow = this.attachShadow({ mode: 'open' });
      const styleEl = document.createElement('style');
      styleEl.textContent = styles;
      this._mountPoint = document.createElement('div');
      shadow.append(styleEl, this._mountPoint);
      this._root = ReactDOM.createRoot(this._mountPoint);
    }
    this._render();
  }

  attributeChangedCallback() {
    this._render();
  }

  disconnectedCallback() {
    if (this._root) {
      this._root.unmount();
      this._root = null;
    }
  }

  _render() {
    if (!this._root) return;
    const amount = Number(this.getAttribute('amount')) || 25000;
    const rateAttr = this.getAttribute('rate');
    const rate = rateAttr !== null && rateAttr !== '' ? Number(rateAttr) : 8.5;
    const tenure = Number(this.getAttribute('tenure')) || 5;
    const tenureUnit = this.getAttribute('tenure-unit') === 'months' ? 'months' : 'years';
    const currency = this.getAttribute('currency') || 'USD';

    this._root.render(
      <React.StrictMode>
        <LoanEmiCalculator
          key={`${amount}-${rate}-${tenure}-${tenureUnit}-${currency}`}
          defaultAmount={amount}
          defaultInterestRate={rate}
          defaultTenure={tenure}
          defaultTenureUnit={tenureUnit}
          defaultCurrency={currency}
        />
      </React.StrictMode>
    );
  }
}

export function registerLoanEmiCalculator(tagName = 'loan-emi-calculator') {
  if (typeof window !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, LoanEmiCalculatorElement);
  }
}

export default LoanEmiCalculatorElement;
