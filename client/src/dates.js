// Due dates are calendar dates (YYYY-MM-DD) read in the browser's local timezone.
const pad = (n) => String(n).padStart(2, '0');

export function toDateString(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayString() {
  return toDateString(new Date());
}

export function addDays(offset) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return d;
}

export function parseDate(value) {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatDate(value) {
  if (!value) return '';
  return parseDate(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function isOverdue(task) {
  return Boolean(task.dueDate) && task.status !== 'Done' && task.dueDate < todayString();
}
