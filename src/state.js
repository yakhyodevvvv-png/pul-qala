import { CATEGORIES, todayISO, uid } from './format.js';

const KEY = 'pulqala:v1';
const listeners = new Set();

function defaults() {
  return {
    version: 1,
    onboarded: false,
    income: 0,
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, 0])),
    goals: [{ id: uid(), name: 'Mashina', target: 80000000 }],
    tx: [],
  };
}

function cleanTx(list) {
  if (!Array.isArray(list)) return [];
  return list.filter((t) => t && (t.type === 'save' || t.type === 'expense') &&
    Number.isFinite(t.amount) && t.amount > 0 && /^\d{4}-\d{2}-\d{2}$/.test(t.date))
    .map((t) => ({ id: t.id || uid(), type: t.type, amount: Math.round(t.amount), cat: t.cat || null,
      goalId: t.goalId || null, note: String(t.note || '').slice(0, 80), date: t.date, createdAt: t.createdAt || Date.now() }));
}

function normalize(s) {
  const d = defaults();
  return {
    ...d,
    onboarded: !!s.onboarded,
    income: Math.max(0, Number(s.income) || 0),
    budgets: { ...d.budgets, ...(s.budgets || {}) },
    goals: Array.isArray(s.goals) ? s.goals.filter((g) => g && g.name && g.target > 0) : d.goals,
    tx: cleanTx(s.tx),
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return normalize(JSON.parse(raw));
  } catch (e) { /* buzilgan ma'lumot — standartdan boshlaymiz */ }
  return defaults();
}

let state = load();

function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
function notify() { listeners.forEach((f) => f(state)); }

export const getState = () => state;
export function update(fn) { fn(state); save(); notify(); }
export function subscribe(f) { listeners.add(f); return () => listeners.delete(f); }

export function addTx(t) {
  update((s) => s.tx.push({ id: uid(), createdAt: Date.now(), note: '', cat: null, goalId: null, date: todayISO(), ...t }));
}
export function deleteTx(id) { update((s) => { s.tx = s.tx.filter((t) => t.id !== id); }); }

export function exportJSON() {
  return JSON.stringify({ app: 'pul-qala', format: 1, exportedAt: new Date().toISOString(), data: state }, null, 2);
}
export function importJSON(text) {
  const o = JSON.parse(text);
  const data = o && o.data ? o.data : o;
  if (!data || !Array.isArray(data.tx)) throw new Error("Fayl formati noto'g'ri");
  state = normalize(data);
  save(); notify();
}
export function resetAll() { state = defaults(); save(); notify(); }
