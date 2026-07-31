import React, { useState } from 'react';
import { User, ViewMode, NotificationItem } from '../types';

interface TopNavBarProps {
  currentUser: User | null;
  activeView: ViewMode;
  onNavigate: (view: ViewMode) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  notifications: NotificationItem[];
  onMarkNotificationRead: (id: string) => void;
  onSignOut: () => void;
}

export const TopNavBar: React.FC<TopNavBarProps> = ({
  currentUser,
  activeView,
  onNavigate,
  searchQuery,
  onSearchChange,
  notifications,
  onMarkNotificationRead,
  onSignOut,
}) => {
  const [showNotificationsPopover, setShowNotificationsPopover] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="bg-[#F5F2ED] text-[#1A1A1A] border-b border-black/10 fixed top-0 left-0 w-full z-40 flex justify-between items-center px-4 md:px-10 h-16 backdrop-blur-md">
      <div className="flex items-center gap-6">
        {/* Brand Logo */}
        <button
          onClick={() => onNavigate('dashboard')}
          className="text-lg md:text-xl font-serif font-bold italic text-[#1A1A1A] tracking-tight hover:opacity-80 transition-opacity flex items-center gap-2"
        >
          Rubix Research <span className="text-[9px] not-italic tracking-[0.2em] uppercase font-sans font-bold opacity-50 ml-1">// Studio</span>
        </button>

        {/* Desktop Navigation Links */}
        {currentUser && (
          <nav className="hidden md:flex items-center gap-6 ml-4 text-[11px] uppercase tracking-widest">
            <button
              onClick={() => onNavigate('dashboard')}
              className={`pb-1 font-semibold transition-all ${
                activeView === 'dashboard'
                  ? 'text-[#1A1A1A] border-b-2 border-[#1A1A1A]'
                  : 'text-[#1A1A1A]/60 hover:text-[#1A1A1A]'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => onNavigate('library')}
              className={`pb-1 font-semibold transition-all ${
                activeView === 'library'
                  ? 'text-[#1A1A1A] border-b-2 border-[#1A1A1A]'
                  : 'text-[#1A1A1A]/60 hover:text-[#1A1A1A]'
              }`}
            >
              Library
            </button>
          </nav>
        )}
      </div>

      {currentUser ? (
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Search Bar */}
          <div className="relative hidden sm:block w-48 lg:w-64">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#1A1A1A]/50 text-lg pointer-events-none">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search research..."
              className="w-full pl-9 pr-4 py-1.5 bg-[#EBE7E0] border border-black/10 rounded-full focus:ring-1 focus:ring-[#1A1A1A] text-xs text-[#1A1A1A] placeholder:text-[#1A1A1A]/50 transition-all font-sans"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[#1A1A1A]/50 hover:text-black"
              >
                ✕
              </button>
            )}
          </div>

          {/* Action Icons */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotificationsPopover(!showNotificationsPopover)}
                aria-label="Notifications"
                className="p-2 text-[#1A1A1A]/70 hover:text-[#1A1A1A] transition-colors rounded-full hover:bg-[#EBE7E0] relative"
              >
                <span className="material-symbols-outlined text-xl">notifications</span>
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-[#ba1a1a] rounded-full ring-2 ring-[#F5F2ED]"></span>
                )}
              </button>

              {/* Notifications Popover */}
              {showNotificationsPopover && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#F5F2ED] border border-black/15 rounded-2xl shadow-xl p-4 z-50">
                  <div className="flex items-center justify-between pb-3 border-b border-black/10">
                    <h3 className="font-serif font-bold text-sm text-[#1A1A1A] flex items-center gap-2">
                      <span className="material-symbols-outlined text-base">notifications</span>
                      Notifications
                    </h3>
                    <span className="text-[10px] uppercase tracking-widest bg-[#EBE7E0] px-2 py-0.5 rounded-full font-semibold text-[#1A1A1A]">
                      {unreadCount} unread
                    </span>
                  </div>

                  <div className="divide-y divide-black/5 max-h-72 overflow-y-auto my-2">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-[#1A1A1A]/60 text-center py-6">No notifications</p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => onMarkNotificationRead(n.id)}
                          className={`p-3 text-xs cursor-pointer hover:bg-[#EBE7E0] transition-colors rounded-lg my-1 ${
                            !n.read ? 'bg-[#EBE7E0]/80 font-medium' : 'text-[#1A1A1A]/70'
                          }`}
                        >
                          <div className="flex justify-between items-start mb-1">
                            <span className="text-[#1A1A1A] leading-snug">{n.title}</span>
                          </div>
                          <span className="text-[10px] text-[#1A1A1A]/50">{n.time}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Help Button */}
            <button
              onClick={() => setShowHelpModal(true)}
              aria-label="Help"
              className="p-2 text-[#1A1A1A]/70 hover:text-[#1A1A1A] transition-colors rounded-full hover:bg-[#EBE7E0]"
            >
              <span className="material-symbols-outlined text-xl">help</span>
            </button>
          </div>

          {/* Profile Avatar & Menu */}
          <div className="relative ml-1">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="w-8 h-8 rounded-full overflow-hidden border border-black/20 hover:border-[#1A1A1A] transition-all shrink-0 focus:outline-none"
            >
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.name}
                className="w-full h-full object-cover"
              />
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-[#F5F2ED] border border-black/15 rounded-2xl shadow-xl p-2 z-50">
                <div className="px-3 py-2 border-b border-black/10">
                  <p className="font-serif font-bold text-xs text-[#1A1A1A]">{currentUser.name}</p>
                  <p className="text-[10px] text-[#1A1A1A]/60 truncate">{currentUser.email}</p>
                  <span className="inline-block mt-1 text-[9px] uppercase tracking-wider bg-[#EBE7E0] text-[#1A1A1A] px-2 py-0.5 rounded font-semibold">
                    {currentUser.role}
                  </span>
                </div>

                <div className="py-1">
                  <button
                    onClick={() => {
                      onNavigate('settings');
                      setShowProfileMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-[#1A1A1A] hover:bg-[#EBE7E0] rounded-lg flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-base">settings</span>
                    Department Settings
                  </button>
                  <button
                    onClick={() => {
                      onSignOut();
                      setShowProfileMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-[#ba1a1a] hover:bg-[#ba1a1a]/10 rounded-lg flex items-center gap-2 mt-1"
                  >
                    <span className="material-symbols-outlined text-base">logout</span>
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <button
          onClick={() => onNavigate('login')}
          className="px-4 py-1.5 bg-[#1A1A1A] text-[#F5F2ED] rounded-lg text-xs font-semibold tracking-wider uppercase hover:bg-black transition-colors"
        >
          Sign In
        </button>
      )}

      {/* Help Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#F5F2ED] border border-black/20 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowHelpModal(false)}
              className="absolute top-4 right-4 text-[#1A1A1A]/60 hover:text-black"
            >
              ✕
            </button>
            <div className="flex items-center gap-3 mb-4">
              <span className="material-symbols-outlined text-3xl text-[#1A1A1A]">help_center</span>
              <div>
                <h3 className="font-serif font-bold text-lg text-[#1A1A1A]">Rubix Help Center</h3>
                <p className="text-[10px] uppercase tracking-widest text-[#1A1A1A]/60">Academic Research Management Guide</p>
              </div>
            </div>
            <div className="space-y-3 text-xs text-[#1A1A1A] leading-relaxed font-sans">
              <p>
                <strong>Dashboard & Library:</strong> Search through institutional papers, filter by domain, or sort by citations and publication year.
              </p>
              <p>
                <strong>Citations & PDF:</strong> Click on any research paper to read abstracts, generate BibTeX / APA / MLA citations, or open the PDF viewer.
              </p>
              <p>
                <strong>AI Paper Assistant:</strong> Ask questions about any research paper to receive summaries, methodology breakdowns, or simplified key takeaways.
              </p>
              <p>
                <strong>Role Assignment:</strong> Department heads can manage lab roles and invite collaborators under the "Assign Role" panel.
              </p>
            </div>
            <button
              onClick={() => setShowHelpModal(false)}
              className="mt-6 w-full py-2 bg-[#1A1A1A] text-[#F5F2ED] rounded-lg text-xs font-semibold uppercase tracking-wider hover:bg-black transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
