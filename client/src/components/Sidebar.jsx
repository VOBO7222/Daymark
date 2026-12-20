import { PROJECTS } from '../constants.js';

export default function Sidebar({ view, onChange, counts }) {
  const items = [
    { id: 'overview', label: 'Overview' },
    { id: 'all', label: 'All tasks', count: counts.all },
    ...PROJECTS.map((p) => ({ id: p, label: p, count: counts[p] })),
    { id: 'done', label: 'Completed', count: counts.done },
  ];

  return (
    <aside className="sidebar">
      <div className="brand">Daymark</div>
      <nav aria-label="Views">
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={view === item.id ? 'nav-item active' : 'nav-item'}
                aria-current={view === item.id ? 'page' : undefined}
                onClick={() => onChange(item.id)}
              >
                <span>{item.label}</span>
                {item.count !== undefined && <span className="count">{item.count}</span>}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
