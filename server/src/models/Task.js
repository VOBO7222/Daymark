import mongoose from 'mongoose';

export const PROJECTS = ['Design', 'Product', 'Operations'];
export const STATUSES = ['To do', 'In progress', 'Done'];
export const PRIORITIES = ['Low', 'Medium', 'High'];

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', maxlength: 2000 },
    project: { type: String, enum: PROJECTS, required: true },
    status: { type: String, enum: STATUSES, default: 'To do' },
    priority: { type: String, enum: PRIORITIES, default: 'Medium' },
    dueDate: { type: String, default: '' },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

export const Task = mongoose.model('Task', taskSchema);
