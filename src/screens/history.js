import { getState, deleteTx } from '../state.js';
import { som, monthKey, monthLabel, dateLabel, esc, catById } from '../format.js';
import { toast } from '../ui.js';

let filter = 'all';

export function renderHistory(root) {
  const s = getState();
  const list = s.tx.filter((t) => filter === 'all' || t.type === filter)
    .sort((a, b) => (b.date + b.createdAt).localeCompare(a.date + a.createdAt));
  const groups = {};
  for (const t of list) (groups[monthKey(t.date)] ||= []).push(t);
  root.innerHTML = `<section class="card">
    <h2>Tranzaksiyalar tarixi</h2>
    <div class="seg" role="group" aria-label="Saralash">
      ${[['all', 'Hammasi'], ['save', "Jamg'arma"], ['expense', 'Xarajat']].map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${filter === k}">${l}</button>`).join('')}
    </div>
    ${list.length ? '' : '<p class="muted">Hozircha yozuvlar yo\'q. <a href="#/kiritish">Birinchi yozuvni kiriting</a>.</p>'}
    ${Object.entries(groups).map(([k, ts]) => {
      const sv = ts.filter((t) => t.type === 'save').reduce((a, t) => a + t.amount, 0);
      const ex = ts.filter((t) => t.type === 'expense').reduce((a, t) => a + t.amount, 0);
      return `<h3 class="grp">${monthLabel(k)} <small>+${som(sv)} · −${som(ex)}</small></h3><ul class="tx">${ts.map((t) => {
        const g = t.goalId && s.goals.find((x) => x.id === t.goalId);
        const title = t.type === 'save' ? `Jamg'arma${g ? ' · ' + esc(g.name) : ''}` : catById(t.cat).name;
        return `<li><span class="ic" aria-hidden="true">${t.type === 'save' ? '🧱' : catById(t.cat).icon}</span>
          <div class="grow"><b>${title}</b><small class="muted">${dateLabel(t.date)}${t.note ? ' · ' + esc(t.note) : ''}</small></div>
          <span class="${t.type === 'save' ? 'green-t' : 'red-t'} amt">${t.type === 'save' ? '+' : '−'}${som(t.amount)}</span>
          <button class="icon-btn del" data-del="${t.id}" aria-label="O'chirish">🗑</button></li>`;
      }).join('')}</ul>`;
    }).join('')}
  </section>`;
  root.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => { filter = b.dataset.f; renderHistory(root); }));
  root.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
    if (confirm("Bu yozuvni o'chirasizmi?")) { deleteTx(b.dataset.del); toast("Yozuv o'chirildi."); }
  }));
}
