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
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10 space-y-8 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold italic text-3xl md:text-4xl text-[#1A1A1A] mb-2">
            Assign Role & Team Permissions
          </h1>
          <p className="text-xs md:text-sm text-[#1A1A1A]/70 font-sans">
            Manage research lab staff, postdoc fellows, and external collaborators in the Department of Physics.
          </p>
        </div>

        <button
          onClick={() => setShowInviteModal(true)}
          className="py-3 px-4 bg-[#1A1A1A] text-[#F5F2ED] rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-black transition-colors flex items-center justify-center gap-2 shadow-xs shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-lg">person_add</span>
          Invite Team Member
        </button>
      </div>

      {/* Team Members List Table */}
      <div className="bg-white/90 border border-black/10 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#EBE7E0] border-b border-black/10 text-[10px] font-bold text-[#1A1A1A] uppercase tracking-widest">
                <th className="py-3.5 px-6">Researcher</th>
                <th className="py-3.5 px-6">Department</th>
                <th className="py-3.5 px-6">Role</th>
                <th className="py-3.5 px-6">Papers</th>
                <th className="py-3.5 px-6">Status</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 text-xs font-sans">
              {members.map((member) => (
                <tr key={member.id} className="hover:bg-[#EBE7E0]/40 transition-colors">
                  <td className="py-4 px-6">
                    <div className="font-serif font-bold italic text-[#1A1A1A] text-sm">{member.name}</div>
                    <div className="text-[#1A1A1A]/60 text-xs">{member.email}</div>
                  </td>
                  <td className="py-4 px-6 text-[#1A1A1A]/70">{member.department}</td>
                  <td className="py-4 px-6">
                    <select
                      value={member.role}
                      onChange={(e) =>
                        onUpdateMemberRole(member.id, e.target.value as TeamMember['role'])
                      }
                      className="px-3 py-1 bg-[#EBE7E0] border border-black/10 rounded-lg text-xs font-bold text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] cursor-pointer"
                    >
                      <option value="Senior Researcher">Senior Researcher</option>
                      <option value="Postdoc Fellow">Postdoc Fellow</option>
                      <option value="PhD Candidate">PhD Candidate</option>
                      <option value="Lab Manager">Lab Manager</option>
                      <option value="External Collaborator">External Collaborator</option>
                    </select>
                  </td>
                  <td className="py-4 px-6 font-serif italic font-bold text-[#1A1A1A] text-sm">{member.papersCount}</td>
                  <td className="py-4 px-6">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        member.status === 'Active'
                          ? 'bg-[#10b981]/15 text-[#047857]'
                          : 'bg-[#fef3c7] text-[#b45309]'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          member.status === 'Active' ? 'bg-[#10b981]' : 'bg-[#f59e0b]'
                        }`}
                      ></span>
                      {member.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <button
                      title="Manage Access"
                      className="p-1.5 text-[#1A1A1A]/60 hover:text-[#1A1A1A] hover:bg-[#EBE7E0] rounded-lg transition-colors"
                    >
                      <span className="material-symbols-outlined text-base">manage_accounts</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#F5F2ED] border border-black/20 rounded-2xl max-w-md w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
            <button
              onClick={() => setShowInviteModal(false)}
              className="absolute top-4 right-4 text-[#1A1A1A]/60 hover:text-black"
            >
              ✕
            </button>

            <h3 className="font-serif font-bold italic text-xl text-[#1A1A1A] mb-1">
              Invite Researcher
            </h3>
            <p className="text-xs text-[#1A1A1A]/60 mb-6 font-sans">
              Send an invitation email to grant repository and manuscript permissions.
            </p>

            <form onSubmit={handleInviteSubmit} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block uppercase tracking-wider text-[10px] font-bold text-[#1A1A1A]/70 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Dr. Richard Feynman"
                  className="w-full px-3.5 py-2 bg-white border border-black/15 rounded-xl text-xs text-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]"
                />
              </div>

              <div>
                <label className="block uppercase tracking-wider text-[10px] font-bold text-[#1A1A1A]/70 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="r.feynman@university.edu"
                  className="w-full px-3.5 py-2 bg-white border border-black/15 rounded-xl text-xs text-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]"
                />
              </div>

              <div>
                <label className="block uppercase tracking-wider text-[10px] font-bold text-[#1A1A1A]/70 mb-1">Assigned Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as TeamMember['role'])}
                  className="w-full px-3.5 py-2 bg-white border border-black/15 rounded-xl text-xs text-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]"
                >
                  <option value="Senior Researcher">Senior Researcher</option>
                  <option value="Postdoc Fellow">Postdoc Fellow</option>
                  <option value="PhD Candidate">PhD Candidate</option>
                  <option value="Lab Manager">Lab Manager</option>
                  <option value="External Collaborator">External Collaborator</option>
                </select>
              </div>

              <div>
                <label className="block uppercase tracking-wider text-[10px] font-bold text-[#1A1A1A]/70 mb-1">Department</label>
                <input
                  type="text"
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                  className="w-full px-3.5 py-2 bg-white border border-black/15 rounded-xl text-xs text-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="px-4 py-2 border border-black/15 rounded-xl text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/70 hover:bg-[#EBE7E0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#1A1A1A] text-[#F5F2ED] rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-black"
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
