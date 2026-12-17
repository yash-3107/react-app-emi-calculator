import React, { useId, useMemo, useState } from 'react';
import {
  CURRENCIES,
  LIMITS,
  calculateEmi,
  formatCurrency,
  validateLoanInputs,
} from '../utils/emi';
import './LoanEmiCalculator.css';

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function getFillPercentage(value, min, max) {
  if (!Number.isFinite(value) || max <= min) return '0%';
  const ratio = ((clamp(value, min, max) - min) / (max - min)) * 100;
  return `${ratio.toFixed(2)}%`;
}

export function LoanEmiCalculator({
  defaultAmount = 25000,
  defaultInterestRate = 8.5,
  defaultTenure = 5,
  defaultTenureUnit = 'years',
  defaultCurrency = 'USD',
  title = 'Loan EMI Calculator',
  subtitle = 'Calculate monthly installments and total interest in real time.',
}) {
  const initialAmount = defaultAmount ?? 25000;
  const initialRate = defaultInterestRate ?? 8.5;
  const initialTenure = defaultTenure ?? 5;

  const [amountInput, setAmountInput] = useState(String(initialAmount));
  const [rateInput, setRateInput] = useState(String(initialRate));
  const [tenureInput, setTenureInput] = useState(String(initialTenure));
  const [lastValidSliders, setLastValidSliders] = useState(() => ({
    amount: clamp(Number(initialAmount) || LIMITS.amount.sliderMin, LIMITS.amount.sliderMin, LIMITS.amount.sliderMax),
    rate: clamp(Number.isFinite(Number(initialRate)) ? Number(initialRate) : LIMITS.interestRate.sliderMin, LIMITS.interestRate.sliderMin, LIMITS.interestRate.sliderMax),
    tenure: Number(initialTenure) || 1,
  }));
  const [tenureUnit, setTenureUnit] = useState(
    defaultTenureUnit === 'months' ? 'months' : 'years'
  );
  const [currency, setCurrency] = useState(
    CURRENCIES[defaultCurrency] ? defaultCurrency : 'USD'
  );

  const baseId = useId();
  const amountId = `${baseId}-amount`;
  const rateId = `${baseId}-rate`;
  const tenureId = `${baseId}-tenure`;

  const validation = useMemo(
    () =>
      validateLoanInputs({
        amount: amountInput,
        interestRate: rateInput,
        tenure: tenureInput,
        tenureUnit,
      }),
    [amountInput, rateInput, tenureInput, tenureUnit]
  );

  const result = useMemo(() => {
    if (!validation.isValid) return null;
    return calculateEmi({
      amount: validation.parsed.amount,
      interestRate: validation.parsed.interestRate,
      tenureMonths: validation.parsed.tenureMonths,
    });
  }, [validation]);

  const currencyMeta = CURRENCIES[currency] ?? CURRENCIES.USD;
  const tenureBounds = LIMITS.tenure[tenureUnit];

  const handleTenureUnitChange = (nextUnit) => {
    if (nextUnit === tenureUnit) return;
    const current = Number(tenureInput.trim());
    if (Number.isInteger(current) && current > 0) {
      const converted =
        nextUnit === 'months'
          ? clamp(current * 12, LIMITS.tenure.months.min, LIMITS.tenure.months.max)
          : clamp(
              Math.max(1, Math.round(current / 12)),
              LIMITS.tenure.years.min,
              LIMITS.tenure.years.max
            );
      setTenureInput(String(converted));
      setLastValidSliders((prev) => ({ ...prev, tenure: converted }));
    }
    setTenureUnit(nextUnit);
  };

  const handleReset = () => {
    setAmountInput(String(initialAmount));
    setRateInput(String(initialRate));
    setTenureInput(String(initialTenure));
    setLastValidSliders({
      amount: clamp(Number(initialAmount) || LIMITS.amount.sliderMin, LIMITS.amount.sliderMin, LIMITS.amount.sliderMax),
      rate: clamp(Number.isFinite(Number(initialRate)) ? Number(initialRate) : LIMITS.interestRate.sliderMin, LIMITS.interestRate.sliderMin, LIMITS.interestRate.sliderMax),
      tenure: Number(initialTenure) || 1,
    });
    setTenureUnit(defaultTenureUnit === 'months' ? 'months' : 'years');
    setCurrency(CURRENCIES[defaultCurrency] ? defaultCurrency : 'USD');
  };

  const amountSliderValue =
    !validation.errors.amount && Number.isFinite(validation.parsed.amount)
      ? clamp(validation.parsed.amount, LIMITS.amount.sliderMin, LIMITS.amount.sliderMax)
      : lastValidSliders.amount;

  const rateSliderValue =
    !validation.errors.interestRate && Number.isFinite(validation.parsed.interestRate)
      ? clamp(
          validation.parsed.interestRate,
          LIMITS.interestRate.sliderMin,
          LIMITS.interestRate.sliderMax
        )
      : lastValidSliders.rate;

  const tenureSliderValue =
    !validation.errors.tenure && Number.isFinite(validation.parsed.tenure)
      ? clamp(validation.parsed.tenure, tenureBounds.min, tenureBounds.max)
      : clamp(lastValidSliders.tenure, tenureBounds.min, tenureBounds.max);

  const handleAmountChange = (nextValue) => {
    setAmountInput(nextValue);
    const trimmed = String(nextValue ?? '').trim();
    const num = Number(trimmed);
    if (trimmed !== '' && Number.isFinite(num) && num >= LIMITS.amount.min && num <= LIMITS.amount.max) {
      setLastValidSliders((prev) => ({
        ...prev,
        amount: clamp(num, LIMITS.amount.sliderMin, LIMITS.amount.sliderMax),
      }));
    }
  };

  const handleRateChange = (nextValue) => {
    setRateInput(nextValue);
    const trimmed = String(nextValue ?? '').trim();
    const num = Number(trimmed);
    if (trimmed !== '' && Number.isFinite(num) && num >= LIMITS.interestRate.min && num <= LIMITS.interestRate.max) {
      setLastValidSliders((prev) => ({
        ...prev,
        rate: clamp(num, LIMITS.interestRate.sliderMin, LIMITS.interestRate.sliderMax),
      }));
    }
  };

  const handleTenureChange = (nextValue) => {
    setTenureInput(nextValue);
    const trimmed = String(nextValue ?? '').trim();
    const num = Number(trimmed);
    if (trimmed !== '' && Number.isInteger(num) && num >= tenureBounds.min && num <= tenureBounds.max) {
      setLastValidSliders((prev) => ({
        ...prev,
        tenure: clamp(num, tenureBounds.min, tenureBounds.max),
      }));
    }
  };

  // SVG donut ring geometry
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const interestArc = result ? (result.interestShare / 100) * circumference : 0;

  return (
    <section className="emi-card" aria-label={title}>
      <div className="emi-card__inputs">
        <header className="emi-header">
          <div>
            <h1 className="emi-title">{title}</h1>
            <p className="emi-subtitle">{subtitle}</p>
          </div>
          <div className="emi-header__actions">
            <div className="emi-segmented" role="group" aria-label="Currency">
              {Object.values(CURRENCIES).map((item) => (
                <button
                  key={item.code}
                  type="button"
                  className={`emi-segmented__btn ${
                    currency === item.code ? 'is-active' : ''
                  }`}
                  onClick={() => setCurrency(item.code)}
                  aria-pressed={currency === item.code}
                  title={`Use ${item.code}`}
                >
                  {item.symbol}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="emi-reset-btn"
              onClick={handleReset}
              aria-label="Reset calculator values"
            >
              Reset
            </button>
          </div>
        </header>

        <div className="emi-fields">
          {/* Loan Amount */}
          <div className={`emi-field ${validation.errors.amount ? 'has-error' : ''}`}>
            <div className="emi-field__top">
              <label htmlFor={amountId} className="emi-label">
                Loan Amount
              </label>
              <div className="emi-input-wrap">
                <span className="emi-affix emi-affix--prefix" aria-hidden="true">
                  {currencyMeta.symbol}
                </span>
                <input
                  id={amountId}
                  type="text"
                  inputMode="decimal"
                  className="emi-input"
                  value={amountInput ?? ''}
                  onChange={(e) => handleAmountChange(e.target.value)}
                  aria-invalid={Boolean(validation.errors.amount)}
                  aria-describedby={validation.errors.amount ? `${amountId}-err` : undefined}
                />
              </div>
            </div>
            <input
              type="range"
              aria-label="Loan Amount Slider"
              className="emi-slider"
              min={LIMITS.amount.sliderMin}
              max={LIMITS.amount.sliderMax}
              step={LIMITS.amount.step}
              value={amountSliderValue}
              style={{
                '--fill': getFillPercentage(
                  amountSliderValue,
                  LIMITS.amount.sliderMin,
                  LIMITS.amount.sliderMax
                ),
              }}
              onChange={(e) => handleAmountChange(e.target.value)}
            />
            <div className="emi-range-hints">
              <span>{formatCurrency(LIMITS.amount.sliderMin, currency, 0)}</span>
              <span>{formatCurrency(LIMITS.amount.sliderMax, currency, 0)}+</span>
            </div>
            {validation.errors.amount && (
              <p id={`${amountId}-err`} className="emi-error" role="alert">
                {validation.errors.amount}
              </p>
            )}
          </div>

          {/* Interest Rate */}
          <div className={`emi-field ${validation.errors.interestRate ? 'has-error' : ''}`}>
            <div className="emi-field__top">
              <label htmlFor={rateId} className="emi-label">
                Interest Rate <span className="emi-label__hint">(p.a.)</span>
              </label>
              <div className="emi-input-wrap emi-input-wrap--compact">
                <input
                  id={rateId}
                  type="text"
                  inputMode="decimal"
                  className="emi-input"
                  value={rateInput ?? ''}
                  onChange={(e) => handleRateChange(e.target.value)}
                  aria-invalid={Boolean(validation.errors.interestRate)}
                  aria-describedby={
                    validation.errors.interestRate ? `${rateId}-err` : undefined
                  }
                />
                <span className="emi-affix emi-affix--suffix" aria-hidden="true">
                  %
                </span>
              </div>
            </div>
            <input
              type="range"
              aria-label="Interest Rate Slider"
              className="emi-slider"
              min={LIMITS.interestRate.sliderMin}
              max={LIMITS.interestRate.sliderMax}
              step={LIMITS.interestRate.step}
              value={rateSliderValue}
              style={{
                '--fill': getFillPercentage(
                  rateSliderValue,
                  LIMITS.interestRate.sliderMin,
                  LIMITS.interestRate.sliderMax
                ),
              }}
              onChange={(e) => handleRateChange(e.target.value)}
            />
            <div className="emi-range-hints">
              <span>0%</span>
              <span>30%+</span>
            </div>
            {validation.errors.interestRate && (
              <p id={`${rateId}-err`} className="emi-error" role="alert">
                {validation.errors.interestRate}
              </p>
            )}
          </div>

          {/* Loan Tenure */}
          <div className={`emi-field ${validation.errors.tenure ? 'has-error' : ''}`}>
            <div className="emi-field__top">
              <div className="emi-label-group">
                <label htmlFor={tenureId} className="emi-label">
                  Loan Tenure
                </label>
                <div className="emi-segmented emi-segmented--sm" role="group" aria-label="Tenure unit">
                  <button
                    type="button"
                    className={`emi-segmented__btn ${tenureUnit === 'years' ? 'is-active' : ''}`}
                    onClick={() => handleTenureUnitChange('years')}
                    aria-pressed={tenureUnit === 'years'}
                  >
                    Yr
                  </button>
                  <button
                    type="button"
                    className={`emi-segmented__btn ${tenureUnit === 'months' ? 'is-active' : ''}`}
                    onClick={() => handleTenureUnitChange('months')}
                    aria-pressed={tenureUnit === 'months'}
                  >
                    Mo
                  </button>
                </div>
              </div>
              <div className="emi-input-wrap emi-input-wrap--compact">
                <input
                  id={tenureId}
                  type="text"
                  inputMode="numeric"
                  className="emi-input"
                  value={tenureInput ?? ''}
                  onChange={(e) => handleTenureChange(e.target.value)}
                  aria-invalid={Boolean(validation.errors.tenure)}
                  aria-describedby={validation.errors.tenure ? `${tenureId}-err` : undefined}
                />
                <span className="emi-affix emi-affix--suffix" aria-hidden="true">
                  {tenureUnit === 'years' ? 'yrs' : 'mos'}
                </span>
              </div>
            </div>
            <input
              type="range"
              aria-label="Loan Tenure Slider"
              className="emi-slider"
              min={tenureBounds.min}
              max={tenureBounds.max}
              step={tenureBounds.step}
              value={tenureSliderValue}
              style={{
                '--fill': getFillPercentage(
                  tenureSliderValue,
                  tenureBounds.min,
                  tenureBounds.max
                ),
              }}
              onChange={(e) => handleTenureChange(e.target.value)}
            />
            <div className="emi-range-hints">
              <span>
                {tenureBounds.min} {tenureUnit === 'years' ? 'yr' : 'mo'}
              </span>
              <span>
                {tenureBounds.max} {tenureUnit === 'years' ? 'yrs' : 'mos'}
              </span>
            </div>
            {validation.errors.tenure && (
              <p id={`${tenureId}-err`} className="emi-error" role="alert">
                {validation.errors.tenure}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Results Panel */}
      <aside className="emi-card__results" aria-live="polite" aria-label="Calculation summary">
        {result ? (
          <>
            <div className="emi-hero">
              <span className="emi-hero__eyebrow">Monthly EMI</span>
              <div className="emi-hero__amount" data-testid="monthly-emi">
                {formatCurrency(result.monthlyEmi, currency)}
              </div>
              <span className="emi-hero__meta">
                For {result.tenureMonths} {result.tenureMonths === 1 ? 'month' : 'months'}
              </span>
            </div>

            <div className="emi-donut-wrap">
              <svg
                className="emi-donut"
                viewBox="0 0 124 124"
                role="img"
                aria-label={`Principal ${result.principalShare.toFixed(1)}%, Interest ${result.interestShare.toFixed(1)}%`}
              >
                <circle
                  className="emi-donut__track"
                  cx="62"
                  cy="62"
                  r={radius}
                />
                <circle
                  className="emi-donut__interest"
                  cx="62"
                  cy="62"
                  r={radius}
                  strokeDasharray={`${interestArc} ${circumference}`}
                />
              </svg>
              <div className="emi-donut__legend">
                <div className="emi-legend-item">
                  <span className="emi-dot emi-dot--principal" />
                  <span>Principal</span>
                  <strong>{result.principalShare.toFixed(1)}%</strong>
                </div>
                <div className="emi-legend-item">
                  <span className="emi-dot emi-dot--interest" />
                  <span>Interest</span>
                  <strong>{result.interestShare.toFixed(1)}%</strong>
                </div>
              </div>
            </div>

            <dl className="emi-breakdown">
              <div className="emi-breakdown__row">
                <dt>Principal Amount</dt>
                <dd data-testid="principal-amount">{formatCurrency(result.principal, currency)}</dd>
              </div>
              <div className="emi-breakdown__row emi-breakdown__row--accent">
                <dt>Total Interest</dt>
                <dd data-testid="total-interest">{formatCurrency(result.totalInterest, currency)}</dd>
              </div>
              <div className="emi-breakdown__row emi-breakdown__row--total">
                <dt>Total Payable</dt>
                <dd data-testid="total-payment">{formatCurrency(result.totalPayment, currency)}</dd>
              </div>
            </dl>
          </>
        ) : (
          <div className="emi-invalid-state">
            <div className="emi-invalid-state__icon" aria-hidden="true">
              !
            </div>
            <h2>Check your inputs</h2>
            <p>
              Enter valid values for loan amount, interest rate, and tenure to view your monthly
              EMI and total interest.
            </p>
          </div>
        )}
      </aside>
    </section>
  );
}

export default LoanEmiCalculator;
