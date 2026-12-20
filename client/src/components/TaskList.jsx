import { formatDate, isOverdue } from '../dates.js';

export function TaskRow({ task, onToggle, onEdit }) {
  const done = task.status === 'Done';
  const overdue = isOverdue(task);
  return (
    <li className={done ? 'task done' : 'task'}>
      <input
        type="checkbox"
        checked={done}
        onChange={() => onToggle(task)}
        aria-label={done ? `Reopen ${task.title}` : `Complete ${task.title}`}
      />
      <div className="task-body">
        <button type="button" className="task-title" onClick={() => onEdit(task)}>
          {task.title}
        </button>
        {task.description && <p className="task-desc">{task.description}</p>}
        <div className="task-meta">
          <span>{task.project}</span>
          <span className={`pill status-${task.status.replace(' ', '-').toLowerCase()}`}>{task.status}</span>
          <span className={`pill priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
          {task.dueDate && (
            <span className={overdue ? 'due overdue' : 'due'}>
              {overdue ? 'Overdue: ' : 'Due '}
              {formatDate(task.dueDate)}
            </span>
          )}
        </div>
      </div>
      <button type="button" className="icon-btn" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`}>
        ✎
      </button>
    </li>
  );
}

export default function TaskList({ tasks, onToggle, onEdit, emptyMessage }) {
  if (tasks.length === 0) return <p className="empty">{emptyMessage}</p>;
  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskRow key={task.id} task={task} onToggle={onToggle} onEdit={onEdit} />
      ))}
    </ul>
  );
}
