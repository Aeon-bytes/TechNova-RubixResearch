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
  const institutionCrest = 'https://lh3.googleusercontent.com/aida-public/AB6AXuC-9aU3u7Gb4oL1fceV6Ss4QXi3JjluEYWi93QAFBII-kVjrR1dCNRnZqinuDBbgE9V-7moMrK2akCr9l9dLlX8xV3IUHhKecvHtRGIyBAM-zeJt53OAPN-w65iFanrniv-S9HpVb-rnw6OTa1q2-yoAhpC0TgETBuDFC2DOOaWa89bMa8jLtqnOwdr5h-4CND3_fqsjWa_pkQPBMDrSVHOHkG2qxqtDVA6eemBggilOb10BxXf8zsR';

  const userRole = currentUser?.role?.toUpperCase() || 'STUDENT';
  const isAdmin = userRole === 'ADMIN';
  const isStaffOrAdmin = userRole === 'STAFF' || userRole === 'ADMIN' || userRole.includes('RESEARCHER') || userRole.includes('FELLOW');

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
    <aside className="hidden md:flex bg-[#EBE7E0] text-[#1A1A1A] fixed left-0 top-16 h-[calc(100vh-64px)] w-70 flex-col p-5 z-30 border-r border-black/10">
      {/* Institution / Department Header */}
      <div className="flex items-center gap-3 p-3 mb-6 rounded-2xl bg-[#F5F2ED] border border-black/10 shadow-xs">
        <div className="w-10 h-10 rounded-xl overflow-hidden bg-white flex items-center justify-center shrink-0 border border-black/10">
          <img src={institutionCrest} alt="Department Emblem" className="w-full h-full object-cover" />
        </div>
        <div className="overflow-hidden">
          <h2 className="font-serif text-[#1A1A1A] text-sm font-bold leading-tight truncate italic">
            {currentUser?.department || 'Department of Physics'}
          </h2>
          <p className="text-[10px] uppercase tracking-wider text-[#1A1A1A]/70 font-sans font-bold flex items-center gap-1">
            <span className={`w-2 h-2 rounded-full ${isAdmin ? 'bg-amber-500' : isStaffOrAdmin ? 'bg-blue-500' : 'bg-emerald-500'}`}></span>
            {formatRoleLabel(currentUser?.role || 'STUDENT')}
          </p>
        </div>
      </div>

      {/* Primary CTA: Only staff & admin can create new research, or available for all with role feedback */}
      <div className="px-1 mb-6">
        <button
          onClick={onOpenNewResearchModal}
          className="w-full py-3 px-4 bg-[#1A1A1A] text-[#F5F2ED] font-semibold text-xs tracking-widest uppercase rounded-xl hover:bg-black transition-all flex justify-center items-center gap-2 group cursor-pointer shadow-xs"
        >
          <span className="material-symbols-outlined text-base group-hover:rotate-90 transition-transform">
            add
          </span>
          New Research
        </button>
      </div>

      {/* Navigation Tabs */}
      <nav className="flex-1 space-y-2 text-[11px] uppercase tracking-widest">
        <div className="text-[9px] uppercase tracking-[0.25em] font-bold text-[#1A1A1A]/40 px-3 mb-2">
          Atelier // Navigation
        </div>

        {/* Research / Dashboard */}
        <button
          onClick={() => onNavigate('dashboard')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl border transition-all font-bold ${
            activeView === 'dashboard' || activeView === 'library'
              ? 'border-black/20 text-[#1A1A1A] bg-[#F5F2ED] shadow-xs'
              : 'border-transparent text-[#1A1A1A]/60 hover:text-[#1A1A1A] hover:bg-[#F5F2ED]/60'
          }`}
        >
          <span className="material-symbols-outlined text-lg">folder</span>
          Dashboard
        </button>

        {/* Analytics Panel */}
        <button
          onClick={() => onNavigate('analytics')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl border transition-all font-bold ${
            activeView === 'analytics'
              ? 'border-black/20 text-[#1A1A1A] bg-[#F5F2ED] shadow-xs'
              : 'border-transparent text-[#1A1A1A]/60 hover:text-[#1A1A1A] hover:bg-[#F5F2ED]/60'
          }`}
        >
          <span className="material-symbols-outlined text-lg">analytics</span>
          Analytics
        </button>

        {/* Assign Role (Admin & Staff) */}
        <button
          onClick={() => onNavigate('assign_role')}
          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border transition-all font-bold ${
            activeView === 'assign_role'
              ? 'border-black/20 text-[#1A1A1A] bg-[#F5F2ED] shadow-xs'
              : 'border-transparent text-[#1A1A1A]/60 hover:text-[#1A1A1A] hover:bg-[#F5F2ED]/60'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-lg">person_add</span>
            Team Roles
          </div>
          {isAdmin && (
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-200 text-amber-900 font-bold">
              Admin
            </span>
          )}
        </button>
      </nav>

      {/* Bottom Footer Options */}
      <div className="pt-4 border-t border-black/10 space-y-1 text-[11px] uppercase tracking-widest">
        <button
          onClick={() => onNavigate('settings')}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all font-bold ${
            activeView === 'settings'
              ? 'text-[#1A1A1A] bg-[#F5F2ED]'
              : 'text-[#1A1A1A]/60 hover:text-[#1A1A1A] hover:bg-[#F5F2ED]/60'
          }`}
        >
          <span className="material-symbols-outlined text-lg">settings</span>
          Settings
        </button>

        <button
          onClick={onSignOut}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[#1A1A1A]/60 hover:text-[#ba1a1a] hover:bg-[#ba1a1a]/10 transition-all font-bold"
        >
          <span className="material-symbols-outlined text-lg">logout</span>
          Log Out
        </button>
      </div>
    </aside>
  );
};
