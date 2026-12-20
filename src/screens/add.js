import { getState, addTx } from '../state.js';
import { cityStatus, monthSummary, BRICK } from '../game.js';
import { CATEGORIES, som, num, parseAmount, todayISO, monthKey, esc, catById } from '../format.js';
import { toast, go } from '../ui.js';

let type = 'save';

export function renderAdd(root) {
  const s = getState();
  const today = todayISO();
  root.innerHTML = `<section class="card">
  <h2>Yangi yozuv</h2>
  <div class="seg" role="group" aria-label="Yozuv turi">
    <button type="button" data-type="save" aria-pressed="${type === 'save'}">🧱 Jamg'arma</button>
    <button type="button" data-type="expense" aria-pressed="${type === 'expense'}">🧾 Xarajat</button>
  </div>
  <form id="txForm" novalidate>
    <label class="field"><span>Summa</span>
      <div class="amount"><input id="amount" inputmode="numeric" autocomplete="off" placeholder="0" aria-describedby="hint"><em>so'm</em></div></label>
    <div class="quick">${[50000, 100000, 500000, 1000000].map((v) => `<button type="button" data-add="${v}">+${num(v)}</button>`).join('')}</div>
    <fieldset class="field" id="catWrap"><legend>Toifa</legend><div class="chips">
      ${CATEGORIES.map((c, i) => `<label><input type="radio" name="cat" value="${c.id}" ${i === 0 ? 'checked' : ''}><span>${c.icon} ${c.name}</span></label>`).join('')}
    </div></fieldset>
    <label class="field" id="goalWrap"><span>Maqsad</span><select id="goal"><option value="">Umumiy jamg'arma</option>
      ${s.goals.map((g) => `<option value="${g.id}">${esc(g.name)} — ${som(g.target)}</option>`).join('')}</select></label>
    <label class="field"><span>Sana</span><input type="date" id="date" value="${today}" max="${today}"></label>
    <label class="field"><span>Izoh (ixtiyoriy)</span><input id="note" maxlength="80" placeholder="masalan: oylikdan"></label>
    <p class="hint" id="hint"></p>
    <p class="error" id="err" role="alert"></p>
    <button class="btn primary block" type="submit">Saqlash</button>
  </form></section>`;

  const $ = (q) => root.querySelector(q);
  const amount = $('#amount');
  const sync = () => {
    root.querySelectorAll('[data-type]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.type === type));
    $('#catWrap').hidden = type !== 'expense';
    $('#goalWrap').hidden = type !== 'save';
    const v = parseAmount(amount.value);
    let h = '';
    if (type === 'save') {
      h = v ? `≈ ${Math.floor(v / BRICK)} g'isht (har g'isht — ${som(BRICK)})` : `Har ${som(BRICK)} — bitta g'isht`;
    } else {
      const cat = root.querySelector('input[name=cat]:checked').value;
      const b = s.budgets[cat] || 0;
      const sp = monthSummary(s, monthKey($('#date').value || today)).spent[cat];
      if (b) {
        const left = b - sp - v;
        h = left >= 0 ? `${catById(cat).name}: byudjetdan qoladi ${som(left)}` : `⚠ Bu xarajat ${catById(cat).name} byudjetidan ${som(-left)} oshiradi — qurilish to'xtaydi!`;
      } else h = `${catById(cat).name} uchun byudjet belgilanmagan`;
    }
    $('#hint').textContent = h;
    $('#hint').classList.toggle('warn', h.startsWith('⚠'));
  };
  amount.addEventListener('input', () => { const v = parseAmount(amount.value); amount.value = v ? num(v) : ''; sync(); });
  root.querySelectorAll('[data-type]').forEach((b) => b.addEventListener('click', () => { type = b.dataset.type; sync(); }));
  root.querySelectorAll('[data-add]').forEach((b) => b.addEventListener('click', () => { amount.value = num(parseAmount(amount.value) + Number(b.dataset.add)); sync(); }));
  root.querySelectorAll('input[name=cat]').forEach((r) => r.addEventListener('change', sync));
  $('#date').addEventListener('change', sync);
  sync();

  $('#txForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = parseAmount(amount.value);
    const date = $('#date').value;
    if (!v) { $('#err').textContent = 'Summani kiriting.'; amount.focus(); return; }
    if (v > 1e12) { $('#err').textContent = 'Summa juda katta.'; return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > today) { $('#err').textContent = "Sana noto'g'ri."; return; }
    const before = cityStatus(getState());
    addTx({ type, amount: v, date, note: $('#note').value.trim(),
      cat: type === 'expense' ? root.querySelector('input[name=cat]:checked').value : null,
      goalId: type === 'save' ? $('#goal').value || null : null });
    const after = cityStatus(getState());
    if (after.builtCount > before.builtCount) toast(`🎉 Yangi bino qurildi: ${after.buildings[after.builtCount - 1].name}!`);
    else if (type === 'save' && after.paused) toast(`🧱 G'ishtlar omborga qo'yildi — qurilish keyingi oy davom etadi.`);
    else if (type === 'save') toast(`🧱 +${after.bricks - before.bricks} g'isht. Jami: ${after.bricks}`);
    else if (after.paused && !before.paused) toast(`⛔ Byudjet oshdi — qurilish to'xtatildi.`);
    else toast('Xarajat saqlandi.');
    go('shahar');
  });
}
