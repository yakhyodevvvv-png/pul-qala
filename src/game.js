import { CATEGORIES, currentMonth, monthKey, monthDiff, addMonths, todayISO } from './format.js';

export const BRICK = 50000;
export const BUILDINGS = [
  { id: 'uy', name: 'Uy', cost: 10, desc: "Birinchi hovli — oilaning tayanchi." },
  { id: 'tandir', name: 'Tandir', cost: 20, desc: 'Issiq non hidi mahallaga tarqaladi.' },
  { id: 'choyxona', name: 'Choyxona', cost: 40, desc: "Ayvon, so'ri va choynak — suhbat joyi." },
  { id: 'guzar', name: 'Mahalla guzari', cost: 80, desc: "Mahalla markazi: maslahat va to'y-hashamlar." },
  { id: 'bozor', name: 'Bozor', cost: 150, desc: 'Rasta-rasta peshtaxtalar.' },
  { id: 'madrasa', name: 'Madrasa', cost: 300, desc: "Ilm maskani, pishtoqli darvoza." },
  { id: 'minora', name: 'Minora', cost: 500, desc: "Shahar ufqidagi baland belgi." },
  { id: 'ansambl', name: 'Registon uslubidagi ansambl', cost: 1000, desc: "Uch pishtoqli maydon — shahar toji." },
];
export const TOTAL_BRICKS = BUILDINGS.reduce((a, b) => a + b.cost, 0);

export function monthSummary(s, key) {
  const spent = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]));
  let saved = 0;
  const byGoal = {};
  for (const t of s.tx) {
    if (monthKey(t.date) !== key) continue;
    if (t.type === 'expense') spent[t.cat in spent ? t.cat : 'boshqa'] += t.amount;
    else { saved += t.amount; byGoal[t.goalId || ''] = (byGoal[t.goalId || ''] || 0) + t.amount; }
  }
  const totalSpent = Object.values(spent).reduce((a, b) => a + b, 0);
  const over = CATEGORIES.filter((c) => s.budgets[c.id] > 0 && spent[c.id] > s.budgets[c.id]).map((c) => c.id);
  return { key, income: s.income, spent, totalSpent, saved, byGoal, over, rest: s.income - totalSpent - saved };
}

/** Shahar holati: joriy oyda byudjet oshsa, shu oy jamg'armasi omborda kutadi (qurilish to'xtaydi). */
export function cityStatus(s) {
  const cur = currentMonth();
  const m = monthSummary(s, cur);
  const paused = m.over.length > 0;
  // Joriy oy yozuvlarini kiritilish tartibida ko'rib chiqamiz: byudjet oshgan paytdan keyingi jamg'arma omborga tushadi.
  let savedAll = 0, savedCounted = 0, stop = false;
  const run = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]));
  const ordered = [...s.tx].sort((a, b) => a.createdAt - b.createdAt);
  for (const t of ordered) {
    const mk = monthKey(t.date);
    if (t.type === 'expense') {
      if (mk === cur) { const c = t.cat in run ? t.cat : 'boshqa'; run[c] += t.amount; if (s.budgets[c] > 0 && run[c] > s.budgets[c]) stop = true; }
      continue;
    }
    savedAll += t.amount;
    if (mk < cur || (mk === cur && !(paused && stop))) savedCounted += t.amount;
  }
  const bricks = Math.floor(savedCounted / BRICK);
  const pending = Math.floor(savedAll / BRICK) - bricks;
  let left = bricks;
  const buildings = BUILDINGS.map((b) => {
    const put = Math.min(left, b.cost);
    left -= put;
    return { ...b, put, progress: put / b.cost, done: put >= b.cost };
  });
  const current = buildings.find((b) => !b.done) || null;
  const toNextBrick = BRICK - (savedCounted % BRICK);
  return { month: m, paused, savedAll, savedCounted, bricks, pending, buildings, current, toNextBrick,
    builtCount: buildings.filter((b) => b.done).length, extraBricks: left };
}

export function goalStats(s, goal) {
  const cur = currentMonth();
  const deps = s.tx.filter((t) => t.type === 'save' && t.goalId === goal.id);
  const saved = deps.reduce((a, t) => a + t.amount, 0);
  const res = { saved, pct: Math.min(1, saved / goal.target), rate: 0, monthsLeft: null, eta: null, done: saved >= goal.target };
  if (res.done || !deps.length) return res;
  const first = deps.map((t) => monthKey(t.date)).sort()[0];
  const months = Math.max(1, monthDiff(first, cur) + 1);
  res.rate = saved / months;
  res.monthsLeft = Math.ceil((goal.target - saved) / res.rate);
  res.eta = addMonths(cur, res.monthsLeft);
  return res;
}

// Ramazon hayiti sanalari (taxminiy, O'zbekiston musulmonlari idorasi e'loniga qarab ±1 kun)
const HAYIT = ['2025-03-30', '2026-03-20', '2027-03-10', '2028-02-27', '2029-02-14', '2030-02-04', '2031-01-24', '2032-01-14'];

export function currentSeason() {
  const q = new URLSearchParams(location.search).get('bayram');
  if (q === 'navruz' || q === 'hayit') return q;
  const today = todayISO();
  const t = new Date(today + 'T00:00:00').getTime();
  for (const h of HAYIT) {
    const d = (t - new Date(h + 'T00:00:00').getTime()) / 864e5;
    if (d >= -2 && d <= 3) return 'hayit';
  }
  const md = today.slice(5);
  if (md >= '03-14' && md <= '03-28') return 'navruz';
  return null;
}
