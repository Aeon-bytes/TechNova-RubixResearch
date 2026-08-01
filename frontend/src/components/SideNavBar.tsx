import React from 'react';
import { ViewMode, User } from '../types';

interface SideNavBarProps {
  currentUser: User | null;
  activeView: ViewMode;
  onNavigate: (view: ViewMode) => void;
  onOpenNewResearchModal: () => void;
  onSignOut: () => void;
}

export const SideNavBar: React.FC<SideNavBarProps> = ({
  currentUser,
  activeView,
  onNavigate,
  onOpenNewResearchModal,
  onSignOut,
}) => {
  const userRole = currentUser?.role?.toUpperCase() || 'STUDENT';
  const isAdmin = userRole === 'ADMIN';
  const isStaffOrAdmin = userRole === 'STAFF' || userRole === 'ADMIN';

  const formatRoleLabel = (role: string) => {
    switch (role.toUpperCase()) {
      case 'ADMIN':
        return 'System Administrator';
      case 'STAFF':
        return 'Academic Staff';
      case 'STUDENT':
        return 'Student Researcher';
      default:
        return role;
    }
  };

  return (
    <aside className="hidden md:flex bg-slate-100 text-slate-800 fixed left-0 top-16 h-[calc(100vh-64px)] w-64 flex-col p-4 z-30 border-r border-slate-200 font-sans">
      {/* Institution / Department Header */}
      <div className="flex items-center gap-3 p-3 mb-5 rounded-xl bg-white border border-slate-200 shadow-xs">
        <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
          <span className="material-symbols-outlined text-lg">school</span>
        </div>
        <div className="overflow-hidden">
          <h2 className="text-slate-900 text-xs font-bold truncate">
            {currentUser?.department || 'Department of Physics'}
          </h2>
          <p className="text-[10px] uppercase tracking-wider text-purple-700 font-bold flex items-center gap-1 mt-0.5">
            <span className={`w-2 h-2 rounded-full ${isAdmin ? 'bg-purple-600' : isStaffOrAdmin ? 'bg-blue-600' : 'bg-emerald-600'}`}></span>
            {formatRoleLabel(currentUser?.role || 'STUDENT')}
          </p>
        </div>
      </div>

      {/* Primary CTA (ADMIN ONLY: hidden for Staff and Students) */}
      {isAdmin && (
        <div className="mb-5">
          <button
            onClick={onOpenNewResearchModal}
            className="w-full py-2.5 px-4 bg-blue-600 text-white font-bold text-xs tracking-wider uppercase rounded-lg hover:bg-blue-700 transition-all flex justify-center items-center gap-2 group cursor-pointer shadow-xs"
          >
            <span className="material-symbols-outlined text-base group-hover:rotate-90 transition-transform">
              add
            </span>
            New Research
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <nav className="flex-1 space-y-1 text-xs font-semibold">
        <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400 px-3 mb-2">
          Navigation
        </div>

        {/* Dashboard */}
        <button
          onClick={() => onNavigate('dashboard')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg border transition-all cursor-pointer ${
            activeView === 'dashboard' || activeView === 'library'
              ? 'border-blue-200 text-blue-700 bg-blue-50 font-bold shadow-xs'
              : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          <span className="material-symbols-outlined text-lg text-blue-600">dashboard</span>
          Dashboard
        </button>

        {/* ADMIN ONLY: Analytics Panel & Roles (User Management) */}
        {isAdmin && (
          <>
            <button
              onClick={() => onNavigate('analytics')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border transition-all cursor-pointer ${
                activeView === 'analytics'
                  ? 'border-blue-200 text-blue-700 bg-blue-50 font-bold shadow-xs'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-lg text-purple-600">analytics</span>
                Analytics
              </div>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-100 text-purple-700 font-bold">
                Admin
              </span>
            </button>

            <button
              onClick={() => onNavigate('assign_role')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border transition-all cursor-pointer ${
                activeView === 'assign_role'
                  ? 'border-blue-200 text-blue-700 bg-blue-50 font-bold shadow-xs'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-lg text-blue-600">people</span>
                Roles
              </div>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-100 text-purple-700 font-bold">
                Admin
              </span>
            </button>
          </>
        )}
      </nav>

      {/* Bottom Footer Options */}
      <div className="pt-3 border-t border-slate-200 space-y-1 text-xs font-semibold">
        <button
          onClick={() => onNavigate('settings')}
          className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-lg transition-all cursor-pointer ${
            activeView === 'settings'
              ? 'text-blue-700 bg-blue-50 font-bold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          <span className="material-symbols-outlined text-lg text-slate-500">settings</span>
          Settings
        </button>

        <button
          onClick={onSignOut}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-red-600 hover:bg-red-50 transition-all font-bold cursor-pointer"
        >
          <span className="material-symbols-outlined text-lg text-red-500">logout</span>
          Log Out
        </button>
      </div>
    </aside>
  );
};
