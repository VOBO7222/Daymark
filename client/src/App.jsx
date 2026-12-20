import { useEffect, useMemo, useState } from 'react';
import { listTasks, createTask, updateTask, deleteTask } from './api.js';
import { PROJECTS, STATUSES } from './constants.js';
import Sidebar from './components/Sidebar.jsx';
import Overview from './components/Overview.jsx';
import TaskList from './components/TaskList.jsx';
import TaskDialog from './components/TaskDialog.jsx';

const TITLES = { overview: 'Overview', all: 'All tasks', done: 'Completed' };

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [view, setView] = useState('overview');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editing, setEditing] = useState(null); // null | 'new' | task

  async function load() {
    setLoading(true);
    setLoadError('');
    try {
      setTasks(await listTasks());
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const counts = useMemo(() => {
    const c = { all: tasks.length, done: tasks.filter((t) => t.status === 'Done').length };
    for (const p of PROJECTS) c[p] = tasks.filter((t) => t.project === p).length;
    return c;
  }, [tasks]);

  const visible = useMemo(() => {
    let list = tasks;
    if (view === 'done') list = list.filter((t) => t.status === 'Done');
    else if (PROJECTS.includes(view)) list = list.filter((t) => t.project === view);
    if (view !== 'done' && statusFilter !== 'all') list = list.filter((t) => t.status === statusFilter);
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((t) => `${t.title} ${t.description}`.toLowerCase().includes(q));
    }
    return list;
  }, [tasks, view, query, statusFilter]);

  async function handleSave(data) {
    if (editing === 'new') {
      const created = await createTask(data);
      setTasks((prev) => [created, ...prev]);
    } else {
      const updated = await updateTask(editing.id, data);
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    }
  }

  async function handleDelete(id) {
    await deleteTask(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  async function handleToggle(task) {
    setActionError('');
    try {
      const updated = await updateTask(task.id, { status: task.status === 'Done' ? 'To do' : 'Done' });
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      setActionError(err.message);
    }
  }

  const title = TITLES[view] ?? view;
  const hasFilters = query.trim() !== '' || (view !== 'done' && statusFilter !== 'all');

  return (
    <div className="shell">
      <Sidebar view={view} onChange={setView} counts={counts} />

      <main className="main">
        <header className="page-head">
          <h1>{title}</h1>
          <button type="button" className="btn primary" onClick={() => setEditing('new')}>
            New task
          </button>
        </header>

        {actionError && <p className="banner" role="alert">{actionError}</p>}

        {loading && <p className="empty">Loading tasks…</p>}

        {!loading && loadError && (
          <div className="banner" role="alert">
            <p>{loadError}</p>
            <button type="button" className="btn" onClick={load}>Try again</button>
          </div>
        )}

        {!loading && !loadError && view === 'overview' && (
          <Overview tasks={tasks} onToggle={handleToggle} onEdit={setEditing} />
        )}

        {!loading && !loadError && view !== 'overview' && (
          <>
            <div className="toolbar">
              <input
                type="search"
                placeholder="Search titles and notes"
                aria-label="Search tasks"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                disabled={view === 'done'}
              >
                <option value="all">All statuses</option>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <TaskList
              tasks={visible}
              onToggle={handleToggle}
              onEdit={setEditing}
              emptyMessage={
                hasFilters
                  ? 'No tasks match. Clear the search or choose another status.'
                  : 'No tasks here yet. Select New task to add one.'
              }
            />
          </>
        )}
      </main>

      {editing && (
        <TaskDialog
          key={editing === 'new' ? 'new' : editing.id}
          task={editing === 'new' ? null : editing}
          defaultProject={PROJECTS.includes(view) ? view : undefined}
          onClose={() => setEditing(null)}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
