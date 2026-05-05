import { useState } from 'react';
import { X, UserPlus, Crown, Trash2, Shield, User } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

export default function MembersModal({ project, isAdmin, onClose, onUpdated }) {
  const { user } = useAuth();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('member');
  const [adding, setAdding] = useState(false);

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!email) return;
    setAdding(true);
    try {
      const res = await api.post(`/projects/${project._id}/members`, { email, role });
      onUpdated(res.data.project);
      setEmail('');
      toast.success('Member added!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add member');
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveMember = async (userId) => {
    try {
      await api.delete(`/projects/${project._id}/members/${userId}`);
      onUpdated({
        ...project,
        members: project.members.filter(m => m.user._id !== userId)
      });
      toast.success('Member removed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove');
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.put(`/projects/${project._id}/members/${userId}/role`, { role: newRole });
      onUpdated({
        ...project,
        members: project.members.map(m =>
          m.user._id === userId ? { ...m, role: newRole } : m
        )
      });
      toast.success('Role updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay bg-black/40">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl modal-content">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <h2 className="font-display font-bold text-slate-900">Team Members</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">
          {/* Add member form (admin only) */}
          {isAdmin && (
            <form onSubmit={handleAddMember} className="flex gap-2 mb-5">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="input-field flex-1"
                placeholder="Add by email..."
              />
              <select
                value={role}
                onChange={e => setRole(e.target.value)}
                className="input-field w-28 flex-shrink-0"
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
              <button type="submit" disabled={adding} className="btn-primary px-3 flex-shrink-0">
                {adding ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <UserPlus className="w-4 h-4" />}
              </button>
            </form>
          )}

          {/* Members list */}
          <div className="space-y-2">
            {project.members?.map(member => {
              const isOwner = member.user._id === project.owner._id;
              const isSelf = member.user._id === user?._id;
              return (
                <div key={member.user._id} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-50">
                  <img src={member.user.avatar} alt={member.user.name} className="w-8 h-8 rounded-full" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">
                      {member.user.name}
                      {isSelf && <span className="ml-1 text-xs text-slate-400">(you)</span>}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{member.user.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {isOwner ? (
                      <span className="badge bg-amber-100 text-amber-700">
                        <Crown className="w-3 h-3" /> Owner
                      </span>
                    ) : isAdmin && !isSelf ? (
                      <select
                        value={member.role}
                        onChange={e => handleRoleChange(member.user._id, e.target.value)}
                        className="text-xs border border-slate-200 rounded px-1.5 py-1 focus:outline-none"
                      >
                        <option value="member">Member</option>
                        <option value="admin">Admin</option>
                      </select>
                    ) : (
                      <span className={`badge ${member.role === 'admin' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
                        {member.role}
                      </span>
                    )}
                    {isAdmin && !isOwner && !isSelf && (
                      <button
                        onClick={() => handleRemoveMember(member.user._id)}
                        className="p-1 rounded hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
