import { Task } from '../models/Task.js';
import { Meta } from '../models/Meta.js';

function localDate(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function demoTasks() {
  return [
    { title: 'Audit the onboarding flow', description: 'List every screen a new user sees and note where people stall.', project: 'Product', status: 'In progress', priority: 'High', dueDate: localDate(2) },
    { title: 'Update the color palette tokens', description: 'Replace the old brand blues in the shared style file.', project: 'Design', status: 'To do', priority: 'Medium', dueDate: localDate(4) },
    { title: 'Draft the Q1 roadmap', description: 'One page: three goals, what ships, what waits.', project: 'Product', status: 'To do', priority: 'High', dueDate: localDate(7) },
    { title: 'Renew the domain and certificates', description: 'Both expire at the end of the month.', project: 'Operations', status: 'To do', priority: 'High', dueDate: localDate(-1) },
    { title: 'Design the empty states', description: 'Tasks, search results and completed view.', project: 'Design', status: 'In progress', priority: 'Low', dueDate: localDate(10) },
    { title: 'Set up weekly backups', description: 'Nightly dump, kept for 14 days.', project: 'Operations', status: 'Done', priority: 'Medium', dueDate: '' },
    { title: 'Interview three customers', description: 'Ask what they do the first morning they open the app.', project: 'Product', status: 'Done', priority: 'Medium', dueDate: localDate(-5) },
  ];
}

// Creates the example tasks once. The marker document stops deleted examples
// from coming back on the next start. Returns true if tasks were created.
export async function initializeDemo() {
  const existing = await Meta.findOneAndUpdate(
    { _id: 'demo-seed' },
    { $setOnInsert: { createdAt: new Date() } },
    { upsert: true, new: false },
  );
  if (existing) return false;
  await Task.insertMany(demoTasks());
  return true;
}
