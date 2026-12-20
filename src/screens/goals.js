import { getState, update } from '../state.js';
import { goalStats } from '../game.js';
import { som, num, parseAmount, esc, monthLabel, uid } from '../format.js';
import { progress, toast } from '../ui.js';

export function renderGoals(root) {
  const s = getState();
  const general = s.tx.filter((t) => t.type === 'save' && !t.goalId).reduce((a, t) => a + t.amount, 0);
  root.innerHTML = `<section class="card">
    <h2>Maqsadlar</h2>
    ${s.goals.length ? '' : '<p class="muted">Maqsad yo\'q. Quyida yangisini qo\'shing.</p>'}
    <ul class="goals">${s.goals.map((g) => {
      const st = goalStats(s, g);
      const fc = st.done ? '🎉 Maqsadga yetildi!'
        : st.eta ? `Hozirgi sur'atda (oyiga ~${som(st.rate)}): taxminan <b>${monthLabel(st.eta)}</b> (${st.monthsLeft} oy)`
        : "Prognoz uchun shu maqsadga jamg'arma kiriting.";
      return `<li><div class="row"><b>${esc(g.name)}</b><button class="icon-btn del" data-del="${g.id}" aria-label="Maqsadni o'chirish">🗑</button></div>
        ${progress(st.pct, 'gold')}
        <div class="row small"><span>${som(st.saved)}</span><span>${som(g.target)} · ${Math.floor(st.pct * 100)}%</span></div>
        <p class="small forecast">${fc}</p></li>`;
    }).join('')}</ul>
    <p class="muted small">Umumiy (maqsadsiz) jamg'arma: ${som(general)}</p>
  </section>
  <section class="card"><h3>Yangi maqsad</h3>
    <form id="gForm" novalidate>
      <label class="field"><span>Nomi</span><input id="gName" maxlength="40" placeholder="masalan: Uy, Hajga safar"></label>
      <label class="field"><span>Summa</span><div class="amount"><input id="gT" inputmode="numeric" placeholder="80 000 000"><em>so'm</em></div></label>
      <p class="error" id="gErr" role="alert"></p>
      <button class="btn primary block">Qo'shish</button>
    </form></section>`;
  const t = root.querySelector('#gT');
  t.addEventListener('input', () => { const v = parseAmount(t.value); t.value = v ? num(v) : ''; });
  root.querySelector('#gForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = root.querySelector('#gName').value.trim(), target = parseAmount(t.value);
    if (!name || !target) { root.querySelector('#gErr').textContent = 'Nom va summani kiriting.'; return; }
    update((st) => st.goals.push({ id: uid(), name, target }));
    toast('Maqsad qo\'shildi.');
  });
  root.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
    if (confirm("Maqsadni o'chirasizmi? Jamg'armalar umumiy hisobga o'tadi.")) {
      update((st) => { st.goals = st.goals.filter((g) => g.id !== b.dataset.del); st.tx.forEach((x) => { if (x.goalId === b.dataset.del) x.goalId = null; }); });
    }
  }));
}
