import './styles.css';
import { subscribe } from './state.js';
import { renderCity } from './screens/city.js';
import { renderAdd } from './screens/add.js';
import { renderReport } from './screens/report.js';
import { renderHistory } from './screens/history.js';
import { renderGoals } from './screens/goals.js';
import { renderSettings } from './screens/settings.js';

const routes = {
  shahar: { title: 'Shahar', render: renderCity },
  kiritish: { title: 'Yangi yozuv', render: renderAdd },
  hisobot: { title: 'Oylik hisobot', render: renderReport },
  tarix: { title: 'Tarix', render: renderHistory },
  maqsad: { title: 'Maqsadlar', render: renderGoals },
  sozlama: { title: 'Sozlamalar', render: renderSettings },
};
const view = document.getElementById('view');

function current() {
  const r = location.hash.replace(/^#\/?/, '').split('?')[0] || 'shahar';
  return routes[r] ? r : 'shahar';
}
function render() {
  const r = current();
  routes[r].render(view);
  document.querySelectorAll('[data-nav]').forEach((a) => {
    const on = a.dataset.nav === r;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  document.title = `${routes[r].title} — Pul Qal'a`;
}
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
subscribe(render);
render();

if (import.meta.env.PROD && 'serviceWorker' in navigator && !window.Capacitor) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
