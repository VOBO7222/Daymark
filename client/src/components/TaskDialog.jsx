import { useEffect, useRef, useState } from 'react';
import { PROJECTS, STATUSES, PRIORITIES } from '../constants.js';

function check(form) {
  const errors = {};
  if (!form.title.trim()) errors.title = 'Enter a task name.';
  else if (form.title.trim().length > 120) errors.title = 'Use 120 characters or fewer.';
  if (!PROJECTS.includes(form.project)) errors.project = 'Choose a project.';
  if (form.description.length > 2000) errors.description = 'Use 2000 characters or fewer.';
  if (form.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(form.dueDate)) errors.dueDate = 'Use a valid date.';
  return errors;
}

export default function TaskDialog({ task, defaultProject, onClose, onSave, onDelete }) {
  const ref = useRef(null);
  const [form, setForm] = useState(() => ({
    title: task?.title ?? '',
    description: task?.description ?? '',
    project: task?.project ?? defaultProject ?? PROJECTS[0],
    status: task?.status ?? 'To do',
    priority: task?.priority ?? 'Medium',
    dueDate: task?.dueDate ?? '',
  }));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    const found = check(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    setFormError('');
    try {
      await onSave({ ...form, title: form.title.trim() });
      onClose();
    } catch (err) {
      setFormError(err.message);
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    setFormError('');
    try {
      await onDelete(task.id);
      onClose();
    } catch (err) {
      setFormError(err.message);
      setBusy(false);
    }
  }

  return (
    <dialog ref={ref} className="dialog" onClose={onClose} aria-labelledby="dialog-title">
      <form onSubmit={submit} noValidate>
        <h2 id="dialog-title">{task ? 'Edit task' : 'New task'}</h2>

        <label>
          Name
          <input value={form.title} onChange={set('title')} autoFocus aria-invalid={Boolean(errors.title)} />
          {errors.title && <span className="field-error" role="alert">{errors.title}</span>}
        </label>

        <label>
          Notes
          <textarea rows="3" value={form.description} onChange={set('description')} />
          {errors.description && <span className="field-error" role="alert">{errors.description}</span>}
        </label>

        <div className="grid-2">
          <label>
            Project
            <select value={form.project} onChange={set('project')}>
              {PROJECTS.map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
          <label>
            Status
            <select value={form.status} onChange={set('status')}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label>
            Priority
            <select value={form.priority} onChange={set('priority')}>
              {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
          <label>
            Due date (optional)
            <input type="date" value={form.dueDate} onChange={set('dueDate')} />
            {errors.dueDate && <span className="field-error" role="alert">{errors.dueDate}</span>}
          </label>
        </div>

        {formError && <p className="form-error" role="alert">{formError}</p>}

        <div className="dialog-actions">
          {task && !confirming && (
            <button type="button" className="btn danger-ghost" onClick={() => setConfirming(true)} disabled={busy}>
              Delete task
            </button>
          )}
          {task && confirming && (
            <>
              <button type="button" className="btn danger" onClick={remove} disabled={busy}>
                Delete permanently
              </button>
              <button type="button" className="btn" onClick={() => setConfirming(false)} disabled={busy}>
                Keep task
              </button>
            </>
          )}
          <span className="spacer" />
          <button type="button" className="btn" onClick={() => ref.current.close()} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="btn primary" disabled={busy}>
            {task ? 'Save changes' : 'Create task'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
