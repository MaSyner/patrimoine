import { consolidate, expenseKeys, known, sum } from '../finance.js';
import { categories } from '../model.js';
import { badge, button, card, chart, date, esc, group, header, icon, illustration, list, missing,
  note, percent, photo, price, prose, routeLink, show, units } from './ui.js';

const modeLabel = { long:'Longue durée', short:'Courte durée', other:'Autre mode' };
const statusLabel = { estimated:'Estimé', pending:'À confirmer', forecast:'Prévisionnel', actual:'Constaté', confirmed:'Confirmé' };
const expenseLabels = ['Charges de copropriété','Taxe foncière','Assurances','Gestion','Entretien',
  'Commissions des plateformes','Frais de courte durée hors commissions','Autres charges'];

const displayName = p => p.name ?? 'Bien immobilier';

function evidence(records) {
  const entries = Object.entries(records ?? {});
  if (!entries.length) return '';
  const labels = {
    'valuation.current':'Valorisation', 'loans.reportedAmount':'Montants des crédits', 'loans.reportedMonthlyPayment':'Mensualités',
    'rental.reportedMonthlyGross':'Loyer mensuel', 'employment.monthlyNet':'Revenus professionnels', 'employment.annualNet':'Revenus professionnels annuels',
    'rental.actualAnnualGross':'Revenus réels annuels', 'rental.forecastAnnualGross':'Revenus prévisionnels', 'loans.remainingPrincipal':'Capital restant dû'
  };
  return '<details class="evidence" open><summary>Sources et statut des données</summary>' + list(entries.map(([field, item]) =>
    [labels[field] ?? field, badge(statusLabel[item.status]) + ' ' + date(item.date) + ' · ' + show(item.source)])) + '</details>';
}

function tenure(since, asOf) {
  if (!since || !asOf || since > asOf) return missing;
  const [startYear,startMonth,startDay] = since.split('-').map(Number);
  const [endYear,endMonth,endDay] = asOf.split('-').map(Number);
  const months = (endYear - startYear) * 12 + endMonth - startMonth - Number(endDay < startDay);
  return units(months,'mois');
}

function metrics(items) {
  return '<div class="metrics">' + items.map(([label,value,detail,glyph]) =>
    '<section class="metric">' + icon(glyph) + '<h2>' + esc(label) + '</h2><strong>' + value +
    '</strong><p>' + esc(detail) + '</p></section>').join('') + '</div>';
}

function cards(data) {
  if (!data.properties?.length) return card('Inventaire des biens', data.properties
    ? note('Aucun bien déclaré.') : note('Inventaire à renseigner.'));
  return '<div class="property-grid">' + data.properties.map(p => {
    const href = routeLink('/patrimoine/' + p.id);
    const cover = p.photos?.[0];
    return '<article class="property-card">' + photo(cover,cover?.alt ?? displayName(p)) +
      '<div class="property-body"><div class="property-meta"><span>' + icon('pin') + show(p.location) +
      '</span></div><h3><a href="' + href + '">' + esc(displayName(p)) + '</a></h3><div class="property-specs">' +
      show(p.type) + ' <span>·</span> ' + units(p.area,'m²') + ' <span>·</span> ' + show(p.rental?.type) +
      '</div><div class="property-end"><div><small>Valorisation estimée</small><strong>' +
      price(p.valuation?.current,p.currency) + '</strong></div><a class="round-link" aria-label="Voir la fiche ' +
      esc(displayName(p)) + '" href="' + href + '">' + icon('arrow') + '</a></div></div></article>';
  }).join('') + '</div>';
}

export function home(data,c) {
  const name = data.borrower.name;
  return '<div class="wrap main-wrap"><section class="hero">' + illustration() +
    '<div class="hero-content"><p class="eyebrow"><span></span>Dossier de présentation bancaire</p><h1>Patrimoine<br><em>immobilier' +
    (name ? ' de ' + esc(name) : '') + '</em></h1><p>' +
    esc(data.borrower.introduction ?? 'Vue d’ensemble du patrimoine immobilier, de ses financements et de son exploitation locative.') +
    '</p><div class="hero-actions">' + button('#/patrimoine','Découvrir le patrimoine','arrow','gold') +
    button('#/synthese','Lire la synthèse','arrow','outline') + '</div></div></section>' +
    '<div class="section-head"><div><p class="eyebrow">Vue consolidée</p><h2>Les chiffres clés</h2></div><div class="last-update">' +
    icon('calendar') + '<span>Actualisation · ' + date(data.updatedAt) + '</span></div></div>' +
    metrics([
      ['Biens immobiliers',units(c.count), known(c.area) ? new Intl.NumberFormat('fr-FR').format(c.area) + ' m² habitables' : 'Surface à renseigner','building'],
      ['Valorisation estimée',price(c.value,data.settings.currency),'Estimation déclarative à justifier','layers'],
      ['Loyers mensuels',price(c.reported.rent,data.settings.currency),'Loyers actuels du portefeuille','trend'],
      ['Patrimoine immobilier net',price(c.net,data.settings.currency),'Selon le capital restant dû','building']
    ]) +
    '<div class="section-head"><div><p class="eyebrow">Immobilier</p><h2>Le patrimoine en détail</h2></div>' +
    '<a class="text-link" href="#/patrimoine">Voir les fiches ' + icon('arrow') + '</a></div>' + cards(data) +
    '<div class="section-head"><div><p class="eyebrow">Financements et loyers</p><h2>Situation financière</h2></div>' +
    '<a class="text-link" href="#/finances">Voir la situation consolidée ' + icon('arrow') + '</a></div>' +
    group(card('Loyers et mensualités',reportedTable(data,c,false)),card('Valeur et dette',wealthTable(data,c))) + '</div>';
}

export function profile(data,print = false) {
  const b = data.borrower, e = b.employment ?? {};
  const pay = x => price(x,e.currency);
  const events = [
    ...(b.timeline ?? []),
    ...(data.properties ?? []).filter(p => p.acquiredAt).map(p => ({
      date:p.acquiredAt,title:'Acquisition · ' + displayName(p),description:p.location
    }))
  ].sort((a,b) => a.date.localeCompare(b.date));
  return header('Profil emprunteur','Situation professionnelle, revenus et parcours immobilier.','Emprunteur',print) +
    group(card('Situation professionnelle',list([
      ['Identité',show(b.name)],['Employeur',show(e.employer)],['Fonction',show(e.role)],
      ['Contrat',show(e.contract)],['En poste depuis',date(e.since)],['Ancienneté à l’actualisation',tenure(e.since,data.updatedAt)]
    ]) + (b.portrait ? photo(b.portrait,b.portrait.alt ?? b.name) : '')),
    card('Revenus professionnels',list([
      ['Revenu net mensuel',pay(e.monthlyNet)],['Revenu net annuel',pay(e.annualNet)],
      ['Revenus complémentaires mensuels',pay(e.additionalMonthlyNet)],['Revenus complémentaires annuels',pay(e.additionalAnnualNet)]
    ]) + evidence(b.evidence))) +
    group(card('Expérience immobilière','<h3>Investissement immobilier</h3>' + prose(b.experience) +
      '<h3>Location courte durée</h3>' + prose(b.shortLetExperience)),
    card('Parcours',events.length ? '<ol class="timeline">' + events.map(event =>
      '<li><time>' + date(event.date) + '</time><strong>' + esc(event.title) + '</strong>' +
      (event.description ? prose(event.description) : '') + '</li>').join('') + '</ol>' : prose(null)));
}

export function portfolio(data,c) {
  return header('Patrimoine immobilier','Consultez les caractéristiques, la valorisation et le financement de chaque bien.','Inventaire') +
    '<div class="inventory-line"><span>' + icon('building') + ' ' + units(c.count) + ' biens</span><span>' +
    icon('ruler') + ' ' + units(c.area,'m²') + ' habitables</span><span>' +
    icon('layers') + ' ' + price(c.value,data.settings.currency) + ' de valorisation estimée</span></div>' + cards(data);
}

function printProperty(p,m) {
  const money = n => price(n,p.currency);
  const cover = p.photos?.[0], rental = p.rental ?? {};
  const funding = m.loanMetrics.flatMap((loan,index) => {
    const suffix = m.loanMetrics.length > 1 ? ' · Crédit ' + (index + 1) : '';
    return [['Montant initial de l’emprunt' + suffix,money(loan.principal)],['Taux d’intérêt' + suffix,percent(loan.rate)],
      ['Assurance emprunteur' + suffix,money(loan.monthlyInsurance)]];
  });
  return '<header class="print-property-heading"><p class="eyebrow">Fiche immobilière</p><h2>' +
    esc(displayName(p)) + '</h2><p>' + show(p.location) + '</p></header>' +
    (cover ? '<div class="print-property-photo">' +
      photo(cover,cover.alt ?? displayName(p),'(max-width: 790px) 100vw, 50vw',true) + '</div>' : '') +
    group(card('Valorisation et dette',list([
      ['Valorisation déclarative',money(p.valuation?.current)],['Capital restant dû',money(m.debt)],['Patrimoine immobilier net',money(m.net)],
      ['Ratio dette sur valeur',percent(m.ltv)],['Part nette de la valorisation',percent(m.netShare)]])),
    card('Caractéristiques',list([
      ['Type',show(p.type)],['Surface habitable',units(p.area,'m²')],['Nombre de pièces',units(p.rooms)],
      ['Acquisition',date(p.acquiredAt)],['Annexes',show(p.features?.join(' · ') || null)]]))) +
    group(card('Investissement et crédit',list([
      ['Prix d’acquisition',money(p.investment?.price)],...funding,
      ['Mensualité de crédit',money(m.reportedPayment ?? m.payment)],['Plus-value latente indicative',money(m.latent)]])),
    card('Exploitation locative',list([
      ['Type de location',show(rental.type)],['Mode d’exploitation',show(modeLabel[rental.mode])],['Loyer mensuel',money(m.reportedRent)],
      ['Loyers annuels constatés',money(m.annualRevenue)],['Charges annuelles constatées',money(m.expenses)],
      ['Cashflow mensuel avant fiscalité',money(m.monthlyCashflow)]]))) +
    note('Capital restant dû et montants mensuels selon les informations du propriétaire. Justificatifs et dates de référence sur demande.');
}

export function property(row,data,print = false) {
  const { property: p, metrics: m } = row;
  if (print) return printProperty(p,m);
  const i = p.investment ?? {}, v = p.valuation ?? {}, r = p.rental ?? {};
  const money = n => price(n,p.currency);
  const documents = (data.documents ?? []).filter(doc => doc.propertyId === p.id);
  return '<a class="text-link back" href="#/patrimoine">← Retour au patrimoine</a>' +
    header(displayName(p),p.location ?? '',p.type ?? 'Bien immobilier') +
    '<div class="gallery">' + (p.photos?.length
      ? p.photos.map(image => '<a href="./media/' + image.asset + '-large.webp" target="_blank" rel="noopener" ' +
          'aria-label="Agrandir ' + esc(image.alt ?? displayName(p)) + '">' +
          photo(image,image.alt ?? displayName(p),'(max-width: 790px) 100vw, 50vw') + '</a>').join('') : photo()) + '</div>' +
    group(card('Caractéristiques',list([
      ['Localisation',show(p.location)],['Type de bien',show(p.type)],['Surface habitable',units(p.area,'m²')],
      ['Nombre de pièces',units(p.rooms)],['Date d’acquisition',date(p.acquiredAt)],
      ['Mode d’exploitation',show(modeLabel[r.mode])],['Type de location',show(r.type)],
      ['Annexes et caractéristiques',show(p.features?.join(' · ') || null)]
    ]) + (p.description ? prose(p.description) : '')),
    card('Investissement initial',list([
      ['Prix d’acquisition',money(i.price)],['Frais de notaire',money(i.notary)],['Frais d’agence',money(i.agency)],
      ['Coût total d’acquisition',money(m.acquisition)],['Travaux',money(i.works)],['Mobilier et équipements',money(i.furniture)],
      ['Montant total investi',money(m.invested)],['Apport personnel',money(i.equity)]
    ]))) +
    group(card('Valorisation patrimoniale',list([
      ['Valorisation déclarative',money(v.current)],['Date de l’estimation',date(v.date)],
      ['Source de l’estimation',show(v.source)],['Évolution depuis l’achat',money(m.appreciation)],
      ['Évolution en pourcentage',percent(m.appreciationRate)],['Capital restant dû',money(m.debt)],
      ['Valeur patrimoniale nette',money(m.net)],['Ratio dette sur valeur',percent(m.ltv)],
      ['Part nette de la valorisation',percent(m.netShare)],['Plus-value latente indicative',money(m.latent)]
    ]) + evidence(p.evidence)),
    card('Financement',m.loanMetrics.length ? m.loanMetrics.map((loan,index) =>
      (m.loanMetrics.length > 1 ? '<h3>Crédit ' + (index + 1) + '</h3>' : '') + list([
        ['Banque',show(loan.bank)],
        ...(known(loan.reportedAmount) ? [['Autre montant de crédit communiqué',money(loan.reportedAmount)]] : []),
        ['Montant initial de l’emprunt',money(loan.principal)],['Taux',percent(loan.rate)],
        ['Durée initiale',units(loan.initialMonths,'mois')],['Durée restante',units(loan.remainingMonths,'mois')],
        ['Capital restant dû',money(loan.remainingPrincipal)],['Mensualité de crédit',money(loan.reportedMonthlyPayment)],
        ['Mensualité hors assurance',money(loan.monthlyPrincipalInterest)],['Assurance emprunteur',money(loan.monthlyInsurance)],
        ['Mensualité assurance comprise',money(loan.payment)],['Fin du crédit',date(loan.endsAt)]
      ])).join('') : note(Array.isArray(p.loans) ? 'Aucun financement déclaré.' : 'Financement à renseigner.'))) +
    group(card('Exploitation locative',list([
      ['Loyer mensuel',money(m.reportedRent)],['Loyer mensuel constaté',money(m.monthlyRevenue)],
      ['Revenus annuels constatés',money(m.annualRevenue)],['Revenus annuels prévisionnels',money(m.forecast)],
      ['Taux d’occupation',percent(r.occupancy)],['Rentabilité brute sur coût investi',percent(m.grossYield)],
      ['Rentabilité nette avant fiscalité',percent(m.netYield)],['Cashflow mensuel avant fiscalité',money(m.monthlyCashflow)],
      ['Cashflow annuel avant fiscalité',money(m.annualCashflow)]
    ])), card('Charges locatives annuelles',list(expenseKeys.map((key,index) =>
      [expenseLabels[index],money(data.settings.actualYear ? r.annualExpenses?.[key] : null)])))) +
    card('Justificatifs du bien', documentRows(documents), 'document-panel');
}

function reportedTable(data,c,all = true) {
  const currency = data.settings.currency, r = c.reported, money = n => price(n,currency);
  const short = [
    ...(known(r.credit) ? [['Autres montants de crédit communiqués',money(r.credit)]] : []),
    ['Loyers mensuels',money(r.rent)],
    ['Loyers annualisés · extrapolation',money(r.annualRent)],['Mensualités de crédit',money(r.payment)],
    ['Excédent mensuel avant charges et fiscalité',money(r.surplus)]
  ];
  return list(all ? [...short,['Remboursements annualisés',money(r.annualPayment)],
    ['Excédent annuel avant charges et fiscalité',money(r.annualSurplus)],
    ['Rendement brut sur valorisation',percent(r.yieldOnValue)],['Couverture des échéances par les loyers',percent(r.coverage)]
  ] : short) + note('Les montants annualisés extrapolent les montants mensuels sur douze mois. Les encaissements et la ventilation de l’assurance restent à documenter.');
}

function wealthTable(data,c) {
  const money = n => price(n,data.settings.currency);
  return list([
    ['Valorisation estimée',money(c.value)],['Capital restant dû',money(c.debt)],['Patrimoine immobilier net',money(c.net)],
    ['Ratio dette sur valeur',percent(c.ltv)],['Part nette de la valorisation',percent(c.netShare)]
  ]);
}

function actualTable(data,c) {
  const money = n => price(n,data.settings.currency);
  return list([
    ['Revenus locatifs mensuels constatés',money(c.realMonthly)],['Revenus locatifs annuels constatés',money(c.realAnnual)],
    ['Revenus locatifs annuels prévisionnels',money(c.forecast)],['Cashflow mensuel avant fiscalité',money(c.monthlyCashflow)]
  ]);
}

function history(data,c,key) {
  const rows = c.rows;
  const series = row => row.property.rental?.[key] ?? [];
  const periods = [...new Set(rows.flatMap(row => series(row).map(entry => entry.period)))].sort();
  return periods.map(period => [
    typeof period === 'string' ? new Intl.DateTimeFormat('fr-FR',{month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(period + '-01')) : String(period),
    c.pool(row => series(row).find(x => x.period === period)?.amount)
  ]);
}

export function rentals(data,c,print = false) {
  const money = n => price(n,data.settings.currency);
  const s = data.settings;
  const rentalPeriods = ['Mois constaté : ' + (s.actualMonth ?? 'à renseigner'),
    'année constatée : ' + (s.actualYear ?? 'à renseigner'), 'année prévisionnelle : ' + (s.forecastYear ?? 'à renseigner')];
  const heading = header('Exploitation locative','Revenus par bien, charges et performance avant fiscalité.','Performance',print);
  const overview = group(card('Revenus locatifs',list([
      ['Loyers mensuels',money(c.reported.rent)],['Annualisé · extrapolation',money(c.reported.annualRent)],
      ['Mensuel constaté',money(c.realMonthly)],['Annuel constaté',money(c.realAnnual)],['Annuel prévisionnel',money(c.forecast)]
    ]) + note(rentalPeriods.join(' · ') + '.')),chart('Loyers mensuels par bien',c.rows.map(({property:p,metrics:m}) =>
      [displayName(p),c.convertToBase(m.reportedRent,p.currency)]),money));
  if (print) return heading + overview + group(card('Charges et performance',list([
    ['Charges annuelles constatées',money(c.expenses)],['Résultat annuel d’exploitation',money(c.operating)],
    ['Cashflow annuel avant fiscalité',money(c.annualCashflow)]])),
    chart('Historique annuel constaté',history(data,c,'annualHistory'),money));
  return heading + overview +
    group(...c.modes.map(m => card(modeLabel[m.mode],list([
      ['Revenus bruts mensuels constatés',money(m.monthly)],['Revenus bruts annuels constatés',money(m.annual)],
      ['Revenus annuels prévisionnels',money(m.forecast)],['Charges annuelles',money(m.expenses)],
      ...(m.mode === 'short' ? [['Commissions des plateformes',money(m.commissions)],
        ['Revenus après commissions',money(m.afterPlatform)]] : []),
      ['Résultat d’exploitation annuel',money(m.operating)]
    ])))) +
    group(chart('Historique mensuel constaté et saisonnalité',history(data,c,'monthlyHistory'),money),
      chart('Historique annuel constaté',history(data,c,'annualHistory'),money),
      chart('Revenus annuels constatés par bien',c.rows.map(({property:p,metrics:m}) => [displayName(p),c.convertToBase(m.annualRevenue,p.currency)]),money),
      chart('Revenus et charges annuels constatés',[['Revenus bruts',c.realAnnual],['Charges d’exploitation',c.expenses,'gold-bar']],money),
      chart('Cashflow annuel avant fiscalité par bien',c.rows.map(({property:p,metrics:m}) => [displayName(p),c.convertToBase(m.annualCashflow,p.currency)]),money),
      card('Occupation et perspectives',list(c.rows.map(({property:p}) => [displayName(p),percent(p.rental?.occupancy)])) + prose(data.outlook)));
}

export function finances(data,c,print = false) {
  const money = n => price(n,data.settings.currency);
  const s = data.settings;
  const loanRows = c.rows.flatMap(({property,metrics}) => metrics.loanMetrics.map(loan => ({property,loan})));
  const loanPeriods = [...new Set(loanRows.flatMap(({loan}) => (loan.balanceHistory ?? []).map(item => item.period)))].sort();
  const heading = header('Situation financière','Valorisation du patrimoine, financements et équilibres mensuels.','Vue consolidée',print);
  const highlights = metrics([
      ['Valorisation estimée',money(c.value),'Estimations déclaratives à justifier','building'],
      ['Capital restant dû',money(c.debt),'Soldes confirmés par le propriétaire','layers'],
      ['Patrimoine net',money(c.net),'Valorisation moins dette confirmée','building'],
      ['Excédent mensuel indicatif',money(c.reported.surplus),'Avant charges et fiscalité','trend']
    ]);
  const overview = group(card('Loyers et mensualités',reportedTable(data,c)),card('Valeur et dette',wealthTable(data,c)));
  const debtSplit = chart('Répartition entre dette et valeur nette',[
    ['Capital restant dû',c.debt,'gold-bar'],['Patrimoine net',c.net]],money);
  const debtByProperty = chart('Capitaux restants dus par bien',c.rows.map(({property:p,metrics:m}) =>
    [displayName(p),c.convertToBase(m.debt,p.currency)]),money);
  if (print) return heading + highlights + overview + group(debtSplit,debtByProperty);
  return heading + highlights + overview +
    group(card('Exploitation documentée',actualTable(data,c)),card('Revenus et charges du foyer',list([
      ['Revenus professionnels mensuels',money(c.professionalMonthly)],['Revenus professionnels annuels',money(c.professionalAnnual)],
      ['Revenus complémentaires mensuels',money(c.additionalMonthly)],['Autres dettes mensuelles',money(c.otherDebt)],
      ['Mensualités confirmées, assurance comprise',money(c.payment)],['Charges récurrentes mensuelles',money(c.recurringExpenses)],
      ['Cashflow annuel avant fiscalité',money(c.annualCashflow)],
      ['Taux d’endettement indicatif',percent(c.debtRatio)],['Reste à vivre indicatif',money(c.residual)]
    ]))) +
    group(chart('Répartition de la valorisation',c.rows.map(({property:p}) => [displayName(p),c.convertToBase(p.valuation?.current,p.currency)]),money),
      debtSplit,debtByProperty,
      chart('Composition des revenus mensuels',[['Professionnels nets',c.professionalMonthly],['Complémentaires nets',c.additionalMonthly],
        ['Loyers constatés',c.realMonthly]],money),
      chart('Composition des charges annuelles',expenseKeys.map((key,index) => [expenseLabels[index],s.actualYear ?
        c.pool(row => row.property.rental?.annualExpenses?.[key]) : null]),money),
      card('Échéancier des crédits',loanRows.length ? list(loanRows.map(({property:p,loan}) =>
        [displayName(p) + (loan.bank ? ' · ' + loan.bank : ''),date(loan.endsAt) + ' · ' + price(loan.payment ?? loan.reportedMonthlyPayment,p.currency) + ' / mois'])) : prose(null)),
      chart('Évolution du capital restant dû',loanPeriods.map(period => [period,
        data.properties?.every(p => Array.isArray(p.loans)) ? sum(loanRows.map(({property:p,loan}) =>
          c.convertToBase(loan.balanceHistory?.find(entry => entry.period === period)?.amount,p.currency))) : null]),money)) +
    card('Méthodes et hypothèses',list([
      ['Devise de consolidation',esc(s.currency)],['Taux de change',s.fx ? units(s.fx.eurPerChf,'EUR pour 1 CHF') +
        ' · ' + date(s.fx.date) + ' · ' + esc(s.fx.source) : missing],
      ['Part des revenus locatifs retenue pour le taux d’endettement',percent(s.rentalIncomeWeight)],
      ['Ratio dette sur valeur','Capital restant dû ÷ valorisation estimée'],
      ['Part nette de la valorisation','Patrimoine immobilier net ÷ valorisation estimée'],
      ['Rendement brut sur valorisation','Loyers mensuels × 12 ÷ valorisation estimée'],
      ['Couverture des échéances','Loyers mensuels ÷ mensualités de crédit'],
      ['Taux d’endettement indicatif','Mensualités confirmées avec assurance et autres crédits ÷ revenus retenus'],
      ['Cashflow avant fiscalité','Loyers constatés − charges d’exploitation − remboursements de la période']
    ]) + note('La pondération des loyers relève de l’hypothèse choisie. Chaque établissement applique ses propres critères.'),'methods');
}

function documentRows(rows) {
  if (!rows.length) return note('Disponibilité à confirmer sur demande.');
  const knownCategories = [...new Set(rows.map(doc => doc.category))];
  return '<ul class="documents">' + knownCategories.map(category => {
    const available = rows.some(doc => doc.category === category && doc.onRequest === true);
    return '<li><span class="doc-icon">' + icon('file') + '</span><div class="doc-info"><strong>' +
      esc(categories[category]) + '</strong></div>' + badge(available ? 'Sur demande' : 'À confirmer',available ? 'ready' : '') + '</li>';
  }).join('') + '</ul>';
}

export function documents(data,print = false) {
  const rows = data.documents ?? [];
  return header('Justificatifs sur demande','Consultez les catégories de pièces et contactez la personne qui vous a transmis le dossier pour en demander une copie.','Justificatifs',print) +
    card('Catégories de justificatifs',documentRows(Object.keys(categories).map(category => ({
      category, onRequest:rows.some(doc => doc.category === category && doc.onRequest === true)
    }))), 'document-panel');
}

const bullet = items => items?.length ? '<ul class="review-list">' + items.map(item =>
  '<li>' + esc(item) + '</li>').join('') + '</ul>' : prose(null);

export function review(data,c,print = false) {
  const money = n => price(n,data.settings.currency);
  const r = data.review ?? {};
  return header('Synthèse bancaire','Situation communiquée, éléments justifiés et points de validation.','Lecture du dossier',print) +
    group(card('Situation patrimoniale',list([
      ['Biens recensés',units(c.count)],['Surface habitable',units(c.area,'m²')],['Valorisation déclarative',money(c.value)],
      ['Capital restant dû',money(c.debt)],['Valeur nette',money(c.net)],
      ['Ratio dette sur valeur',percent(c.ltv)],['Part nette de la valorisation',percent(c.netShare)]
    ]) + bullet(r.strengths)),card('Revenus et remboursement',list([
      ['Revenus professionnels mensuels',money(c.professionalMonthly)],['Stabilité des revenus',show(data.borrower.incomeStability)],['Loyers mensuels',money(c.reported.rent)],
      ['Mensualités de crédit',money(c.reported.payment)],['Couverture indicative des mensualités',percent(c.reported.coverage)],
      ['Taux d’endettement indicatif',percent(c.debtRatio)],['Reste à vivre indicatif',money(c.residual)]
    ]) + note('La capacité de remboursement reste à évaluer sur pièces.'))) +
    group(card('Expérience et performance locative',prose(data.borrower.experience) + list([
      ['Loyers annualisés',money(c.reported.annualRent)],
      ['Excédent mensuel avant charges et fiscalité',money(c.reported.surplus)],
      ['Excédent annuel avant charges et fiscalité',money(c.reported.annualSurplus)],
      ['Cashflow mensuel avant fiscalité',money(c.monthlyCashflow)],['Rendement brut indicatif sur valorisation',percent(c.reported.yieldOnValue)]
    ])),card('Perspectives',bullet(r.outlook))) +
    card('Points restant à confirmer',bullet(r.risks));
}

export function printDossier(data,c) {
  return '<div class="wrap print-package"><div class="print-tools"><a href="#/" class="text-link">← Retour au dossier</a>' +
    '<button type="button" class="button gold" data-print>Imprimer / Enregistrer en PDF ' + icon('print') + '</button></div>' +
    '<section class="print-cover"><p class="eyebrow">Dossier de présentation bancaire</p><h1>Dossier patrimonial<br><em>' + show(data.borrower.name) +
    '</em></h1><p>Dossier de présentation à destination des établissements bancaires</p><p>Actualisation · ' + date(data.updatedAt) +
    '</p>' + list([['Biens immobiliers',units(c.count)],['Valorisation déclarative',price(c.value,data.settings.currency)],
      ['Capital restant dû',price(c.debt,data.settings.currency)],
      ['Loyers mensuels',price(c.reported.rent,data.settings.currency)],
      ['Patrimoine immobilier net',price(c.net,data.settings.currency)]]) + '</section>' +
    '<section class="print-section">' + profile(data,true) + '</section>' +
    c.rows.map(row => '<section class="print-section">' + property(row,data,true) + '</section>').join('') +
    '<section class="print-section">' + rentals(data,c,true) + '</section>' +
    '<section class="print-section">' + finances(data,c,true) + '</section>' +
    '<section class="print-section">' + documents(data,true) + '</section>' +
    '<section class="print-section">' + review(data,c,true) + '</section></div>';
}

