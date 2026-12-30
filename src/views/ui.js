import { known } from '../finance.js';

export const nav = [
  ['/', 'Vue d’ensemble', 'home'], ['/profil','Profil','person'], ['/patrimoine','Patrimoine','building'],
  ['/exploitation','Exploitation','trend'], ['/finances','Finances','layers'],
  ['/justificatifs','Justificatifs','folder'], ['/synthese','Synthèse','file']
];

const glyphs = {
  home:'M3 10 12 3l9 7v10H3z M9 20v-6h6v6', person:'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  building:'M3 21h18 M6 21V4h12v17 M9 8h1m4 0h1m-6 4h1m4 0h1m-5 9v-5h4v5',
  trend:'M3 17l6-6 4 4 8-9 M15 6h6v6', layers:'m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5',
  folder:'M3 6h7l2 3h9v10H3z', file:'M6 3h8l4 4v14H6z M14 3v5h4M9 12h6m-6 4h6',
  print:'M6 8V3h12v5 M6 17H3V9h18v8h-3 M6 14h12v7H6z M17 11h1',
  lock:'M6 10h12v10H6z M8 10V7a4 4 0 0 1 8 0v3 M12 14v2',
  arrow:'M4 12h15m-6-6 6 6-6 6', logout:'M11 4H4v16h7 M9 12h12m-5-5 5 5-5 5',
  calendar:'M4 6h16v14H4z M8 3v6m8-6v6M4 11h16',
  pin:'M19 10c0 5-7 10-7 10s-7-5-7-10a7 7 0 1 1 14 0ZM12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z',
  ruler:'M3 16 16 3l5 5L8 21z M7 12l2 2m1-5 2 2m1-5 2 2',
  menu:'M4 6h16M4 12h16M4 18h16'
};

export const icon = (name) => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="' + glyphs[name] + '"/></svg>';
export const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
export const missing = '<span class="missing">À renseigner</span>';
export const show = value => value == null ? missing : esc(value);
export const note = value => '<p class="note">' + esc(value) + '</p>';
const number = new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2});
const percentages = new Intl.NumberFormat('fr-FR',{style:'percent',maximumFractionDigits:2,minimumFractionDigits:2});
const calendar = new Intl.DateTimeFormat('fr-FR',{dateStyle:'long',timeZone:'UTC'});
const calendarMonth = new Intl.DateTimeFormat('fr-FR',{month:'long',year:'numeric',timeZone:'UTC'});
export const units = (value,suffix = '') => known(value) ? esc(number.format(value) + (suffix ? ' ' + suffix : '')) : missing;
export const price = (value,currency) => units(value,currency === 'EUR' ? '€' : currency || '');
export const percent = value => known(value) ? esc(percentages.format(value)) : missing;
export const date = value => value ? esc(value.length === 7 ? calendarMonth.format(new Date(value + '-01')) : calendar.format(new Date(value))) : missing;
export const badge = (value, variant = '') => '<span class="badge ' + variant + '">' + esc(value) + '</span>';

export const list = (rows) => '<dl class="facts">' + rows.map(([label,value]) =>
  '<div><dt>' + esc(label) + '</dt><dd>' + value + '</dd></div>').join('') + '</dl>';
export const card = (title,html, className = '') => '<section class="panel ' + className + '"><h2>' + esc(title) + '</h2>' + html + '</section>';
export const group = (...cells) => '<div class="columns">' + cells.join('') + '</div>';
export const prose = value => '<p class="prose">' + show(value) + '</p>';
export const button = (href,label,glyph = 'arrow',type = '') => '<a class="button ' + type + '" href="' + href + '">' + esc(label) + icon(glyph) + '</a>';

export function chart(title, rows, format, noData = 'Données à renseigner pour cette visualisation.') {
  const values = rows.map(row => row[1]).filter(known);
  const max = Math.max(1, ...values.map(Math.abs));
  const content = values.length ? '<ul class="bars">' + rows.map(([label,value,tone = ''],index) =>
    '<li data-order="' + index + '" data-value="' + (known(value) ? value : '') + '"><div><span>' + esc(label) + '</span><strong>' + format(value) + '</strong></div>' +
    (known(value) ? '<meter class="' + tone + (value < 0 ? ' negative' : '') + '" aria-label="' + esc(label) +
      '" min="0" max="' + max + '" value="' + Math.abs(value) + '"></meter>' : '') + '</li>').join('') +
      '</ul>' : '<div class="chart-empty">' + icon('trend') + '<p>' + esc(noData) + '</p></div>';
  const controls = values.length > 1 ? '<label class="chart-controls">Ordre des valeurs <select data-chart-sort>' +
    '<option value="initial">Dossier</option><option value="desc">Décroissant</option><option value="asc">Croissant</option>' +
    '</select></label>' : '';
  return card(title,controls + content,'chart');
}

export function header(title,desc,eyebrow,print = false) {
  const tag = print ? 'h2' : 'h1';
  return '<header class="page-heading"><p class="eyebrow">' + esc(eyebrow) + '</p><' + tag + '>' +
    esc(title) + '</' + tag + '><p>' + esc(desc) + '</p></header>';
}

export function photo(image,alt,sizes = '(max-width: 530px) 100vw, (max-width: 790px) 50vw, 33vw',eager = false) {
  if (!image?.asset || !/^photo-\d+$/.test(image.asset)) {
    return '<div class="photo-reserve"><span>' + icon('building') + 'Photographie à ajouter</span></div>';
  }
  const base = './media/' + image.asset;
  return '<img class="property-image" src="' + base + '-large.webp" srcset="' + base + '-small.webp ' +
    image.smallWidth + 'w' + (image.largeWidth === image.smallWidth ? '' : ', ' + base + '-large.webp ' +
    image.largeWidth + 'w') + '" sizes="' + esc(sizes) + '" width="' + image.largeWidth + '" height="' +
    image.largeHeight + '" alt="' + esc(alt) + '" loading="' + (eager ? 'eager' : 'lazy') + '" decoding="async">';
}

export function emblem() {
  return '<div class="brand-mark" aria-hidden="true">G</div><div class="brand-label"><strong>Patrimoine</strong><small>DOSSIER BANCAIRE</small></div>';
}

export function illustration() {
  return '<div class="architecture" aria-hidden="true"><div class="arch-outline"></div><div class="arch-windows"></div><div class="arch-side"></div><div class="arch-grid"></div><div class="arch-stamp">G</div></div>';
}

export const routeLink = path => '#' + path;

export function shell({ active, body }) {
  const links = nav.map(([path,label,glyph]) => '<a href="' + routeLink(path) + '"' +
    (path === active ? ' aria-current="page"' : '') + '>' + icon(glyph) + '<span>' + esc(label) + '</span></a>').join('');
  return '<a class="skip" href="#contenu" data-skip>Aller au contenu</a><header class="site-header"><div class="wrap masthead">' +
    '<a class="brand" href="#/">' + emblem() + '</a><div class="mast-actions">' +
    button('#/impression','Version PDF','print','ghost') + '</div></div></header>' +
    '<div class="navigation"><div class="wrap"><details class="mobile-nav"><summary>' + icon('menu') +
    ' Rubriques</summary><nav aria-label="Rubriques mobiles">' + links +
    '</nav></details><nav class="desktop-nav" aria-label="Rubriques principales">' + links + '</nav></div></div>' +
    '<main id="contenu" tabindex="-1">' + body + '</main><footer class="site-footer"><div class="wrap">' +
    '<span>Dossier patrimonial · Présentation bancaire</span></div></footer>';
}
