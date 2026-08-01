import React, { useState } from 'react';
import { User } from '../types';

interface SettingsModalProps {
  currentUser: User | null;
  onSaveUser: (updatedUser: Partial<User>) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ currentUser, onSaveUser }) => {
  const [name, setName] = useState(currentUser?.name || 'Dr. Elena Rostova');
  const [department, setDepartment] = useState(currentUser?.department || 'Department of Physics');
  const [role, setRole] = useState(currentUser?.role || 'Senior Researcher');
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveUser({ name, department, role });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 py-6 md:py-10 space-y-6 animate-in fade-in duration-200">
      <div>
        <h1 className="font-serif font-bold italic text-3xl md:text-4xl text-[#1A1A1A] mb-1">
          Department & User Settings
        </h1>
        <p className="text-xs md:text-sm text-[#1A1A1A]/70 font-sans">
          Manage your institutional identity, department affiliation, and notification preferences.
        </p>
      </div>

      <div className="bg-white/90 border border-black/10 rounded-2xl p-6 shadow-xs">
        <form onSubmit={handleSubmit} className="space-y-6 text-xs font-sans">
          {savedSuccess && (
            <div className="p-3 bg-[#10b981]/15 text-[#047857] border border-[#10b981]/30 rounded-xl flex items-center gap-2 font-bold text-xs">
              <span className="material-symbols-outlined text-base">check_circle</span>
              Settings successfully saved!
            </div>
          )}

          <div>
            <label className="block uppercase tracking-wider text-[10px] font-bold text-[#1A1A1A]/70 mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-black/15 rounded-xl text-xs text-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]"
            />
          </div>

          <div>
            <label className="block uppercase tracking-wider text-[10px] font-bold text-[#1A1A1A]/70 mb-1">Department</label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-black/15 rounded-xl text-xs text-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]"
            />
          </div>

          <div>
            <label className="block uppercase tracking-wider text-[10px] font-bold text-[#1A1A1A]/70 mb-1">Role Title</label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-black/15 rounded-xl text-xs text-[#1A1A1A] focus:ring-1 focus:ring-[#1A1A1A]"
            />
          </div>

          <div className="pt-2 border-t border-black/10">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={emailNotifs}
                onChange={(e) => setEmailNotifs(e.target.checked)}
                className="h-4 w-4 rounded border-black/20 text-[#1A1A1A] focus:ring-[#1A1A1A]"
              />
              <span className="text-xs font-semibold text-[#1A1A1A]/80">
                Receive email alerts for new citations and peer review updates
              </span>
            </label>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              className="px-6 py-3 bg-[#1A1A1A] text-[#F5F2ED] rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-black transition-colors"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
