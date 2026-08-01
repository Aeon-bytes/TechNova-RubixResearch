import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  User,
  Paper,
  ViewMode,
  TeamMember,
  NotificationItem,
} from './types';
import { INITIAL_NOTIFICATIONS } from './data/mockData';
import { TopNavBar } from './components/TopNavBar';
import { SideNavBar } from './components/SideNavBar';
import { PaperCard } from './components/PaperCard';
import { PaperDetailView } from './components/PaperDetailView';
import { LoginCard } from './components/LoginCard';
import { AnalyticPanel } from './components/AnalyticPanel';
import { AssignRoleView } from './components/AssignRoleView';
import { NewResearchModal } from './components/NewResearchModal';
import { SettingsModal } from './components/SettingsModal';
import {
  fetchPapersApi,
  fetchUserLibraryApi,
  savePaperToLibraryApi,
  removePaperFromLibraryApi,
  fetchTeamMembersApi,
  mapPaperDtoToFrontendPaper,
  reviewPaperApi,
} from './api/paperApi';

export default function App() {
  // Session persistence in localStorage
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('rubix_auth_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [activeView, setActiveView] = useState<ViewMode>(() => {
    try {
      const saved = localStorage.getItem('rubix_auth_user');
      return saved ? 'dashboard' : 'login';
    } catch {
      return 'login';
    }
  });

  const [papers, setPapers] = useState<Paper[]>([]);
  const [selectedPaper, setSelectedPaper] = useState<Paper | null>(null);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [loadingPapers, setLoadingPapers] = useState(false);

  // Search, Filter & Sort State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'default' | 'citations' | 'year' | 'title'>('default');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  // Modals
  const [showNewResearchModal, setShowNewResearchModal] = useState(false);

  const isAdmin = currentUser?.role?.toUpperCase() === 'ADMIN';

  // Guard analytics and roles views for Admin only
  useEffect(() => {
    if (currentUser && !isAdmin && (activeView === 'analytics' || activeView === 'assign_role')) {
      setActiveView('dashboard');
    }
  }, [currentUser, isAdmin, activeView]);

  // Load Data from Backend MongoDB Database
  const loadBackendData = useCallback(async () => {
    if (!currentUser) return;
    setLoadingPapers(true);

    try {
      const [rawPapers, userLibrary] = await Promise.all([
        fetchPapersApi(currentUser.token),
        fetchUserLibraryApi(currentUser.token),
      ]);

      const savedIds = userLibrary.map((p) => p.paperId);
      const mappedPapers = rawPapers.map((dto) => mapPaperDtoToFrontendPaper(dto, savedIds));

      setPapers(mappedPapers);
      if (mappedPapers.length > 0 && !selectedPaper) {
        setSelectedPaper(mappedPapers[0]);
      }

      // Fetch user records from MongoDB
      const fetchedMembers = await fetchTeamMembersApi(currentUser.token);
      if (fetchedMembers.length > 0) {
        setMembers(fetchedMembers);
      }
    } catch (err) {
      console.error('Failed to load database content:', err);
    } finally {
      setLoadingPapers(false);
    }
  }, [currentUser, selectedPaper]);

  useEffect(() => {
    if (currentUser) {
      loadBackendData();
    }
  }, [currentUser]);

  // Collect all available tags across papers
  const allTags = useMemo(() => {
    const set = new Set<string>();
    papers.forEach((p) => p.tags.forEach((t) => set.add(t)));
    return Array.from(set);
  }, [papers]);

  // Filtered & Sorted Papers
  const filteredPapers = useMemo(() => {
    return papers
      .filter((paper) => {
        // Personal Library View Filter: only show bookmarked papers
        if (activeView === 'library' && !paper.isBookmarked) {
          return false;
        }

        // Tag Filter
        if (selectedTag !== 'All' && !paper.tags.includes(selectedTag)) {
          return false;
        }

        // Search Query Filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = paper.title.toLowerCase().includes(q);
          const matchAbstract = paper.abstract.toLowerCase().includes(q);
          const matchAuthors = paper.authors.some((a) => a.name.toLowerCase().includes(q));
          const matchTags = paper.tags.some((t) => t.toLowerCase().includes(q));
          return matchTitle || matchAbstract || matchAuthors || matchTags;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'citations') return b.citations - a.citations;
        if (sortBy === 'year') return b.year - a.year;
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        return 0;
      });
  }, [papers, activeView, searchQuery, selectedTag, sortBy]);

  // Actions: Personal Library Save / Unsave synchronized with MongoDB database
  const handleToggleBookmark = async (paperId: string) => {
    const target = papers.find((p) => p.id === paperId);
    if (!target) return;

    const currentlySaved = target.isBookmarked;

    // Optimistic UI update
    setPapers((prev) =>
      prev.map((p) => (p.id === paperId ? { ...p, isBookmarked: !currentlySaved } : p))
    );
    if (selectedPaper && selectedPaper.id === paperId) {
      setSelectedPaper((prev) => (prev ? { ...prev, isBookmarked: !currentlySaved } : prev));
    }

    try {
      if (currentlySaved) {
        await removePaperFromLibraryApi(paperId, currentUser?.token);
      } else {
        await savePaperToLibraryApi(paperId, currentUser?.token);
      }
    } catch (e) {
      console.error('Failed to sync personal library with database:', e);
      // Revert if network error
      setPapers((prev) =>
        prev.map((p) => (p.id === paperId ? { ...p, isBookmarked: currentlySaved } : p))
      );
    }
  };

  // Status Change handler for STAFF and ADMIN
  const handleUpdatePaperStatus = async (paperId: string, newStatus: string) => {
    try {
      const updatedDto = await reviewPaperApi(paperId, newStatus, `Status updated to ${newStatus}`, currentUser?.token);
      const savedIds = papers.filter((p) => p.isBookmarked).map((p) => p.id);
      const updatedPaper = mapPaperDtoToFrontendPaper(updatedDto, savedIds);

      setPapers((prev) => prev.map((p) => (p.id === paperId ? updatedPaper : p)));
      if (selectedPaper && selectedPaper.id === paperId) {
        setSelectedPaper(updatedPaper);
      }
    } catch (err) {
      console.error('Failed to update paper status in database:', err);
    }
  };

  const handleAddPaper = (newPaper: Paper) => {
    setPapers((prev) => [newPaper, ...prev]);
  };

  const handleUpdateRole = async (memberId: string, newRole: TeamMember['role']) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, role: newRole } : m))
    );
    try {
      const BACKEND_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080';
      const authToken = currentUser?.token || localStorage.getItem('rubix_auth_token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (authToken) {
        headers['Authorization'] = authToken.startsWith('Bearer ') ? authToken : `Bearer ${authToken}`;
      }

      await fetch(`${BACKEND_BASE}/api/v1/users/${memberId}/role?role=${newRole}`, {
        method: 'PATCH',
        headers,
      }).catch(() => {
        return fetch(`/api/v1/users/${memberId}/role?role=${newRole}`, {
          method: 'PATCH',
          headers,
        });
      });
    } catch (e) {
      console.error('Failed to update role in DB:', e);
    }
  };

  const handleInviteMember = (newMember: Omit<TeamMember, 'id'>) => {
    const memberWithId: TeamMember = {
      ...newMember,
      id: `tm-${Date.now()}`,
    };
    setMembers((prev) => [...prev, memberWithId]);
  };

  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleSignIn = (user: User) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('rubix_auth_user', JSON.stringify(user));
      if (user.token) {
        localStorage.setItem('rubix_auth_token', user.token);
      }
    } catch (e) {
      console.error('LocalStorage write error:', e);
    }
    setActiveView('dashboard');
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    setPapers([]);
    try {
      localStorage.removeItem('rubix_auth_user');
      localStorage.removeItem('rubix_auth_token');
    } catch (e) {
      console.error('LocalStorage remove error:', e);
    }
    setActiveView('login');
  };

  const handleSaveUser = (updated: Partial<User>) => {
    setCurrentUser((prev) => {
      if (!prev) return null;
      const updatedUser = { ...prev, ...updated };
      try {
        localStorage.setItem('rubix_auth_user', JSON.stringify(updatedUser));
      } catch (e) {
        console.error('LocalStorage update error:', e);
      }
      return updatedUser;
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased selection:bg-blue-100 selection:text-blue-900">
      {/* Top Navigation Bar */}
      <TopNavBar
        currentUser={currentUser}
        activeView={activeView}
        onNavigate={setActiveView}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        notifications={notifications}
        onMarkNotificationRead={handleMarkNotificationRead}
        onSignOut={handleSignOut}
      />

      <div className="flex pt-16 min-h-[calc(100vh-64px)]">
        {/* Left Sidebar (Desktop Only) when logged in */}
        {currentUser && activeView !== 'login' && (
          <SideNavBar
            currentUser={currentUser}
            activeView={activeView}
            onNavigate={setActiveView}
            onOpenNewResearchModal={() => setShowNewResearchModal(true)}
            onSignOut={handleSignOut}
          />
        )}

        {/* Main Content View */}
        <main
          className={`flex-1 transition-all duration-150 overflow-y-auto ${
            currentUser && activeView !== 'login' ? 'md:ml-64' : ''
          }`}
        >
          {/* LOGIN VIEW */}
          {activeView === 'login' && <LoginCard onSignIn={handleSignIn} />}

          {/* DASHBOARD / LIBRARY VIEW */}
          {(activeView === 'dashboard' || activeView === 'library') && (
            <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10 font-sans">
              {/* Active Role Info Badge */}
              {currentUser && (
                <div className="mb-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-sans font-bold shadow-xs">
                  <span className={`w-2 h-2 rounded-full ${
                    currentUser.role?.toUpperCase() === 'ADMIN'
                      ? 'bg-purple-600'
                      : currentUser.role?.toUpperCase() === 'STAFF'
                      ? 'bg-blue-600'
                      : 'bg-emerald-600'
                  }`}></span>
                  <span className="text-slate-500">Authenticated Role:</span>
                  <span className="uppercase text-purple-700 font-extrabold">{currentUser.role}</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-600">{currentUser.email}</span>
                </div>
              )}

              {/* Page Header */}
              <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h1 className="font-extrabold text-2xl md:text-3xl text-slate-900 mb-1 tracking-tight">
                    {activeView === 'library' ? 'Personal Library' : 'Research Dashboard'}
                  </h1>
                  <p className="font-sans text-xs md:text-sm text-slate-600">
                    {activeView === 'library'
                      ? 'Your saved research papers from the backend database.'
                      : `Welcome, ${currentUser?.name || 'Researcher'}. Reviewing repository papers from backend database.`}
                  </p>
                </div>

                {/* Filter and Sort Action Buttons */}
                <div className="flex gap-2 relative">
                  {/* Filter Button */}
                  <div className="relative">
                    <button
                      onClick={() => {
                        setShowFilterDropdown(!showFilterDropdown);
                        setShowSortDropdown(false);
                      }}
                      className={`px-3.5 py-2 border border-slate-200 rounded-lg font-semibold text-xs transition-colors flex items-center gap-2 bg-white text-slate-800 hover:bg-slate-100 cursor-pointer shadow-xs ${
                        selectedTag !== 'All' ? 'border-blue-500 bg-blue-50 text-blue-700' : ''
                      }`}
                    >
                      <span className="material-symbols-outlined text-base text-blue-600">filter_list</span>
                      Filter {selectedTag !== 'All' ? `(${selectedTag})` : ''}
                    </button>

                    {showFilterDropdown && (
                      <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-lg p-2 z-20 text-xs text-slate-800 font-sans">
                        <p className="font-bold text-slate-400 px-3 py-1.5 uppercase text-[10px] tracking-wider">
                          Filter by Topic
                        </p>
                        <button
                          onClick={() => {
                            setSelectedTag('All');
                            setShowFilterDropdown(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 font-semibold transition-colors ${
                            selectedTag === 'All' ? 'bg-blue-50 text-blue-700 font-bold' : ''
                          }`}
                        >
                          All Topics
                        </button>
                        {allTags.map((tag) => (
                          <button
                            key={tag}
                            onClick={() => {
                              setSelectedTag(tag);
                              setShowFilterDropdown(false);
                            }}
                            className={`w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 font-semibold transition-colors ${
                              selectedTag === tag ? 'bg-blue-50 text-blue-700 font-bold' : ''
                            }`}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Sort Button */}
                  <div className="relative">
                    <button
                      onClick={() => {
                        setShowSortDropdown(!showSortDropdown);
                        setShowFilterDropdown(false);
                      }}
                      className={`px-3.5 py-2 border border-slate-200 rounded-lg font-semibold text-xs transition-colors flex items-center gap-2 bg-white text-slate-800 hover:bg-slate-100 cursor-pointer shadow-xs ${
                        sortBy !== 'default' ? 'border-blue-500 bg-blue-50 text-blue-700' : ''
                      }`}
                    >
                      <span className="material-symbols-outlined text-base text-purple-600">sort</span>
                      Sort
                    </button>

                    {showSortDropdown && (
                      <div className="absolute right-0 mt-2 w-52 bg-white border border-slate-200 rounded-xl shadow-lg p-2 z-20 text-xs text-slate-800 font-sans">
                        <p className="font-bold text-slate-400 px-3 py-1.5 uppercase text-[10px] tracking-wider">
                          Sort Options
                        </p>
                        <button
                          onClick={() => {
                            setSortBy('default');
                            setShowSortDropdown(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors ${
                            sortBy === 'default' ? 'bg-blue-50 text-blue-700 font-bold' : ''
                          }`}
                        >
                          Default Order
                        </button>
                        <button
                          onClick={() => {
                            setSortBy('citations');
                            setShowSortDropdown(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors ${
                            sortBy === 'citations' ? 'bg-blue-50 text-blue-700 font-bold' : ''
                          }`}
                        >
                          Highest Citations
                        </button>
                        <button
                          onClick={() => {
                            setSortBy('year');
                            setShowSortDropdown(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors ${
                            sortBy === 'year' ? 'bg-blue-50 text-blue-700 font-bold' : ''
                          }`}
                        >
                          Newest Published
                        </button>
                        <button
                          onClick={() => {
                            setSortBy('title');
                            setShowSortDropdown(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors ${
                            sortBy === 'title' ? 'bg-blue-50 text-blue-700 font-bold' : ''
                          }`}
                        >
                          Title (A-Z)
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Loading Spinner or Empty State */}
              {loadingPapers ? (
                <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3 shadow-xs">
                  <span className="material-symbols-outlined text-3xl animate-spin text-blue-600">
                    sync
                  </span>
                  <p className="text-xs text-slate-600 font-sans font-bold">
                    Loading research database...
                  </p>
                </div>
              ) : (
                <div className="space-y-6 pb-20">
                  {filteredPapers.length === 0 ? (
                    activeView === 'library' ? (
                      /* Empty Personal Library State */
                      <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3 shadow-xs">
                        <span className="material-symbols-outlined text-4xl text-purple-600">
                          bookmark_border
                        </span>
                        <h3 className="font-bold text-base text-slate-800">
                          Your Personal Library is empty
                        </h3>
                        <p className="text-xs text-slate-500 font-sans max-w-md mx-auto">
                          You haven't saved any research papers to your personal library yet. Browse the dashboard and click the bookmark button on any paper to save it here.
                        </p>
                        <button
                          onClick={() => setActiveView('dashboard')}
                          className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-blue-700 cursor-pointer shadow-xs"
                        >
                          Browse Dashboard
                        </button>
                      </div>
                    ) : (
                      /* Empty Dashboard State */
                      <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3 shadow-xs">
                        <span className="material-symbols-outlined text-4xl text-slate-400">
                          folder_open
                        </span>
                        <h3 className="font-bold text-base text-slate-800">
                          No manuscripts found in database
                        </h3>
                        <p className="text-xs text-slate-500 font-sans">
                          There are currently no papers matching your search query or stored in the database.
                        </p>
                        <button
                          onClick={() => {
                            setSearchQuery('');
                            setSelectedTag('All');
                            setSortBy('default');
                            loadBackendData();
                          }}
                          className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-blue-700 cursor-pointer shadow-xs"
                        >
                          Refresh Database
                        </button>
                      </div>
                    )
                  ) : (
                    filteredPapers.map((paper) => (
                      <PaperCard
                        key={paper.id}
                        paper={paper}
                        onSelectPaper={(p) => {
                          setSelectedPaper(p);
                          setActiveView('paper_detail');
                        }}
                        onToggleBookmark={handleToggleBookmark}
                      />
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* PAPER DETAIL VIEW */}
          {activeView === 'paper_detail' && selectedPaper && (
            <PaperDetailView
              paper={selectedPaper}
              currentUserRole={currentUser?.role}
              onBack={() => setActiveView('dashboard')}
              onToggleBookmark={handleToggleBookmark}
              onUpdatePaperStatus={handleUpdatePaperStatus}
            />
          )}

          {/* ANALYTIC PANEL VIEW (ADMIN ONLY) */}
          {activeView === 'analytics' && isAdmin && <AnalyticPanel papers={papers} />}

          {/* ROLES VIEW (ADMIN ONLY) */}
          {activeView === 'assign_role' && isAdmin && (
            <AssignRoleView
              members={members}
              onUpdateMemberRole={handleUpdateRole}
              onInviteMember={handleInviteMember}
            />
          )}

          {/* SETTINGS VIEW */}
          {activeView === 'settings' && (
            <SettingsModal
              currentUser={currentUser}
              onSaveUser={handleSaveUser}
            />
          )}
        </main>
      </div>

      {/* MODALS */}
      {showNewResearchModal && isAdmin && (
        <NewResearchModal
          currentUserToken={currentUser?.token}
          onClose={() => setShowNewResearchModal(false)}
          onAddPaper={handleAddPaper}
        />
      )}
    </div>
  );
}
