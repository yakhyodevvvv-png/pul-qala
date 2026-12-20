import { getState } from '../state.js';
import { monthSummary, BRICK } from '../game.js';
import { CATEGORIES, som, currentMonth, addMonths, monthLabel, esc, todayISO } from '../format.js';
import { isNative, toast } from '../ui.js';
import { ICON_SVG } from '../art.js';

let month = null;

function chart(s, m) {
  const rows = CATEGORIES.map((c) => ({ c, sp: m.spent[c.id], b: s.budgets[c.id] || 0 }));
  const max = Math.max(1, ...rows.map((r) => Math.max(r.sp, r.b)));
  const W = 200, X = 92, RH = 30;
  return `<svg class="chart" viewBox="0 0 340 ${rows.length * RH + 8}" role="img" aria-label="Toifalar bo'yicha xarajatlar va byudjet">
  ${rows.map((r, k) => {
    const y = k * RH + 6, over = r.b > 0 && r.sp > r.b;
    const bx = X + (W * r.b) / max;
    return `<text x="0" y="${y + 13}" font-size="11" fill="#1c2533">${r.c.name}</text>
    <rect x="${X}" y="${y + 3}" width="${W}" height="14" rx="3" fill="#eef0f4"/>
    <rect x="${X}" y="${y + 3}" width="${((W * r.sp) / max).toFixed(1)}" height="14" rx="3" fill="${over ? '#c0392b' : r.c.color}"/>
    ${r.b ? `<line x1="${bx}" y1="${y}" x2="${bx}" y2="${y + 20}" stroke="#1c2533" stroke-width="1.5"/>` : ''}
    <text x="${X}" y="${y + 28}" font-size="9" fill="#5d6676">${som(r.sp)}${r.b ? ` / ${som(r.b)}` : ''}</text>`;
  }).join('')}
  </svg>
  <p class="muted small legend"><span class="lg-line"></span> byudjet chegarasi · <span class="lg-red"></span> oshgan</p>`;
}

export function renderReport(root) {
  const s = getState();
  const key = month || currentMonth();
  const m = monthSummary(s, key);
  const rate = m.income ? m.saved / m.income : 0;
  const docNo = 'PQ-' + key.replace('-', '');
  root.innerHTML = `
  <div class="month-nav no-print">
    <button class="btn ghost" data-m="-1" aria-label="Oldingi oy">‹</button>
    <b>${monthLabel(key)}</b>
    <button class="btn ghost" data-m="1" aria-label="Keyingi oy" ${key >= currentMonth() ? 'disabled' : ''}>›</button>
  </div>
  <article class="card report print-area">
    <header class="doc-head">
      <div class="emblem">${ICON_SVG}</div>
      <div><div class="kicker">Pul Qal'a · Shaxsiy moliya daftari</div>
      <h2>Oylik moliyaviy hisobot</h2>
      <div class="meta">Davr: ${monthLabel(key)} · Hujjat № ${docNo} · Tuzilgan: ${todayISO().split('-').reverse().join('.')}</div></div>
    </header>
    <div class="sum-grid">
      <div><small>Daromad</small><b>${som(m.income)}</b></div>
      <div><small>Xarajatlar</small><b class="red-t">${som(m.totalSpent)}</b></div>
      <div><small>Jamg'arma</small><b class="green-t">${som(m.saved)}</b></div>
      <div><small>Qoldiq</small><b>${som(m.rest)}</b></div>
    </div>
    <p class="status ${m.over.length ? 'bad' : 'good'}">${m.over.length
      ? `Byudjet intizomi: buzilgan (${m.over.map((id) => CATEGORIES.find((c) => c.id === id).name).join(', ')})`
      : 'Byudjet intizomi: barcha toifalar byudjet doirasida ✅'}</p>
    <p class="muted small">Jamg'arma darajasi: ${(rate * 100).toFixed(1)}% · Shu oy g'ishtlari: ${Math.floor(m.saved / BRICK)}</p>
    <h3>Toifalar bo'yicha xarajatlar</h3>
    ${chart(s, m)}
    <table class="tbl"><thead><tr><th>Toifa</th><th>Byudjet</th><th>Sarflangan</th><th>%</th></tr></thead><tbody>
    ${CATEGORIES.map((c) => { const b = s.budgets[c.id] || 0, sp = m.spent[c.id]; return `<tr class="${b && sp > b ? 'over' : ''}"><td>${c.name}</td><td>${b ? som(b) : '—'}</td><td>${som(sp)}</td><td>${b ? Math.round((sp / b) * 100) + '%' : '—'}</td></tr>`; }).join('')}
    <tr class="total"><td>Jami</td><td>${som(Object.values(s.budgets).reduce((a, b) => a + b, 0))}</td><td>${som(m.totalSpent)}</td><td></td></tr>
    </tbody></table>
    <h3>Jamg'arma taqsimoti</h3>
    <table class="tbl"><tbody>
    ${Object.keys(m.byGoal).length ? Object.entries(m.byGoal).map(([gid, v]) => `<tr><td>${gid ? esc((s.goals.find((g) => g.id === gid) || { name: "O'chirilgan maqsad" }).name) : "Umumiy jamg'arma"}</td><td>${som(v)}</td></tr>`).join('') : '<tr><td colspan="2" class="muted">Bu oy jamg\'arma kiritilmagan</td></tr>'}
    </tbody></table>
    <div class="sign print-only"><span>Tuzuvchi: ______________________</span><span>Imzo: ____________</span></div>
  </article>
  <button class="btn primary block no-print" id="print">🖨 Chop etish / PDF saqlash</button>`;
  root.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => { month = addMonths(key, Number(b.dataset.m)); renderReport(root); }));
  root.querySelector('#print').addEventListener('click', () => {
    if (isNative()) toast("Chop etish brauzer versiyasida mavjud (GitHub Pages sahifasi).");
    else window.print();
  });
}
