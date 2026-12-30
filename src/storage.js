import { readFile, realpath, stat } from 'node:fs/promises';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { currencies, expenseKeys } from './finance.js';
import { categories } from './model.js';

export const idPattern = /^[a-z0-9][a-z0-9-]{0,62}$/;
const pathPattern = /^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\.[a-zA-Z0-9]+$/;
const imageFormats = new Set(['jpg','jpeg','png','webp','avif']);
export const placeholder = JSON.parse(await readFile(new URL('../examples/dossier.example.json', import.meta.url), 'utf8'));

export async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}

export function contained(root, path) {
  const rel = relative(root, path);
  return Boolean(rel && rel !== '..' && !rel.startsWith('..' + sep) && !isAbsolute(rel));
}

export async function sourcePhoto(privateDir, file) {
  if (typeof file !== 'string' || !pathPattern.test(file)) return null;
  const extension = file.split('.').at(-1).toLowerCase();

  if (!imageFormats.has(extension)) return null;
  try {
    const base = await realpath(privateDir);
    const root = await realpath(join(base,'photos'));
    const path = await realpath(resolve(root, file));
    if (!contained(base, root) || !contained(root, path) || !(await stat(path)).isFile()) return null;
    return { path };
  } catch (error) {
    if (['ENOENT', 'ENOTDIR', 'ELOOP'].includes(error.code)) return null;
    throw error;
  }
}

const object = value => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const calendarDate = value => typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
const errors = (value, check, path, issues) => {
  if (value != null && !check(value)) issues.push(path);
};
const numeric = (o, keys, path, issues) => {
  for (const key of keys) errors(o[key], n => Number.isFinite(n) && n >= 0, path + '.' + key, issues);
};
const text = (value) => typeof value === 'string' && value.trim().length > 0;
const uniqueIds = items => Array.isArray(items) && items.every(x => object(x) && idPattern.test(x.id ?? '')) &&
  new Set(items.map(x => x.id)).size === items.length;
const months = x => typeof x === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(x);
const years = x => Number.isInteger(x) && x >= 1900 && x <= 9999;
const validSeries = (items, period) => Array.isArray(items) && items.every(x => object(x) &&
  period(x.period) && (x.amount == null || (Number.isFinite(x.amount) && x.amount >= 0))) &&
  new Set(items.map(x => x.period)).size === items.length;
const evidence = x => object(x) && Object.values(x).every(r => object(r) &&
  ['actual','confirmed','estimated','forecast','pending'].includes(r.status) &&
  (r.date == null || calendarDate(r.date)) && (r.source == null || text(r.source)));
const photo = x => object(x) && idPattern.test(x.id ?? '') && pathPattern.test(x.file ?? '') &&
  (x.alt == null || text(x.alt));
const events = x => Array.isArray(x) && x.every(event => object(event) && calendarDate(event.date) &&
  text(event.title) && (event.description == null || text(event.description)));
const textFields = (o, keys, path, issues) => {
  for (const key of keys) errors(o[key], text, path + '.' + key, issues);
};

export function validateDossier(data) {
  if (!object(data) || data.schemaVersion !== 1 || !object(data.borrower) || !object(data.settings)) {
    return ['schemaVersion, borrower, settings'];
  }
  const issues = [];
  const { borrower: b, settings: s } = data;
  errors(data.updatedAt, calendarDate, 'updatedAt', issues);
  errors(data.properties, uniqueIds, 'properties', issues);
  errors(data.documents, uniqueIds, 'documents', issues);
  errors(data.outlook, text, 'outlook', issues);
  if (!currencies.includes(s.currency)) issues.push('settings.currency');
  errors(s.actualMonth, months, 'settings.actualMonth', issues);
  errors(s.actualYear, years, 'settings.actualYear', issues);
  errors(s.forecastYear, years, 'settings.forecastYear', issues);
  errors(s.rentalIncomeWeight, n => Number.isFinite(n) && n >= 0 && n <= 1, 'settings.rentalIncomeWeight', issues);
  errors(s.fx, x => object(x) && Number.isFinite(x.eurPerChf) && x.eurPerChf > 0 && calendarDate(x.date) && text(x.source), 'settings.fx', issues);
  textFields(b, ['name','introduction','experience','shortLetExperience','incomeStability'], 'borrower', issues);
  errors(b.timeline, events, 'borrower.timeline', issues);
  errors(b.portrait, photo, 'borrower.portrait', issues);
  errors(b.evidence, evidence, 'borrower.evidence', issues);
  numeric(b, ['monthlyHouseholdExpenses','otherMonthlyDebt'], 'borrower', issues);
  errors(b.employment, object, 'borrower.employment', issues);
  const e = b.employment ?? {};
  textFields(e, ['employer','role','contract'], 'borrower.employment', issues);
  errors(e.since, calendarDate, 'borrower.employment.since', issues);
  errors(e.currency, x => currencies.includes(x), 'borrower.employment.currency', issues);
  numeric(e, ['monthlyNet','annualNet','additionalMonthlyNet','additionalAnnualNet'], 'borrower.employment', issues);
  if (issues.some(x => ['properties', 'documents'].includes(x))) return issues;
  for (const [index,p] of (data.properties ?? []).entries()) {
    const base = 'properties[' + index + ']';
    if (!currencies.includes(p.currency)) issues.push(base + '.currency');
    textFields(p, ['name','location','type','description'], base, issues);
    numeric(p, ['area','rooms'], base, issues);
    errors(p.acquiredAt, x => calendarDate(x) || months(x), base + '.acquiredAt', issues);
    errors(p.features, x => Array.isArray(x) && x.every(text), base + '.features', issues);
    errors(p.photos, x => uniqueIds(x) && x.every(photo), base + '.photos', issues);
    errors(p.evidence, evidence, base + '.evidence', issues);
    for (const key of ['investment','valuation','rental']) errors(p[key], object, base + '.' + key, issues);
    numeric(p.investment ?? {}, ['price','notary','agency','works','furniture','equity'], base + '.investment', issues);
    const v = p.valuation ?? {};
    numeric(v, ['current'], base + '.valuation', issues);
    errors(v.date, calendarDate, base + '.valuation.date', issues);
    errors(v.source, text, base + '.valuation.source', issues);
    const r = p.rental ?? {};
    errors(r.mode, x => ['long','short','other'].includes(x), base + '.rental.mode', issues);
    errors(r.type, text, base + '.rental.type', issues);
    errors(r.occupancy, n => Number.isFinite(n) && n >= 0 && n <= 1, base + '.rental.occupancy', issues);
    numeric(r, ['actualMonthlyGross','actualAnnualGross','forecastAnnualGross','reportedMonthlyGross','monthlyDebtService','annualDebtService'], base + '.rental', issues);
    for (const key of ['monthlyExpenses','annualExpenses']) {
      errors(r[key], object, base + '.rental.' + key, issues);
      numeric(r[key] ?? {}, expenseKeys, base + '.rental.' + key, issues);
    }
    errors(r.monthlyHistory, x => validSeries(x, months), base + '.rental.monthlyHistory', issues);
    errors(r.annualHistory, x => validSeries(x, years), base + '.rental.annualHistory', issues);
    errors(p.loans, uniqueIds, base + '.loans', issues);
    if (!uniqueIds(p.loans)) continue;
    for (const [i,loan] of p.loans.entries()) {
      const prefix = base + '.loans[' + i + ']';
      errors(loan.bank, text, prefix + '.bank', issues);
      errors(loan.endsAt, calendarDate, prefix + '.endsAt', issues);
      numeric(loan, ['principal','reportedAmount','reportedMonthlyPayment','rate','initialMonths','remainingMonths','remainingPrincipal','monthlyPrincipalInterest','monthlyInsurance'], prefix, issues);
      errors(loan.balanceHistory, x => validSeries(x, months), prefix + '.balanceHistory', issues);
    }
  }
  const propertyIds = new Set((data.properties ?? []).map(p => p.id));
  for (const [i,doc] of (data.documents ?? []).entries()) {
    const base = 'documents[' + i + ']';
    if (!Object.hasOwn(categories, doc.category) || !text(doc.title)) issues.push(base + '.category/title');
    if (Object.hasOwn(doc,'onRequest') && typeof doc.onRequest !== 'boolean') issues.push(base + '.onRequest');
    errors(doc.date, calendarDate, base + '.date', issues);
    errors(doc.description, text, base + '.description', issues);
    errors(doc.propertyId, id => propertyIds.has(id), base + '.propertyId', issues);
    errors(doc.file, x => typeof x === 'string' && pathPattern.test(x) && /\.pdf$/i.test(x), base + '.file', issues);
  }
  errors(data.review, object, 'review', issues);
  for (const key of ['strengths','outlook','risks']) {
    errors(data.review?.[key], x => Array.isArray(x) && x.every(text), 'review.' + key, issues);
  }
  return issues;
}
export async function loadDossier(sourceDir) {
  const data = await readJson(join(sourceDir,'dossier.json'));
  if (validateDossier(data).length) throw new Error('Dossier invalide. Exécutez pnpm validate.');
  return data;
}
