import React, { useState } from 'react';
import { TeamMember } from '../types';

interface AssignRoleViewProps {
  members: TeamMember[];
  onUpdateMemberRole: (memberId: string, newRole: TeamMember['role']) => void;
  onInviteMember: (member: Omit<TeamMember, 'id'>) => void;
}

export const AssignRoleView: React.FC<AssignRoleViewProps> = ({
  members,
  onUpdateMemberRole,
  onInviteMember,
}) => {
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<TeamMember['role']>('Postdoc Fellow');
  const [newDept, setNewDept] = useState('Department of Physics');

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;

    onInviteMember({
      name: newName,
      email: newEmail,
      role: newRole,
      department: newDept,
      papersCount: 0,
      joinedDate: new Date().toISOString().split('T')[0],
      status: 'Invited',
    });

    setNewName('');
    setNewEmail('');
    setShowInviteModal(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10 space-y-8 animate-in fade-in duration-150 font-sans">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-extrabold text-2xl md:text-3xl text-slate-900 mb-1 tracking-tight">
            Team Roles & Permissions
          </h1>
          <p className="text-xs md:text-sm text-slate-600">
            Manage research lab staff, postdoc fellows, and collaborators in the Department of Physics.
          </p>
        </div>

        <button
          onClick={() => setShowInviteModal(true)}
          className="py-2.5 px-4 bg-blue-600 text-white rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 shadow-xs shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-lg">person_add</span>
          Invite Team Member
        </button>
      </div>

      {/* Team Members List Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                <th className="py-3.5 px-6">Researcher</th>
                <th className="py-3.5 px-6">Department</th>
                <th className="py-3.5 px-6">Role</th>
                <th className="py-3.5 px-6">Saved Papers</th>
                <th className="py-3.5 px-6">Status</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-sans">
              {members.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                    No team member records available.
                  </td>
                </tr>
              ) : (
                members.map((member) => (
                  <tr key={member.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-bold text-slate-900 text-sm">{member.name}</div>
                      <div className="text-slate-500 text-xs">{member.email}</div>
                    </td>
                    <td className="py-4 px-6 text-slate-700 font-medium">{member.department}</td>
                    <td className="py-4 px-6">
                      <select
                        value={member.role}
                        onChange={(e) =>
                          onUpdateMemberRole(member.id, e.target.value as TeamMember['role'])
                        }
                        className="px-3 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                      >
                        <option value="Senior Researcher">Senior Researcher</option>
                        <option value="Postdoc Fellow">Postdoc Fellow</option>
                        <option value="PhD Candidate">PhD Candidate</option>
                        <option value="Lab Manager">Lab Manager</option>
                        <option value="External Collaborator">External Collaborator</option>
                      </select>
                    </td>
                    <td className="py-4 px-6 font-bold text-purple-700 text-sm">{member.papersCount}</td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          member.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            member.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                        ></span>
                        {member.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        title="Manage Access"
                        className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-base">manage_accounts</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-xl relative font-sans">
            <button
              onClick={() => setShowInviteModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 text-sm font-bold"
            >
              ✕
            </button>

            <h3 className="font-bold text-lg text-slate-900 mb-1">
              Invite Team Member
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Send an invitation email to grant repository permissions.
            </p>

            <form onSubmit={handleInviteSubmit} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block uppercase tracking-wider text-[10px] font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Dr. Richard Feynman"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block uppercase tracking-wider text-[10px] font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="r.feynman@university.edu"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block uppercase tracking-wider text-[10px] font-bold text-slate-700 mb-1">Assigned Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as TeamMember['role'])}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Senior Researcher">Senior Researcher</option>
                  <option value="Postdoc Fellow">Postdoc Fellow</option>
                  <option value="PhD Candidate">PhD Candidate</option>
                  <option value="Lab Manager">Lab Manager</option>
                  <option value="External Collaborator">External Collaborator</option>
                </select>
              </div>

              <div>
                <label className="block uppercase tracking-wider text-[10px] font-bold text-slate-700 mb-1">Department</label>
                <input
                  type="text"
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-bold uppercase tracking-wider text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-blue-700 cursor-pointer"
                >
                  Send Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
