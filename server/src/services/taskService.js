import mongoose from 'mongoose';
import { Task, PROJECTS, STATUSES, PRIORITIES } from '../models/Task.js';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

function oneOf(value, allowed, label) {
  if (!allowed.includes(value)) {
    throw new HttpError(400, `${label} must be one of: ${allowed.join(', ')}.`);
  }
  return value;
}

export function validateTask(input, { partial = false } = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new HttpError(400, 'Request body must be a JSON object.');
  }
  const has = (key) => Object.hasOwn(input, key);
  const out = {};

  if (!partial || has('title')) {
    if (typeof input.title !== 'string' || !input.title.trim()) {
      throw new HttpError(400, 'Title is required.');
    }
    if (input.title.trim().length > 120) {
      throw new HttpError(400, 'Title must be 120 characters or fewer.');
    }
    out.title = input.title.trim();
  }
  if (has('description')) {
    if (typeof input.description !== 'string') {
      throw new HttpError(400, 'Description must be text.');
    }
    if (input.description.length > 2000) {
      throw new HttpError(400, 'Description must be 2000 characters or fewer.');
    }
    out.description = input.description;
  }
  if (!partial || has('project')) out.project = oneOf(input.project, PROJECTS, 'Project');
  if (has('status')) out.status = oneOf(input.status, STATUSES, 'Status');
  if (has('priority')) out.priority = oneOf(input.priority, PRIORITIES, 'Priority');
  if (has('dueDate')) {
    if (typeof input.dueDate !== 'string' || (input.dueDate !== '' && !isValidDate(input.dueDate))) {
      throw new HttpError(400, 'Due date must use YYYY-MM-DD or be empty.');
    }
    out.dueDate = input.dueDate;
  }
  return out;
}

function assertId(id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, 'Task not found.');
}

export async function listTasks() {
  return Task.find().sort({ createdAt: -1, _id: -1 });
}

export async function createTask(input) {
  return Task.create(validateTask(input));
}

export async function updateTask(id, input) {
  assertId(id);
  const changes = validateTask(input, { partial: true });
  if (Object.keys(changes).length === 0) {
    throw new HttpError(400, 'No task fields were provided.');
  }
  const task = await Task.findByIdAndUpdate(id, { $set: changes }, { new: true, runValidators: true });
  if (!task) throw new HttpError(404, 'Task not found.');
  return task;
}

export async function deleteTask(id) {
  assertId(id);
  const task = await Task.findByIdAndDelete(id);
  if (!task) throw new HttpError(404, 'Task not found.');
}
