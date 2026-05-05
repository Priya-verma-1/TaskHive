import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { STATUS_CONFIG, PRIORITY_CONFIG, formatDate, isOverdue } from '../utils/helpers';
import {
  ArrowLeft, Plus, Settings, Users, Trash2, Calendar,
  AlertTriangle, MoreVertical, Pencil, UserPlus
} from 'lucide-react';
import toast from 'react-hot-toast';
import TaskModal from '../components/tasks/TaskModal';
import MembersModal from '../components/projects/MembersModal';
import EditProjectModal from '../components/projects/EditProjectModal';
import ConfirmModal from '../components/common/ConfirmModal';

const COLUMNS = ['todo', 'in-progress', 'review', 'done'];

function TaskCard({ task, onEdit, onDelete, isAdmin }) {
  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-3 hover:shadow-sm transition-all group">
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-sm font-medium text-slate-800 leading-snug flex-1">{task.title}</p>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button onClick={() => onEdit(task)} className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600">
            <Pencil className="w-3 h-3" />
          </button>
          {isAdmin && (
            <button onClick={() => onDelete(task)} className="p-1 rounded hover:bg-red-50 text-slate-400 hover:text-red-500">
              <Trash2 className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {task.description && (
        <p className="text-xs text-slate-400 mb-2 line-clamp-2">{task.description}</p>
      )}

      <div className="flex items-center gap-1.5 flex-wrap">
        <span className={`badge ${PRIORITY_CONFIG[task.priority]?.className}`}>
          {PRIORITY_CONFIG[task.priority]?.label}
        </span>

        {task.dueDate && (
          <span className={`badge ${overdue ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-600'}`}>
            {overdue && <AlertTriangle className="w-2.5 h-2.5" />}
            {formatDate(task.dueDate)}
          </span>
        )}
      </div>

      {task.assignedTo && (
        <div className="flex items-center gap-1.5 mt-2.5 pt-2.5 border-t border-slate-100">
          <img src={task.assignedTo.avatar} alt={task.assignedTo.name} className="w-4 h-4 rounded-full" />
          <span className="text-xs text-slate-500 truncate">{task.assignedTo.name}</span>
        </div>
      )}
    </div>
  );
}

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [showMembers, setShowMembers] = useState(false);
  const [showEditProject, setShowEditProject] = useState(false);
  const [deletingTask, setDeletingTask] = useState(null);
  const [defaultStatus, setDefaultStatus] = useState('todo');

  const fetchData = async () => {
    try {
      const [projRes, taskRes] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/tasks/project/${id}`)
      ]);
      setProject(projRes.data.project);
      setTasks(taskRes.data.tasks);
    } catch (err) {
      toast.error('Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [id]);

  const isAdmin = project?.members?.find(
    m => m.user._id === user?._id
  )?.role === 'admin';

  const tasksByStatus = COLUMNS.reduce((acc, status) => {
    acc[status] = tasks.filter(t => t.status === status);
    return acc;
  }, {});

  const handleAddTask = (status) => {
    setDefaultStatus(status);
    setEditingTask(null);
    setShowTaskModal(true);
  };

  const handleTaskSaved = (task, isEdit) => {
    if (isEdit) {
      setTasks(prev => prev.map(t => t._id === task._id ? task : t));
    } else {
      setTasks(prev => [task, ...prev]);
    }
    setShowTaskModal(false);
    setEditingTask(null);
  };

  const handleDeleteTask = async () => {
    try {
      await api.delete(`/tasks/${deletingTask._id}`);
      setTasks(prev => prev.filter(t => t._id !== deletingTask._id));
      toast.success('Task deleted');
    } catch {
      toast.error('Failed to delete task');
    } finally {
      setDeletingTask(null);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const res = await api.patch(`/tasks/${taskId}/status`, { status: newStatus });
      setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status: newStatus } : t));
    } catch {
      toast.error('Failed to update status');
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!project) return (
    <div className="p-6 text-center text-slate-500">Project not found</div>
  );

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 bg-white border-b border-slate-200 flex-shrink-0">
        <div className="flex items-center gap-3 mb-3">
          <Link to="/projects" className="text-slate-400 hover:text-slate-600 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div
            className="w-7 h-7 rounded-lg flex-shrink-0"
            style={{ backgroundColor: project.color || '#6366f1' }}
          />
          <div className="flex-1 min-w-0">
            <h1 className="font-display font-bold text-slate-900 text-lg leading-none">{project.name}</h1>
            {project.description && (
              <p className="text-xs text-slate-400 mt-0.5 truncate">{project.description}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowMembers(true)}
              className="btn-secondary flex items-center gap-1.5 text-xs py-1.5"
            >
              <Users className="w-3.5 h-3.5" />
              {project.members?.length} members
            </button>
            {isAdmin && (
              <button onClick={() => setShowEditProject(true)} className="btn-secondary p-1.5">
                <Settings className="w-4 h-4" />
              </button>
            )}
            <button onClick={() => handleAddTask('todo')} className="btn-primary flex items-center gap-1.5 text-xs py-1.5 px-3">
              <Plus className="w-3.5 h-3.5" /> Add Task
            </button>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto p-6">
        <div className="flex gap-4 h-full" style={{ minWidth: 'max-content' }}>
          {COLUMNS.map(status => {
            const config = STATUS_CONFIG[status];
            const columnTasks = tasksByStatus[status] || [];
            return (
              <div key={status} className="w-72 flex flex-col">
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <span className={`badge ${config.className}`}>{config.label}</span>
                    <span className="text-xs text-slate-400 font-medium">{columnTasks.length}</span>
                  </div>
                  <button
                    onClick={() => handleAddTask(status)}
                    className="p-1 rounded hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex-1 bg-slate-100 rounded-xl p-2 space-y-2 min-h-[200px]">
                  {columnTasks.map(task => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      onEdit={(t) => { setEditingTask(t); setShowTaskModal(true); }}
                      onDelete={setDeletingTask}
                      isAdmin={isAdmin}
                    />
                  ))}
                  {columnTasks.length === 0 && (
                    <div className="text-center py-6">
                      <p className="text-xs text-slate-400">No tasks</p>
                    </div>
                  )}
                  <button
                    onClick={() => handleAddTask(status)}
                    className="w-full py-2 text-xs text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition-colors flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add task
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showTaskModal && (
        <TaskModal
          project={project}
          task={editingTask}
          defaultStatus={defaultStatus}
          onClose={() => { setShowTaskModal(false); setEditingTask(null); }}
          onSaved={handleTaskSaved}
        />
      )}

      {showMembers && (
        <MembersModal
          project={project}
          isAdmin={isAdmin}
          onClose={() => setShowMembers(false)}
          onUpdated={setProject}
        />
      )}

      {showEditProject && (
        <EditProjectModal
          project={project}
          onClose={() => setShowEditProject(false)}
          onUpdated={setProject}
        />
      )}

      {deletingTask && (
        <ConfirmModal
          title="Delete Task"
          message={`Are you sure you want to delete "${deletingTask.title}"?`}
          confirmLabel="Delete"
          onConfirm={handleDeleteTask}
          onCancel={() => setDeletingTask(null)}
          danger
        />
      )}
    </div>
  );
}
