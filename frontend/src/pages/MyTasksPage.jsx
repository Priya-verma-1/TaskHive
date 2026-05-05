import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { STATUS_CONFIG, PRIORITY_CONFIG, formatDate, isOverdue } from '../utils/helpers';
import { CheckSquare, AlertTriangle, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';

export default function MyTasksPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/tasks/my')
      .then(res => setTasks(res.data.tasks))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await api.patch(`/tasks/${taskId}/status`, { status: newStatus });
      setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status: newStatus } : t));
      toast.success('Status updated');
    } catch {
      toast.error('Failed to update');
    }
  };

  const filtered = tasks.filter(t => {
    if (filter === 'all') return true;
    if (filter === 'active') return t.status !== 'done';
    if (filter === 'done') return t.status === 'done';
    if (filter === 'overdue') return isOverdue(t.dueDate, t.status);
    return true;
  });

  const overdueCount = tasks.filter(t => isOverdue(t.dueDate, t.status)).length;

  return (
    <div className="p-6 max-w-4xl mx-auto animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-display font-bold text-slate-900">My Tasks</h1>
        <p className="text-slate-500 text-sm mt-0.5">
          {tasks.length} task{tasks.length !== 1 ? 's' : ''} assigned to you
          {overdueCount > 0 && <span className="text-red-500 ml-2">· {overdueCount} overdue</span>}
        </p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {[
          { key: 'all', label: 'All', count: tasks.length },
          { key: 'active', label: 'Active', count: tasks.filter(t => t.status !== 'done').length },
          { key: 'overdue', label: 'Overdue', count: overdueCount },
          { key: 'done', label: 'Done', count: tasks.filter(t => t.status === 'done').length },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              filter === f.key
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {f.label} {f.count > 0 && <span className="ml-1 opacity-70">{f.count}</span>}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <CheckSquare className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">No tasks found</p>
          <p className="text-slate-400 text-sm mt-1">
            {filter === 'overdue' ? 'Great, no overdue tasks!' : 'Tasks assigned to you will appear here.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(task => {
            const overdue = isOverdue(task.dueDate, task.status);
            return (
              <div
                key={task._id}
                className={`card p-4 flex items-start gap-4 ${overdue ? 'border-red-200 bg-red-50/30' : ''}`}
              >
                <div className="mt-0.5">
                  <input
                    type="checkbox"
                    checked={task.status === 'done'}
                    onChange={e => handleStatusChange(task._id, e.target.checked ? 'done' : 'in-progress')}
                    className="w-4 h-4 rounded accent-indigo-600 cursor-pointer"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2 flex-wrap">
                    <p className={`text-sm font-medium ${task.status === 'done' ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                      {task.title}
                    </p>
                    {overdue && <AlertTriangle className="w-3.5 h-3.5 text-red-500 flex-shrink-0 mt-0.5" />}
                  </div>
                  {task.description && (
                    <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{task.description}</p>
                  )}
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {task.project && (
                      <Link
                        to={`/projects/${task.project._id}`}
                        className="flex items-center gap-1 text-xs text-slate-400 hover:text-indigo-600 transition-colors"
                      >
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: task.project.color }} />
                        {task.project.name}
                        <ExternalLink className="w-2.5 h-2.5" />
                      </Link>
                    )}
                    <span className={`badge ${PRIORITY_CONFIG[task.priority]?.className}`}>
                      {PRIORITY_CONFIG[task.priority]?.label}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  <select
                    value={task.status}
                    onChange={e => handleStatusChange(task._id, e.target.value)}
                    className="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                      <option key={k} value={k}>{v.label}</option>
                    ))}
                  </select>
                  {task.dueDate && (
                    <span className={`text-xs ${overdue ? 'text-red-500 font-medium' : 'text-slate-400'}`}>
                      {formatDate(task.dueDate)}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
