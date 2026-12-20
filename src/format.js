export const CATEGORIES = [
  { id: 'oziq', name: 'Oziq-ovqat', district: "Bog'bon mahallasi", color: '#3f9d4a', icon: '🍎' },
  { id: 'transport', name: 'Transport', district: 'Bekat mahallasi', color: '#d98a1c', icon: '🚌' },
  { id: 'kommunal', name: 'Kommunal', district: 'Suv va nur mahallasi', color: '#2a7fc1', icon: '💡' },
  { id: 'uy', name: 'Uy', district: 'Hovlilar mahallasi', color: '#a8643a', icon: '🏠' },
  { id: 'kongil', name: "Ko'ngilochar", district: 'Istirohat mahallasi', color: '#c2457a', icon: '🎡' },
  { id: 'boshqa', name: 'Boshqa', district: 'Hunarmandlar mahallasi', color: '#6b6f80', icon: '📦' },
];
export const catById = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[5];

export const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];

export function num(n) {
  return Math.round(Math.abs(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}
export function som(n) {
  return (n < 0 ? '−' : '') + num(n) + " so'm";
}
export function parseAmount(str) {
  const d = String(str || '').replace(/\D/g, '');
  return d ? parseInt(d, 10) : 0;
}

const pad = (n) => String(n).padStart(2, '0');
export function todayISO(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
export const monthKey = (iso) => iso.slice(0, 7);
export const currentMonth = () => monthKey(todayISO());
export function addMonths(key, n) {
  const [y, m] = key.split('-').map(Number);
  const t = y * 12 + (m - 1) + n;
  return `${Math.floor(t / 12)}-${pad((t % 12) + 1)}`;
}
export function monthDiff(a, b) {
  const [ya, ma] = a.split('-').map(Number);
  const [yb, mb] = b.split('-').map(Number);
  return (yb - ya) * 12 + (mb - ma);
}
export function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return `${y}-yil ${MONTHS[m - 1]}`;
}
export function dateLabel(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d}-${MONTHS[m - 1]}, ${y}`;
}
export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
export function uid() {
  return (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
}
