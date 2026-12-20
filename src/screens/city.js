import { getState } from '../state.js';
import { cityStatus, currentSeason, BRICK, TOTAL_BRICKS } from '../game.js';
import { citySVG } from '../art.js';
import { CATEGORIES, som, num, catById, addMonths, currentMonth, monthLabel } from '../format.js';
import { progress } from '../ui.js';

export function renderCity(root) {
  const s = getState();
  const st = cityStatus(s);
  const season = currentSeason();
  const next = monthLabel(addMonths(currentMonth(), 1));
  const cur = st.current;
  root.innerHTML = `
  ${!s.onboarded ? `<section class="card welcome"><h2>Xush kelibsiz!</h2>
    <p>Pul Qal'a — shaxsiy byudjet daftari. Har <b>${som(BRICK)}</b> jamg'arma shahringizga bitta g'isht qo'shadi. Avval oylik daromad va toifa byudjetlarini kiriting.</p>
    <a class="btn primary" href="#/sozlama">Byudjetni sozlash</a></section>` : ''}
  ${season ? `<div class="alert season">${season === 'navruz' ? "🌷 Navro'z bayrami muborak! Shahar bayramona bezatildi." : '🌙 Ramazon hayiti muborak! Shahar chiroqlar bilan bezatildi.'}</div>` : ''}
  ${st.paused ? `<div class="alert danger" role="alert"><b>⛔ Qurilish to'xtatildi</b>
    <p>${st.month.over.map((id) => catById(id).name).join(', ')} toifasi bu oy byudjetdan oshdi. Qurilish ${next} oyining 1-sanasida davom etadi.${st.pending ? ` Omborda <b>${st.pending}</b> g'isht kutmoqda.` : ''}</p></div>` : ''}
  <section class="card city-card">
    <div class="stats">
      <div><small>G'isht</small><b>🧱 ${num(st.bricks)}</b></div>
      <div><small>Jamg'arilgan</small><b>${som(st.savedAll)}</b></div>
      <div><small>Binolar</small><b>${st.builtCount}/8</b></div>
    </div>
    ${citySVG(st, s.budgets, season)}
  </section>
  <section class="card">
    ${cur ? `<h3>Hozir qurilmoqda: ${cur.name}</h3><p class="muted">${cur.desc}</p>
      ${progress(cur.progress, st.paused ? 'red' : 'gold')}
      <p class="row"><span>${cur.put} / ${cur.cost} g'isht</span><span>yana ${som((cur.cost - cur.put) * BRICK - (BRICK - st.toNextBrick))}</span></p>`
      : `<h3>🎉 Shahar to'liq qurildi!</h3><p class="muted">Barcha ${TOTAL_BRICKS} g'isht joyida. Ortiqcha g'ishtlar: ${st.extraBricks}.</p>`}
    <p class="muted small">Keyingi g'ishtgacha: ${som(st.toNextBrick)}</p>
    <a class="btn primary block" href="#/kiritish">＋ Jamg'arma yoki xarajat kiritish</a>
  </section>
  <section class="card">
    <h3>Mahallalar — ${monthLabel(currentMonth())}</h3>
    <ul class="districts">${CATEGORIES.map((c) => {
      const b = s.budgets[c.id] || 0, sp = st.month.spent[c.id];
      const over = b > 0 && sp > b;
      return `<li class="${over ? 'over' : ''}"><span class="ic" aria-hidden="true">${c.icon}</span><div><div class="row"><b>${c.name}</b><span>${som(sp)}${b ? ` / ${som(b)}` : ''}</span></div>
        ${b ? progress(sp / b, over ? 'red' : '') : '<small class="muted">Byudjet belgilanmagan</small>'}
        <small class="muted">${c.district}${over ? ' — <b class="red-t">so\'ndi, byudjetdan oshgan</b>' : b ? ' — gullab-yashnamoqda' : ''}</small></div></li>`;
    }).join('')}</ul>
  </section>
  <section class="card">
    <h3>Qurilish rejasi</h3>
    <ol class="plan">${st.buildings.map((b) => `<li class="${b.done ? 'done' : cur && cur.id === b.id ? 'now' : ''}"><span>${b.done ? '✅' : cur && cur.id === b.id ? '🏗' : '🔒'} ${b.name}</span><small>${b.cost} g'isht · ${som(b.cost * BRICK)}</small></li>`).join('')}</ol>
  </section>`;
}
