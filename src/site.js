import { consolidate } from './finance.js';
import { button, header, shell } from './views/ui.js';
import { documents, finances, home, portfolio, printDossier, profile, property, rentals, review } from './views/dossier.js';

const path = () => window.location.hash.slice(1) || '/';
const wrap = body => '<div class="wrap main-wrap">' + body + '</div>';

export function renderPage(data, c, route) {
  switch (route) {
    case '/': return ['Vue d’ensemble',home(data,c)];
    case '/profil': return ['Profil emprunteur',wrap(profile(data))];
    case '/patrimoine': return ['Patrimoine immobilier',wrap(portfolio(data,c))];
    case '/exploitation': return ['Exploitation locative',wrap(rentals(data,c))];
    case '/finances': return ['Situation financière',wrap(finances(data,c))];
    case '/justificatifs': return ['Justificatifs',wrap(documents(data))];
    case '/synthese': return ['Synthèse bancaire',wrap(review(data,c))];
    case '/impression': return ['Dossier imprimable',printDossier(data,c)];
    default: {
      const row = c.rows.find(({property:p}) => route === '/patrimoine/' + p.id);
      if (row) return [row.property.name ?? 'Fiche immobilière',wrap(property(row,data))];
      return ['Page introuvable',wrap(header('Page introuvable','Cette adresse ne correspond à aucune rubrique.','Dossier patrimonial') +
        button('#/','Revenir au dossier'))];
    }
  }
}

async function start() {
  const app = document.getElementById('app');
  try {
    const response = await fetch(new URL('../data/dossier.json',import.meta.url));
    if (!response.ok) throw new Error('Dossier indisponible');
    const data = await response.json();
    const c = consolidate(data);

    function render(focus = false) {
      const route = path();
      const [title,body] = renderPage(data,c,route);
      document.title = title + ' · Dossier patrimonial';
      document.body.classList.toggle('print-view',route === '/impression');
      const active = route.startsWith('/patrimoine/') ? '/patrimoine' : route;
      app.innerHTML = shell({ active,body });
      if (focus) {
        window.scrollTo(0,0);
        document.getElementById('contenu').focus({ preventScroll:true });
      }
    }

    app.addEventListener('click',async event => {
      if (event.target.closest('[data-print]')) {
        const images = [...app.querySelectorAll('.print-property-photo img')];
        await Promise.allSettled(images.map(image => image.decode()));
        window.print();
      }
      if (event.target.closest('[data-skip]')) {
        event.preventDefault();
        document.getElementById('contenu').focus();
      }
    });
    app.addEventListener('change',event => {
      const control = event.target.closest('[data-chart-sort]');
      if (!control) return;
      const list = control.closest('.chart').querySelector('.bars');
      const items = [...list.children];
      items.sort((a,b) => {
        if (control.value === 'initial') return Number(a.dataset.order) - Number(b.dataset.order);
        if (!a.dataset.value || !b.dataset.value) return Number(!a.dataset.value) - Number(!b.dataset.value);
        const delta = Number(a.dataset.value) - Number(b.dataset.value);
        return (control.value === 'desc' ? -delta : delta) || Number(a.dataset.order) - Number(b.dataset.order);
      });
      list.append(...items);
    });
    window.addEventListener('hashchange',() => render(true));
    render();
  } catch {
    app.innerHTML = shell({ body:wrap(header('Dossier indisponible','Réessayez dans quelques instants.','Dossier patrimonial')) });
  }
}

if (typeof document !== 'undefined') void start();
