import React, { useState } from 'react';
import { User } from '../types';
import { updateUserProfileApi } from '../api/paperApi';

interface SettingsModalProps {
  currentUser: User | null;
  onSaveUser: (updatedUser: Partial<User>) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ currentUser, onSaveUser }) => {
  const [name, setName] = useState(currentUser?.name || 'Researcher');
  const [department, setDepartment] = useState(currentUser?.department || 'Department of Physics');
  const [role, setRole] = useState(currentUser?.role || 'STUDENT');
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (currentUser?.userId || currentUser?.id) {
        const uId = currentUser.userId || currentUser.id;
        await updateUserProfileApi(
          uId,
          {
            name: name.trim(),
            mail: currentUser.email,
            role: role.trim().toUpperCase(),
            department: department.trim(),
            status: 'active',
          },
          currentUser.token
        );
      }
      onSaveUser({ name, department, role: role.toUpperCase() });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      console.error('Failed to update settings in DB:', err);
      setError(err?.message || 'Failed to save settings to database');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 py-6 md:py-10 space-y-6 animate-in fade-in duration-150 font-sans">
      <div>
        <h1 className="font-extrabold text-2xl md:text-3xl text-slate-900 mb-1 tracking-tight">
          Department & User Settings
        </h1>
        <p className="text-xs md:text-sm text-slate-600">
          Manage your institutional identity, department affiliation, and notification preferences stored in database.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
        <form onSubmit={handleSubmit} className="space-y-5 text-xs font-sans">
          {savedSuccess && (
            <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg flex items-center gap-2 font-bold text-xs">
              <span className="material-symbols-outlined text-base text-emerald-600">check_circle</span>
              Settings successfully saved to database!
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-50 text-red-800 border border-red-200 rounded-lg flex items-center gap-2 font-bold text-xs">
              <span className="material-symbols-outlined text-base text-red-600">error</span>
              {error}
            </div>
          )}

          <div>
            <label className="block uppercase tracking-wider text-[10px] font-bold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block uppercase tracking-wider text-[10px] font-bold text-slate-700 mb-1">Department</label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block uppercase tracking-wider text-[10px] font-bold text-slate-700 mb-1">Academic Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-blue-500"
            >
              <option value="STUDENT">Student / PhD Candidate</option>
              <option value="STAFF">Academic Staff / Researcher</option>
              <option value="ADMIN">Administrator / Lab Manager</option>
            </select>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={emailNotifs}
                onChange={(e) => setEmailNotifs(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-xs font-semibold text-slate-700">
                Receive email alerts for new citations and peer review updates
              </span>
            </label>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-blue-700 transition-colors cursor-pointer shadow-xs disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-base">progress_activity</span>
                  Saving to Database...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
