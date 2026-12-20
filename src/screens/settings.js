import { getState, update, exportJSON, importJSON, resetAll } from '../state.js';
import { CATEGORIES, som, num, parseAmount, todayISO } from '../format.js';
import { toast, go } from '../ui.js';

export function renderSettings(root) {
  const s = getState();
  root.innerHTML = `<section class="card">
    <h2>Daromad va byudjet</h2>
    <form id="bForm" novalidate>
      <label class="field"><span>Oylik daromad</span><div class="amount"><input class="money" id="income" inputmode="numeric" value="${s.income ? num(s.income) : ''}" placeholder="masalan: 6 000 000"><em>so'm</em></div></label>
      <h3>Oylik byudjet (toifalar = mahallalar)</h3>
      ${CATEGORIES.map((c) => `<label class="field inline"><span>${c.icon} ${c.name}</span><div class="amount"><input class="money" data-cat="${c.id}" inputmode="numeric" value="${s.budgets[c.id] ? num(s.budgets[c.id]) : ''}" placeholder="0"><em>so'm</em></div></label>`).join('')}
      <p class="hint" id="bSum"></p>
      <button class="btn primary block">Saqlash</button>
    </form></section>
  <section class="card"><h2>Zaxira nusxa</h2>
    <p class="muted small">Ma'lumotlar faqat shu qurilmada (localStorage) saqlanadi. Telefon almashtirishdan oldin JSON nusxa oling.</p>
    <button class="btn block" id="exp">⬇ JSON faylga yuklab olish</button>
    <button class="btn ghost block" id="showJson">Matn sifatida ko'rsatish / nusxalash</button>
    <label class="field"><span>Tiklash: fayl tanlang</span><input type="file" id="file" accept="application/json,.json"></label>
    <label class="field"><span>yoki JSON matnini qo'ying</span><textarea id="json" rows="4" spellcheck="false"></textarea></label>
    <button class="btn block" id="imp">⬆ Matndan tiklash</button>
  </section>
  <section class="card"><h2>Xavfli hudud</h2>
    <button class="btn danger block" id="reset">Barcha ma'lumotlarni o'chirish</button></section>`;
  const $ = (q) => root.querySelector(q);
  const sum = () => {
    const inc = parseAmount($('#income').value);
    const tot = [...root.querySelectorAll('[data-cat]')].reduce((a, i) => a + parseAmount(i.value), 0);
    $('#bSum').textContent = `Byudjetlar jami: ${som(tot)} · Jamg'arish uchun qoladi: ${som(inc - tot)}`;
    $('#bSum').classList.toggle('warn', inc > 0 && tot > inc);
  };
  root.querySelectorAll('.money').forEach((i) => i.addEventListener('input', () => { const v = parseAmount(i.value); i.value = v ? num(v) : ''; sum(); }));
  sum();
  $('#bForm').addEventListener('submit', (e) => {
    e.preventDefault();
    update((st) => {
      st.income = parseAmount($('#income').value);
      root.querySelectorAll('[data-cat]').forEach((i) => { st.budgets[i.dataset.cat] = parseAmount(i.value); });
      st.onboarded = true;
    });
    toast('Byudjet saqlandi.');
    go('shahar');
  });
  $('#exp').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([exportJSON()], { type: 'application/json' }));
    a.download = `pul-qala-zaxira-${todayISO()}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $('#showJson').addEventListener('click', async () => {
    $('#json').value = exportJSON();
    try { await navigator.clipboard.writeText($('#json').value); toast('Nusxa buferga olindi.'); } catch { toast('Matnni belgilab nusxalang.'); }
  });
  const doImport = (text) => {
    try {
      if (!confirm("Joriy ma'lumotlar zaxiradagi bilan almashtiriladi. Davom etasizmi?")) return;
      importJSON(text); toast('Zaxira tiklandi.'); go('shahar');
    } catch (err) { toast('Xato: ' + (err.message || "fayl noto'g'ri")); }
  };
  $('#file').addEventListener('change', async (e) => { const f = e.target.files[0]; if (f) doImport(await f.text()); });
  $('#imp').addEventListener('click', () => { if ($('#json').value.trim()) doImport($('#json').value); });
  $('#reset').addEventListener('click', () => {
    if (confirm("Barcha yozuvlar, byudjet va maqsadlar o'chiriladi. Bu amalni qaytarib bo'lmaydi. Davom etasizmi?")) { resetAll(); toast("Ma'lumotlar o'chirildi."); go('shahar'); }
  });
}
