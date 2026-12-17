import { describe, expect, it } from 'vitest';
import { act, waitFor } from '@testing-library/react';
import { registerLoanEmiCalculator } from './web-component';

describe('loan-emi-calculator Web Component', () => {
  it('mounts inside shadow DOM and renders calculated EMI', async () => {
    registerLoanEmiCalculator('loan-emi-calculator');
    const el = document.createElement('loan-emi-calculator');
    el.setAttribute('amount', '12000');
    el.setAttribute('rate', '0');
    el.setAttribute('tenure', '24');
    el.setAttribute('tenure-unit', 'months');
    el.setAttribute('currency', 'USD');

    await act(async () => {
      document.body.appendChild(el);
    });

    await waitFor(() => {
      const emiEl = el.shadowRoot?.querySelector('[data-testid="monthly-emi"]');
      expect(emiEl?.textContent).toBe('$500.00');
      const interestEl = el.shadowRoot?.querySelector('[data-testid="total-interest"]');
      expect(interestEl?.textContent).toBe('$0.00');
    });

    act(() => {
      el.remove();
    });
  });
});
