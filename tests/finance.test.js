import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { consolidate, convert, propertyMetrics, sum } from '../src/finance.js';
import { loadDossier, placeholder, readJson, validateDossier } from '../src/storage.js';
import { fileURLToPath } from 'node:url';
import { sampleDossier } from './fixtures/dossier.js';

test('calcule acquisition, investissement, rendement, cashflow et ratios sur les périodes renseignées',()=>{
  const data = sampleDossier();
  const result = consolidate(data);
  const { metrics } = result.rows[0];
  assert.equal(metrics.acquisition,55000);
  assert.equal(metrics.invested,60000);
  assert.equal(metrics.latent,15000);
  assert.equal(metrics.appreciation,25000);
  assert.equal(metrics.net,55000);
  assert.equal(metrics.grossYield,0.12);
  assert.equal(metrics.netYield,0.11);
  assert.equal(metrics.monthlyCashflow,500);
  assert.equal(metrics.annualCashflow,2400);
  assert.equal(result.ltv,20000 / 75000);
  assert.equal(result.netShare,55000 / 75000);
  assert.equal(metrics.netShare,result.netShare);
  assert.equal(result.debtRatio,350 / 2920);
  assert.equal(result.residual,1700);
});

test('isole les montants communiqués et les extrapolations des données confirmées',()=>{
  const data = sampleDossier();
  const p = data.properties[0];
  p.loans[0].remainingPrincipal = null;
  p.loans[0].monthlyInsurance = null;
  p.rental.annualExpenses.maintenance = null;
  data.settings.actualMonth = null;
  const c = consolidate(data);
  assert.deepEqual(c.reported,{
    credit:45000,rent:760,payment:375,annualRent:9120,annualPayment:4500,
    surplus:385,annualSurplus:4620,yieldOnValue:9120 / 75000,coverage:760 / 375
  });
  assert.equal(c.net,null);
  assert.equal(c.debtRatio,null);
  assert.equal(c.payment,null);
  assert.equal(c.annualCashflow,null);
  assert.equal(c.monthlyCashflow,null);
  assert.equal(c.realMonthly,null);
  assert.equal(c.realAnnual,7200);
});

test('refuse une consolidation EUR/CHF sans taux documenté',()=>{
  const data = sampleDossier();
  const second = structuredClone(data.properties[0]);
  second.id = 'bien-chf';
  second.currency = 'CHF';
  data.properties.push(second);
  assert.equal(consolidate(data).value,null);
  assert.equal(convert(100,'CHF','EUR',{eurPerChf:1.04,date:'2025-12-01'}),null);
  data.settings.fx = {eurPerChf:1.04,date:'2025-12-01',source:'Source fictive'};
  assert.equal(consolidate(data).value,153000);
  assert.equal(convert(104,'EUR','CHF',data.settings.fx),100);
});

test('préserve les valeurs nulles et distingue les inventaires vides du nombre inconnu',()=>{
  assert.equal(sum([0,null]),null);
  assert.equal(consolidate(placeholder).count,null);
  const data = sampleDossier();
  assert.equal(consolidate({...data,properties:[]}).count,0);
  assert.equal(propertyMetrics({currency:'EUR',loans:[],investment:null,rental:null},data.settings).debt,0);
  assert.equal(propertyMetrics({currency:'EUR',loans:null},data.settings).debt,null);
});

test('contrôle le schéma, les dates partielles, les doublons et les justificatifs associés',()=>{
  const data = sampleDossier();
  assert.deepEqual(validateDossier(data),[]);
  data.properties[0].acquiredAt = '2025-02-31';
  data.documents[0].propertyId = 'inconnu';
  assert.deepEqual(validateDossier(data),['properties[0].acquiredAt','documents[0].propertyId']);
  data.properties.push(data.properties[0]);
  assert.ok(validateDossier(data).includes('properties'));
});

test('contrôle des résultats attendus dans le stockage privé local',async t=>{
  const privateDir = fileURLToPath(new URL('../private/',import.meta.url));
  let expected;
  try {
    expected = await readJson(join(privateDir,'expected.json'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return t.skip('Jeu de contrôle privé absent');
  }
  const c = consolidate(await loadDossier(privateDir));
  const digits = n => n == null ? null : Number((100 * n).toFixed(2));
  assert.deepEqual({
    count:c.count,area:c.area,value:c.value,credit:c.reported.credit,rent:c.reported.rent,
    annualRent:c.reported.annualRent,payment:c.reported.payment,annualPayment:c.reported.annualPayment,
    surplus:c.reported.surplus,annualSurplus:c.reported.annualSurplus,
    yieldPercent:digits(c.reported.yieldOnValue),coveragePercent:digits(c.reported.coverage),
    debt:c.debt,net:c.net,ltvPercent:digits(c.ltv),netSharePercent:digits(c.netShare),
    cashflow:c.monthlyCashflow,realAnnual:c.realAnnual,forecast:c.forecast,
    properties:c.rows.map(({property,metrics}) => ({
      id:property.id,debt:metrics.debt,net:metrics.net,principal:metrics.loanMetrics[0]?.principal ?? null,
      price:property.investment?.price ?? null,rate:metrics.loanMetrics[0]?.rate ?? null,
      latent:metrics.latent,photos:property.photos?.length ?? 0
    }))
  },expected);
});
