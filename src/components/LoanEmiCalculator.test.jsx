import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LoanEmiCalculator } from './LoanEmiCalculator';

describe('LoanEmiCalculator', () => {
  it('renders default calculation for $25,000 at 8.5% for 5 years', () => {
    render(<LoanEmiCalculator />);

    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('$512.91');
    expect(screen.getByTestId('total-interest')).toHaveTextContent('$5,774.80');
    expect(screen.getByTestId('principal-amount')).toHaveTextContent('$25,000.00');
  });

  it('updates outputs dynamically when inputs change', () => {
    render(<LoanEmiCalculator />);

    const amountInput = screen.getByLabelText('Loan Amount');
    const rateInput = screen.getByLabelText(/^Interest Rate \(p\.a\.\)$/i);
    const tenureInput = screen.getByLabelText('Loan Tenure');

    fireEvent.change(amountInput, { target: { value: '10000' } });
    fireEvent.change(rateInput, { target: { value: '0' } });
    fireEvent.change(tenureInput, { target: { value: '2' } });

    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('$416.67');
    expect(screen.getByTestId('total-interest')).toHaveTextContent('$0.00');
  });

  it('converts tenure when toggling between years and months', () => {
    render(<LoanEmiCalculator defaultTenure={3} defaultTenureUnit="years" />);

    const monthsButton = screen.getByRole('button', { name: 'Mo' });
    fireEvent.click(monthsButton);

    expect(screen.getByLabelText('Loan Tenure')).toHaveValue('36');
  });

  it('shows validation errors and hides invalid results', () => {
    render(<LoanEmiCalculator />);

    const amountInput = screen.getByLabelText('Loan Amount');
    fireEvent.change(amountInput, { target: { value: '-500' } });

    expect(screen.getByRole('alert')).toHaveTextContent(/at least 100/i);
    expect(screen.queryByTestId('monthly-emi')).not.toBeInTheDocument();
    expect(screen.getByText(/check your inputs/i)).toBeInTheDocument();
  });

  it('restores default values when Reset is clicked', () => {
    render(<LoanEmiCalculator />);

    const amountInput = screen.getByLabelText('Loan Amount');
    fireEvent.change(amountInput, { target: { value: '50000' } });
    expect(screen.getByTestId('principal-amount')).toHaveTextContent('$50,000.00');

    fireEvent.click(screen.getByRole('button', { name: /reset/i }));
    expect(screen.getByTestId('principal-amount')).toHaveTextContent('$25,000.00');
    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('$512.91');
  });

  it('handles 0% interest for INR ₹24,780 over 25 months accurately', () => {
    render(<LoanEmiCalculator defaultCurrency="INR" />);

    fireEvent.click(screen.getByRole('button', { name: 'Mo' }));
    fireEvent.change(screen.getByLabelText('Loan Amount'), { target: { value: '24780' } });
    fireEvent.change(screen.getByLabelText(/^Interest Rate \(p\.a\.\)$/i), {
      target: { value: '0' },
    });
    fireEvent.change(screen.getByLabelText('Loan Tenure'), { target: { value: '25' } });

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('₹991.20');
    expect(screen.getByTestId('total-interest')).toHaveTextContent('₹0.00');
    expect(screen.getByTestId('total-payment')).toHaveTextContent('₹24,780.00');
    expect(screen.getByText('100.0%')).toBeInTheDocument();
    expect(screen.getByText('0.0%')).toBeInTheDocument();
  });

  it('keeps rate slider at last valid value when input is cleared and allows sliding to 0%', () => {
    render(<LoanEmiCalculator defaultInterestRate={8.5} />);

    const rateInput = screen.getByLabelText(/^Interest Rate \(p\.a\.\)$/i);
    const rateSlider = screen.getByLabelText('Interest Rate Slider');

    fireEvent.change(rateInput, { target: { value: '' } });
    expect(screen.getByRole('alert')).toHaveTextContent('Interest rate is required.');
    expect(rateSlider).toHaveValue('8.5');

    fireEvent.change(rateSlider, { target: { value: '0' } });
    expect(rateInput).toHaveValue('0');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByTestId('total-interest')).toHaveTextContent('$0.00');
  });
});
