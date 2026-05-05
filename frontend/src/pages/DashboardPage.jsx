import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { STATUS_CONFIG, PRIORITY_CONFIG, formatDate, formatRelative, isOverdue } from '../utils/helpers';
import {
  FolderKanban, CheckSquare, AlertTriangle, TrendingUp,
  Clock, ArrowRight, Circle
} from 'lucide-react';

function StatCard({ label, value, icon: Icon, color, subtext }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 font-medium">{label}</p>
          <p className="text-3xl font-display font-bold text-slate-900 mt-1">{value}</p>
          {subtext && <p className="text-xs text-slate-400 mt-1">{subtext}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/tasks/dashboard')
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const { stats, recentTasks, upcomingTasks } = data || {};
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900">
          {greeting}, {user?.name?.split(' ')[0]}
        </h1>
        <p className="text-slate-500 text-sm mt-1">Here's what's happening with your projects today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Projects"
          value={stats?.totalProjects || 0}
          icon={FolderKanban}
          color="bg-indigo-100 text-indigo-600"
        />
        <StatCard
          label="My Tasks"
          value={stats?.myTasks || 0}
          icon={CheckSquare}
          color="bg-blue-100 text-blue-600"
        />
        <StatCard
          label="Overdue"
          value={stats?.overdueTasks || 0}
          icon={AlertTriangle}
          color="bg-red-100 text-red-500"
        />
        <StatCard
          label="Completed"
          value={stats?.statusCounts?.done || 0}
          icon={TrendingUp}
          color="bg-green-100 text-green-600"
          subtext={`of ${stats?.totalTasks || 0} total`}
        />
      </div>

      {/* Status breakdown */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold text-slate-700 mb-4">Task Overview</h2>
        <div className="grid grid-cols-4 gap-3">
          {Object.entries(STATUS_CONFIG).map(([key, config]) => (
            <div key={key} className="text-center">
              <div className={`badge ${config.className} justify-center mb-2 w-full py-1`}>
                {config.label}
              </div>
              <p className="text-2xl font-display font-bold text-slate-800">
                {stats?.statusCounts?.[key] || 0}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Recent activity */}
        <div className="lg:col-span-2 card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-700">Recent Activity</h2>
            <Link to="/projects" className="text-xs text-indigo-600 hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {recentTasks?.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-8">No tasks yet. Create a project to get started!</p>
          ) : (
            <div className="space-y-2">
              {recentTasks?.map(task => (
                <div key={task._id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: task.project?.color || '#6366f1' }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{task.title}</p>
                    <p className="text-xs text-slate-400">
                      {task.project?.name} · {formatRelative(task.updatedAt)}
                    </p>
                  </div>
                  <span className={`badge ${STATUS_CONFIG[task.status]?.className} flex-shrink-0`}>
                    {STATUS_CONFIG[task.status]?.label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming due */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-slate-500" />
            <h2 className="text-sm font-semibold text-slate-700">Due Soon</h2>
          </div>
          {upcomingTasks?.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-8">No upcoming deadlines.</p>
          ) : (
            <div className="space-y-3">
              {upcomingTasks?.map(task => (
                <div key={task._id} className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                  <p className="text-sm font-medium text-slate-800 truncate">{task.title}</p>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-xs text-slate-400">{task.project?.name}</span>
                    <span className={`text-xs font-medium ${isOverdue(task.dueDate, task.status) ? 'text-red-500' : 'text-slate-500'}`}>
                      {formatDate(task.dueDate)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
