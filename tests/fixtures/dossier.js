import { expenseKeys } from '../../src/finance.js';
import { placeholder } from '../../src/storage.js';

export function sampleDossier() {
  const dossier = structuredClone(placeholder);
  Object.assign(dossier.settings,{ actualMonth:'2025-12',actualYear:2025,forecastYear:2026,rentalIncomeWeight:0.7 });
  const monthlyExpenses = Object.fromEntries(expenseKeys.map((key,i) => [key,i === 0 ? 50 : 0]));
  const annualExpenses = Object.fromEntries(expenseKeys.map((key,i) => [key,i === 0 ? 600 : 0]));
  dossier.borrower.employment = {
    currency:'EUR',monthlyNet:2500,annualNet:30000,additionalMonthlyNet:0
  };
  dossier.borrower.otherMonthlyDebt = 0;
  dossier.borrower.monthlyHouseholdExpenses = 1000;
  dossier.properties = [{
    id:'bien-test', name:'Bien fictif', currency:'EUR', area:33, acquiredAt:'2020-06',
    investment:{ price:50000,notary:2000,agency:3000,works:4000,furniture:1000 },
    valuation:{current:75000}, photos:[{id:'p1',file:'essai.png',alt:'Image de test'}],
    loans:[{ id:'pret', principal:40000, remainingPrincipal:20000, monthlyPrincipalInterest:300,
      monthlyInsurance:50, reportedAmount:45000, reportedMonthlyPayment:375 }],
    rental:{ mode:'short',reportedMonthlyGross:760,actualMonthlyGross:900,actualAnnualGross:7200,
      forecastAnnualGross:8400,monthlyDebtService:350,annualDebtService:4200,monthlyExpenses,annualExpenses }
  }];
  dossier.documents = [
    { id:'releve-test', title:'Document fictif', category:'loans', propertyId:'bien-test', file:'essai.pdf', onRequest:true },
    { id:'sans-fichier', title:'Fichier à venir', category:'loans', propertyId:'bien-test', file:null, onRequest:true }
  ];
  return dossier;
}


