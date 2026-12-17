import { describe, expect, it } from 'vitest';
import { calculateEmi, formatCurrency, validateLoanInputs } from './emi';

describe('validateLoanInputs', () => {
  it('accepts valid defaults and converts years to months', () => {
    const res = validateLoanInputs({
      amount: '25000',
      interestRate: '8.5',
      tenure: '5',
      tenureUnit: 'years',
    });

    expect(res.isValid).toBe(true);
    expect(res.errors).toEqual({ amount: '', interestRate: '', tenure: '' });
    expect(res.parsed.tenureMonths).toBe(60);
  });

  it('rejects empty, non-numeric, and out-of-range inputs', () => {
    const emptyRes = validateLoanInputs({
      amount: '',
      interestRate: '  ',
      tenure: '',
      tenureUnit: 'years',
    });
    expect(emptyRes.isValid).toBe(false);
    expect(emptyRes.errors.amount).toMatch(/required/i);
    expect(emptyRes.errors.interestRate).toMatch(/required/i);
    expect(emptyRes.errors.tenure).toMatch(/required/i);

    const invalidRes = validateLoanInputs({
      amount: '50',
      interestRate: '-1',
      tenure: '2.5',
      tenureUnit: 'years',
    });
    expect(invalidRes.isValid).toBe(false);
    expect(invalidRes.errors.amount).toMatch(/at least 100/i);
    expect(invalidRes.errors.interestRate).toMatch(/negative/i);
    expect(invalidRes.errors.tenure).toMatch(/whole number/i);
  });

  it('enforces upper bounds for rate and tenure in months', () => {
    const res = validateLoanInputs({
      amount: '200000000',
      interestRate: '55',
      tenure: '500',
      tenureUnit: 'months',
    });

    expect(res.isValid).toBe(false);
    expect(res.errors.amount).toMatch(/cannot exceed/i);
    expect(res.errors.interestRate).toMatch(/50%/i);
    expect(res.errors.tenure).toMatch(/1 and 480 months/i);
  });
});

describe('calculateEmi', () => {
  it('computes standard reducing-balance monthly EMI and total interest accurately', () => {
    // P = 100000, R = 12% p.a. (1% monthly), n = 12 months -> EMI = 8884.878867...
    const result = calculateEmi({
      amount: 100000,
      interestRate: 12,
      tenureMonths: 12,
    });

    expect(result).not.toBeNull();
    expect(result.monthlyEmi).toBeCloseTo(8884.88, 2);
    expect(result.totalPayment).toBeCloseTo(106618.55, 2);
    expect(result.totalInterest).toBeCloseTo(6618.55, 2);
    expect(result.principalShare + result.interestShare).toBeCloseTo(100, 5);
  });

  it('handles 0% interest loans without division by zero', () => {
    const result = calculateEmi({
      amount: 12000,
      interestRate: 0,
      tenureMonths: 24,
    });

    expect(result).not.toBeNull();
    expect(result.monthlyEmi).toBe(500);
    expect(result.totalInterest).toBe(0);
    expect(result.totalPayment).toBe(12000);
    expect(result.principalShare).toBe(100);
    expect(result.interestShare).toBe(0);
  });
});

describe('formatCurrency', () => {
  it('formats USD cleanly', () => {
    expect(formatCurrency(512.91, 'USD')).toBe('$512.91');
  });
});
