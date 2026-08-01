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
    <>
      {/* Invisible Backdrop Overlay: Clicking anywhere on screen closes popovers */}
      {(showNotificationsPopover || showProfileMenu) && (
        <div
          className="fixed inset-0 z-30 bg-transparent"
          onClick={() => {
            setShowNotificationsPopover(false);
            setShowProfileMenu(false);
          }}
        />
      )}

      <header className="bg-white text-slate-900 border-b border-slate-200 fixed top-0 left-0 w-full z-40 flex justify-between items-center px-4 md:px-8 h-16 shadow-xs font-sans">
        <div className="flex items-center gap-6">
          {/* Brand Logo */}
          <button
            onClick={() => onNavigate('dashboard')}
            className="text-lg md:text-xl font-extrabold text-blue-600 tracking-tight hover:text-blue-700 transition-colors flex items-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-2xl text-purple-600">school</span>
            Rubix Research
            <span className="text-[10px] tracking-wider uppercase font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full ml-1">
              Edu Portal
            </span>
          </button>

          {/* Desktop Navigation Links */}
          {currentUser && (
            <nav className="hidden md:flex items-center gap-6 ml-4 text-xs font-semibold uppercase tracking-wider">
              <button
                onClick={() => onNavigate('dashboard')}
                className={`pb-1 transition-all cursor-pointer ${
                  activeView === 'dashboard'
                    ? 'text-blue-600 border-b-2 border-blue-600 font-bold'
                    : 'text-slate-600 hover:text-blue-600'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => onNavigate('library')}
                className={`pb-1 transition-all cursor-pointer ${
                  activeView === 'library'
                    ? 'text-blue-600 border-b-2 border-blue-600 font-bold'
                    : 'text-slate-600 hover:text-blue-600'
                }`}
              >
                Personal Library
              </button>
            </nav>
          )}
        </div>

        {currentUser ? (
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Search Bar */}
            <div className="relative hidden sm:block w-48 lg:w-64">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg pointer-events-none">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search research..."
                className="w-full pl-9 pr-4 py-1.5 bg-slate-100 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white text-xs text-slate-800 placeholder:text-slate-400 transition-all font-sans"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-700"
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
                  onClick={() => {
                    setShowNotificationsPopover(!showNotificationsPopover);
                    setShowProfileMenu(false);
                  }}
                  aria-label="Notifications"
                  className="p-2 text-slate-600 hover:text-blue-600 transition-colors rounded-lg hover:bg-slate-100 relative cursor-pointer"
                >
                  <span className="material-symbols-outlined text-xl">notifications</span>
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-purple-600 rounded-full ring-2 ring-white"></span>
                  )}
                </button>

                {/* Notifications Popover */}
                {showNotificationsPopover && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-lg p-4 z-50">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                        <span className="material-symbols-outlined text-base text-blue-600">notifications</span>
                        Notifications
                      </h3>
                      <span className="text-[10px] uppercase tracking-wider bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-bold">
                        {unreadCount} unread
                      </span>
                    </div>

                    <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto my-2">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-slate-500 text-center py-6">No notifications</p>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n.id}
                            onClick={() => onMarkNotificationRead(n.id)}
                            className={`p-3 text-xs cursor-pointer hover:bg-slate-50 transition-colors rounded-lg my-1 ${
                              !n.read ? 'bg-blue-50/60 font-medium' : 'text-slate-600'
                            }`}
                          >
                            <div className="flex justify-between items-start mb-1">
                              <span className="text-slate-800 leading-snug">{n.title}</span>
                            </div>
                            <span className="text-[10px] text-slate-400">{n.time}</span>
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
                className="p-2 text-slate-600 hover:text-blue-600 transition-colors rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <span className="material-symbols-outlined text-xl">help</span>
              </button>
            </div>

            {/* Profile Menu */}
            <div className="relative ml-1">
              <button
                onClick={() => {
                  setShowProfileMenu(!showProfileMenu);
                  setShowNotificationsPopover(false);
                }}
                className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer border border-slate-200"
              >
                <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                  {currentUser.name.charAt(0)}
                </div>
                <span className="text-xs font-semibold text-slate-700 hidden sm:inline truncate max-w-28">
                  {currentUser.name}
                </span>
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-lg p-2 z-50">
                  <div className="px-3 py-2 border-b border-slate-100">
                    <p className="font-bold text-xs text-slate-900">{currentUser.name}</p>
                    <p className="text-[10px] text-slate-500 truncate">{currentUser.email}</p>
                    <span className="inline-block mt-1 text-[9px] uppercase tracking-wider bg-purple-100 text-purple-700 px-2 py-0.5 rounded font-bold">
                      {currentUser.role}
                    </span>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={() => {
                        onNavigate('settings');
                        setShowProfileMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-2 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-base text-slate-500">settings</span>
                      Department Settings
                    </button>
                    <button
                      onClick={() => {
                        onSignOut();
                        setShowProfileMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2 mt-1 cursor-pointer font-medium"
                    >
                      <span className="material-symbols-outlined text-base text-red-500">logout</span>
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
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold tracking-wider uppercase hover:bg-blue-700 transition-colors shadow-xs cursor-pointer"
          >
            Sign In
          </button>
        )}

        {/* Help Modal */}
        {showHelpModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-xl relative">
              <button
                onClick={() => setShowHelpModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 text-sm font-bold"
              >
                ✕
              </button>
              <div className="flex items-center gap-3 mb-4">
                <span className="material-symbols-outlined text-3xl text-blue-600">help_center</span>
                <div>
                  <h3 className="font-bold text-base text-slate-900">Rubix Educational Portal Guide</h3>
                  <p className="text-[10px] uppercase tracking-wider text-purple-600 font-bold">Help & Resources</p>
                </div>
              </div>
              <div className="space-y-3 text-xs text-slate-600 leading-relaxed font-sans">
                <p>
                  <strong className="text-slate-900">Dashboard & Personal Library:</strong> Search through academic publications, filter by tags, and save items to your personal library.
                </p>
                <p>
                  <strong className="text-slate-900">URL Sharing:</strong> Click Share on any research paper to copy the current page link directly to your clipboard.
                </p>
                <p>
                  <strong className="text-slate-900">User Roles:</strong> Faculty and staff can manage team roles and submit new research entries.
                </p>
              </div>
              <button
                onClick={() => setShowHelpModal(false)}
                className="mt-6 w-full py-2 bg-blue-600 text-white rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-blue-700 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
