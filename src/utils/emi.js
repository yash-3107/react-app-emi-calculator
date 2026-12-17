export const LIMITS = {
  amount: {
    min: 100,
    max: 100_000_000,
    sliderMin: 1_000,
    sliderMax: 500_000,
    step: 500,
  },
  interestRate: {
    min: 0,
    max: 50,
    sliderMin: 0,
    sliderMax: 30,
    step: 0.1,
  },
  tenure: {
    years: { min: 1, max: 40, step: 1 },
    months: { min: 1, max: 480, step: 1 },
  },
};

export const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', locale: 'en-US' },
  INR: { code: 'INR', symbol: '₹', locale: 'en-IN' },
  EUR: { code: 'EUR', symbol: '€', locale: 'en-IE' },
};

/**
 * Parse a raw input value into a finite number, or null if empty / invalid.
 * Rejects strings with trailing garbage like "12abc".
 */
function parseNumericInput(raw) {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? { empty: false, value: raw } : { empty: false, value: NaN };
  }
  const trimmed = String(raw ?? '').trim();
  if (trimmed === '') {
    return { empty: true, value: NaN };
  }
  const parsed = Number(trimmed);
  return { empty: false, value: parsed };
}

/**
 * Validate loan amount, annual interest rate, and tenure inputs.
 */
export function validateLoanInputs({ amount, interestRate, tenure, tenureUnit = 'years' }) {
  const errors = {
    amount: '',
    interestRate: '',
    tenure: '',
  };

  const parsedAmount = parseNumericInput(amount);
  if (parsedAmount.empty) {
    errors.amount = 'Loan amount is required.';
  } else if (!Number.isFinite(parsedAmount.value)) {
    errors.amount = 'Enter a valid numeric loan amount.';
  } else if (parsedAmount.value < LIMITS.amount.min) {
    errors.amount = `Loan amount must be at least ${LIMITS.amount.min.toLocaleString('en-US')}.`;
  } else if (parsedAmount.value > LIMITS.amount.max) {
    errors.amount = `Loan amount cannot exceed ${LIMITS.amount.max.toLocaleString('en-US')}.`;
  }

  const parsedRate = parseNumericInput(interestRate);
  if (parsedRate.empty) {
    errors.interestRate = 'Interest rate is required.';
  } else if (!Number.isFinite(parsedRate.value)) {
    errors.interestRate = 'Enter a valid numeric interest rate.';
  } else if (parsedRate.value < LIMITS.interestRate.min) {
    errors.interestRate = 'Interest rate cannot be negative.';
  } else if (parsedRate.value > LIMITS.interestRate.max) {
    errors.interestRate = `Interest rate cannot exceed ${LIMITS.interestRate.max}% p.a.`;
  }

  const unit = tenureUnit === 'months' ? 'months' : 'years';
  const tenureBounds = LIMITS.tenure[unit];
  const parsedTenure = parseNumericInput(tenure);
  if (parsedTenure.empty) {
    errors.tenure = 'Loan tenure is required.';
  } else if (!Number.isFinite(parsedTenure.value)) {
    errors.tenure = 'Enter a valid numeric tenure.';
  } else if (!Number.isInteger(parsedTenure.value)) {
    errors.tenure = 'Tenure must be a whole number.';
  } else if (parsedTenure.value < tenureBounds.min || parsedTenure.value > tenureBounds.max) {
    errors.tenure = `Tenure must be between ${tenureBounds.min} and ${tenureBounds.max} ${unit}.`;
  }

  const isValid = !errors.amount && !errors.interestRate && !errors.tenure;
  const tenureMonths = isValid
    ? unit === 'years'
      ? parsedTenure.value * 12
      : parsedTenure.value
    : 0;

  return {
    isValid,
    errors,
    parsed: {
      amount: parsedAmount.value,
      interestRate: parsedRate.value,
      tenure: parsedTenure.value,
      tenureMonths,
    },
  };
}

/**
 * Calculate monthly EMI, total interest, and total payable using standard reducing-balance formula.
 */
export function calculateEmi({ amount, interestRate, tenureMonths }) {
  if (
    !Number.isFinite(amount) ||
    !Number.isFinite(interestRate) ||
    !Number.isFinite(tenureMonths) ||
    amount <= 0 ||
    interestRate < 0 ||
    tenureMonths <= 0
  ) {
    return null;
  }

  const monthlyRate = interestRate / 12 / 100;
  let monthlyEmi;

  if (monthlyRate === 0) {
    monthlyEmi = amount / tenureMonths;
  } else {
    const growthFactor = Math.pow(1 + monthlyRate, tenureMonths);
    monthlyEmi = (amount * monthlyRate * growthFactor) / (growthFactor - 1);
  }

  const totalPayment = monthlyEmi * tenureMonths;
  const totalInterest = Math.max(0, totalPayment - amount);
  const principalShare = totalPayment > 0 ? (amount / totalPayment) * 100 : 100;
  const interestShare = Math.max(0, 100 - principalShare);

  return {
    principal: amount,
    monthlyEmi,
    totalInterest,
    totalPayment,
    principalShare,
    interestShare,
    tenureMonths,
  };
}

/**
 * Format a numeric currency value cleanly with Intl.NumberFormat.
 */
export function formatCurrency(value, currencyCode = 'USD', fractionDigits = 2) {
  const config = CURRENCIES[currencyCode] ?? CURRENCIES.USD;
  return new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: config.code,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}
