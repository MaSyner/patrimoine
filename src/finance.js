export const currencies = ['EUR', 'CHF'];
export const expenseKeys = [
  'condominium', 'propertyTax', 'insurance', 'management', 'maintenance',
  'platformFees', 'shortLetFees', 'other'
];

export const known = Number.isFinite;
export const sum = (values) => values.every(known) ? values.reduce((total, x) => total + x, 0) : null;
export const difference = (a, b) => [a, b].every(known) ? a - b : null;
export const ratio = (a, b) => known(a) && known(b) && b > 0 ? a / b : null;
const scale = (value, factor) => [value, factor].every(known) ? value * factor : null;

export function convert(value, from, to, fx) {
  if (!known(value) || !currencies.includes(from) || !currencies.includes(to)) return null;
  if (from === to) return value;
  if (!(fx?.eurPerChf > 0) || !fx.date || !fx.source?.trim()) return null;
  return from === 'CHF' ? value * fx.eurPerChf : value / fx.eurPerChf;
}

export function propertyMetrics(property, settings) {
  const { loans } = property;
  const i = property.investment ?? {}, v = property.valuation ?? {}, r = property.rental ?? {};
  const acquisition = sum([i.price, i.notary, i.agency]);
  const invested = sum([acquisition, i.works, i.furniture]);
  const loanMetrics = (loans ?? []).map(loan => ({
    ...loan, payment: sum([loan.monthlyPrincipalInterest, loan.monthlyInsurance])
  }));
  const loanTotal = (key) => Array.isArray(loans) ? sum(loanMetrics.map(loan => loan[key])) : null;
  const reportedCredit = loanTotal('reportedAmount');
  const reportedPayment = loanTotal('reportedMonthlyPayment');
  const reportedRent = r.reportedMonthlyGross ?? null;
  const debt = loanTotal('remainingPrincipal');
  const payment = loanTotal('payment');
  const net = difference(v.current, debt);
  const monthlyRevenue = settings.actualMonth ? r.actualMonthlyGross ?? null : null;
  const annualRevenue = settings.actualYear ? r.actualAnnualGross ?? null : null;
  const forecast = settings.forecastYear ? r.forecastAnnualGross ?? null : null;
  const expenses = settings.actualYear ? sum(expenseKeys.map(key => r.annualExpenses?.[key])) : null;
  const monthlyExpenses = settings.actualMonth ? sum(expenseKeys.map(key => r.monthlyExpenses?.[key])) : null;
  const operatingIncome = difference(annualRevenue, expenses);
  const monthlyOperatingIncome = difference(monthlyRevenue, monthlyExpenses);
  const annualDebtService = settings.actualYear ? r.annualDebtService : null;
  const monthlyDebtService = settings.actualMonth ? r.monthlyDebtService : null;

  return {
    acquisition, invested, debt, payment, loanMetrics, monthlyRevenue, annualRevenue, reportedCredit, reportedPayment, reportedRent,
    forecast, expenses, monthlyExpenses, operatingIncome, monthlyOperatingIncome,
    net, ltv: ratio(debt, v.current), netShare: ratio(net, v.current),
    latent: difference(v.current, invested),
    appreciation: difference(v.current, i.price),
    appreciationRate: ratio(difference(v.current, i.price), i.price),
    grossYield: ratio(annualRevenue, invested),
    netYield: ratio(operatingIncome, invested),
    annualCashflow: difference(operatingIncome, annualDebtService),
    monthlyCashflow: difference(monthlyOperatingIncome, monthlyDebtService),
    afterPlatform: difference(annualRevenue, settings.actualYear ? r.annualExpenses?.platformFees : null)
  };
}

export function consolidate(dossier) {
  const { settings: s, borrower: b, properties } = dossier;
  const convertToBase = (value, currency) => convert(value, currency, s.currency, s.fx);
  const rows = (properties ?? []).map(property => ({ property, metrics: propertyMetrics(property, s) }));
  const pool = (select, subset = rows) => Array.isArray(properties)
    ? sum(subset.map(row => convertToBase(select(row), row.property.currency))) : null;
  const byMetric = (name) => pool(row => row.metrics[name]);
  const employment = b.employment ?? {};
  const professionalMonthly = convertToBase(employment.monthlyNet, employment.currency);
  const professionalAnnual = convertToBase(employment.annualNet, employment.currency);
  const additionalMonthly = convertToBase(employment.additionalMonthlyNet, employment.currency);
  const additionalAnnual = convertToBase(employment.additionalAnnualNet, employment.currency);
  const value = pool(row => row.property.valuation?.current);
  const debt = byMetric('debt');
  const net = difference(value, debt);
  const payment = byMetric('payment');
  const expenses = byMetric('expenses');
  const realAnnual = byMetric('annualRevenue');
  const realMonthly = byMetric('monthlyRevenue');
  const otherDebt = convertToBase(b.otherMonthlyDebt, employment.currency);
  const household = convertToBase(b.monthlyHouseholdExpenses, employment.currency);
  const debtPayments = sum([payment, otherDebt]);
  const bankIncome = sum([professionalMonthly, additionalMonthly, scale(scale(realAnnual, 1 / 12), s.rentalIncomeWeight)]);
  const recurringExpenses = sum([scale(expenses, 1 / 12), household]);
  const modes = ['long', 'short', 'other'].map(mode => {
    const subset = rows.filter(row => row.property.rental?.mode === mode);
    const total = (key) => !rows.every(row => ['long','short','other'].includes(row.property.rental?.mode))
      ? null : pool(row => row.metrics[key], subset);
    return { mode, monthly: total('monthlyRevenue'), annual: total('annualRevenue'), forecast: total('forecast'),
      expenses: total('expenses'), operating: total('operatingIncome'), afterPlatform: total('afterPlatform'),
      commissions: rows.every(row => ['long','short','other'].includes(row.property.rental?.mode)) ? pool(row => s.actualYear ? row.property.rental?.annualExpenses?.platformFees : null, subset) : null };
  });

  const reportedCredit = byMetric('reportedCredit');
  const reportedRent = byMetric('reportedRent');
  const reportedPayment = byMetric('reportedPayment');
  const reportedAnnualRent = scale(reportedRent, 12);
  const reportedAnnualPayment = scale(reportedPayment, 12);
  const reportedSurplus = difference(reportedRent, reportedPayment);
  const reported = {
    credit: reportedCredit, rent: reportedRent, payment: reportedPayment,
    annualRent: reportedAnnualRent, annualPayment: reportedAnnualPayment,
    surplus: reportedSurplus, annualSurplus: scale(reportedSurplus, 12),
    yieldOnValue: ratio(reportedAnnualRent, value), coverage: ratio(reportedRent, reportedPayment)
  };

  return {
    area: properties ? sum(properties.map(p => p.area)) : null, reported,
    rows, pool, modes, convertToBase, value, debt, payment, expenses, realAnnual, realMonthly,
    professionalMonthly, professionalAnnual, additionalMonthly, additionalAnnual, otherDebt, household, recurringExpenses,
    count: properties?.length ?? null,
    net, netShare: ratio(net, value),
    forecast: byMetric('forecast'), operating: byMetric('operatingIncome'),
    monthlyCashflow: byMetric('monthlyCashflow'), annualCashflow: byMetric('annualCashflow'),
    ltv: ratio(debt, value), debtRatio: ratio(debtPayments, bankIncome),
    residual: difference(sum([professionalMonthly, additionalMonthly, scale(realAnnual, 1 / 12)]),
      sum([debtPayments, recurringExpenses]))
  };
}
