import { format, formatDistanceToNow, isAfter, parseISO } from 'date-fns';

export const formatDate = (date) => {
  if (!date) return '—';
  return format(new Date(date), 'MMM d, yyyy');
};

export const formatRelative = (date) => {
  if (!date) return '';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const isOverdue = (dueDate, status) => {
  if (!dueDate || status === 'done') return false;
  return new Date(dueDate) < new Date();
};

export const STATUS_CONFIG = {
  'todo': { label: 'To Do', className: 'status-todo', dot: 'bg-slate-400' },
  'in-progress': { label: 'In Progress', className: 'status-in-progress', dot: 'bg-blue-500' },
  'review': { label: 'In Review', className: 'status-review', dot: 'bg-amber-500' },
  'done': { label: 'Done', className: 'status-done', dot: 'bg-green-500' },
};

export const PRIORITY_CONFIG = {
  'low': { label: 'Low', className: 'priority-low', icon: '▸' },
  'medium': { label: 'Medium', className: 'priority-medium', icon: '▸▸' },
  'high': { label: 'High', className: 'priority-high', icon: '▴' },
  'urgent': { label: 'Urgent', className: 'priority-urgent', icon: '⚡' },
};

export const PROJECT_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e',
  '#f97316', '#eab308', '#22c55e', '#14b8a6',
  '#06b6d4', '#3b82f6', '#64748b', '#a855f7'
];

export const getInitials = (name) => {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
};
