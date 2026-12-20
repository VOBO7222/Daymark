import { addDays, formatDate, toDateString, todayString } from '../dates.js';
import TaskList from './TaskList.jsx';

export default function Overview({ tasks, onToggle, onEdit }) {
  const open = tasks.filter((t) => t.status !== 'Done');
  const today = todayString();
  const overdue = open.filter((t) => t.dueDate && t.dueDate < today);
  const stats = [
    { label: 'To do', value: tasks.filter((t) => t.status === 'To do').length },
    { label: 'In progress', value: tasks.filter((t) => t.status === 'In progress').length },
    { label: 'Done', value: tasks.filter((t) => t.status === 'Done').length },
    { label: 'Overdue', value: overdue.length, alert: overdue.length > 0 },
  ];

  const days = Array.from({ length: 14 }, (_, i) => {
    const date = addDays(i);
    const key = toDateString(date);
    return { key, date, count: open.filter((t) => t.dueDate === key).length };
  });

  const upcoming = open
    .filter((t) => t.dueDate)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 6);

  return (
    <div className="overview">
      <dl className="stats">
        {stats.map((s) => (
          <div key={s.label} className={s.alert ? 'stat alert' : 'stat'}>
            <dt>{s.label}</dt>
            <dd>{s.value}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="rail-title">
        <h2 id="rail-title">Next 14 days</h2>
        <ol className="rail">
          {days.map(({ key, date, count }, i) => (
            <li key={key} className={i === 0 ? 'rail-day today' : 'rail-day'}>
              <span className="rail-weekday">{date.toLocaleDateString(undefined, { weekday: 'short' })}</span>
              <span className="rail-date">{date.getDate()}</span>
              <span className="rail-marks" aria-label={`${count} due`}>
                {Array.from({ length: Math.min(count, 4) }, (_, n) => (
                  <span key={n} className="mark" />
                ))}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="upcoming-title">
        <h2 id="upcoming-title">Upcoming work</h2>
        <TaskList
          tasks={upcoming}
          onToggle={onToggle}
          onEdit={onEdit}
          emptyMessage="Nothing is scheduled. Add a due date to a task and it shows up here."
        />
        {tasks.length > 0 && upcoming.length > 0 && (
          <p className="hint">Next due {formatDate(upcoming[0].dueDate)}.</p>
        )}
      </section>
    </div>
  );
}
