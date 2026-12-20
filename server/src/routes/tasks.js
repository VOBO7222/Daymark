import { Router } from 'express';
import { listTasks, createTask, updateTask, deleteTask } from '../services/taskService.js';

export const tasksRouter = Router();

tasksRouter.get('/', async (_req, res) => {
  res.json(await listTasks());
});

tasksRouter.post('/', async (req, res) => {
  const task = await createTask(req.body);
  res.status(201).json(task);
});

tasksRouter.patch('/:id', async (req, res) => {
  const task = await updateTask(req.params.id, req.body);
  res.status(200).json(task);
});

tasksRouter.delete('/:id', async (req, res) => {
  await deleteTask(req.params.id);
  res.status(204).end();
});
