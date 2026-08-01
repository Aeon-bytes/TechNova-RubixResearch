import React, { useState, useMemo, useEffect } from 'react';
import {
  User,
  Paper,
  ViewMode,
  TeamMember,
  NotificationItem,
} from './types';
import {
  INITIAL_PAPERS,
  INITIAL_TEAM_MEMBERS,
  INITIAL_NOTIFICATIONS,
} from './data/mockData';
import { TopNavBar } from './components/TopNavBar';
import { SideNavBar } from './components/SideNavBar';
import { PaperCard } from './components/PaperCard';
import { PaperDetailView } from './components/PaperDetailView';
import { LoginCard } from './components/LoginCard';
import { AnalyticPanel } from './components/AnalyticPanel';
import { AssignRoleView } from './components/AssignRoleView';
import { NewResearchModal } from './components/NewResearchModal';
import { CiteModal } from './components/CiteModal';
import { PdfViewerModal } from './components/PdfViewerModal';
import { SettingsModal } from './components/SettingsModal';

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

  const [papers, setPapers] = useState<Paper[]>(INITIAL_PAPERS);
  const [selectedPaper, setSelectedPaper] = useState<Paper | null>(INITIAL_PAPERS[0]);
  const [members, setMembers] = useState<TeamMember[]>(INITIAL_TEAM_MEMBERS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  // Search, Filter & Sort State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'default' | 'citations' | 'year' | 'title'>('default');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  // Modals
  const [showNewResearchModal, setShowNewResearchModal] = useState(false);
  const [citeModalPaper, setCiteModalPaper] = useState<Paper | null>(null);
  const [pdfModalPaper, setPdfModalPaper] = useState<Paper | null>(null);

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
        // Tag Filter
        if (selectedTag !== 'All' && !paper.tags.includes(selectedTag)) {
          return false;
        }

        // Search Query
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
  }, [papers, searchQuery, selectedTag, sortBy]);

  // Actions
  const handleToggleBookmark = (paperId: string) => {
    setPapers((prev) =>
      prev.map((p) => (p.id === paperId ? { ...p, isBookmarked: !p.isBookmarked } : p))
    );
  };

  const handleAddPaper = (newPaper: Paper) => {
    setPapers((prev) => [newPaper, ...prev]);
  };

  const handleUpdateRole = (memberId: string, newRole: TeamMember['role']) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, role: newRole } : m))
    );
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
    try {
      localStorage.removeItem('rubix_auth_user');
      localStorage.removeItem('rubix_auth_token');
    } catch (e) {
      console.error('LocalStorage remove error:', e);
    }
    setActiveView('login');
  };

  return (
    <div className="min-h-screen bg-[#F5F2ED] text-[#1A1A1A] font-sans antialiased selection:bg-[#EBE7E0] selection:text-[#1A1A1A]">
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
            currentUser && activeView !== 'login' ? 'md:ml-70' : ''
          }`}
        >
          {/* LOGIN VIEW */}
          {activeView === 'login' && <LoginCard onSignIn={handleSignIn} />}

          {/* DASHBOARD / LIBRARY VIEW */}
          {(activeView === 'dashboard' || activeView === 'library') && (
            <div className="max-w-6xl mx-auto px-4 md:px-10 py-8 md:py-12">
              {/* Active Role Info Badge */}
              {currentUser && (
                <div className="mb-4 inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/90 border border-black/10 text-xs font-sans font-bold shadow-xs">
                  <span className={`w-2 h-2 rounded-full ${
                    currentUser.role?.toUpperCase() === 'ADMIN'
                      ? 'bg-amber-500'
                      : currentUser.role?.toUpperCase() === 'STAFF'
                      ? 'bg-blue-500'
                      : 'bg-emerald-500'
                  }`}></span>
                  <span className="text-[#1A1A1A]/70">Authenticated Role:</span>
                  <span className="uppercase text-[#1A1A1A] font-extrabold">{currentUser.role}</span>
                  <span className="text-[#1A1A1A]/40">•</span>
                  <span className="text-[#1A1A1A]/70">{currentUser.email}</span>
                </div>
              )}

              {/* Page Header */}
              <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h1 className="font-serif font-bold italic text-3xl md:text-5xl text-[#1A1A1A] mb-2 tracking-tight">
                    {activeView === 'library' ? 'Research Library' : 'Dashboard'}
                  </h1>
                  <p className="font-sans text-xs md:text-sm text-[#1A1A1A]/70">
                    Welcome, {currentUser?.name || 'Researcher'}. Reviewing repository activity for {currentUser?.department || 'Department of Physics'}.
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
                      className={`px-4 py-2 border border-black/15 rounded-xl font-bold uppercase tracking-wider text-xs transition-colors flex items-center gap-2 bg-white/90 text-[#1A1A1A] hover:bg-[#EBE7E0] cursor-pointer shadow-xs ${
                        selectedTag !== 'All' ? 'border-black bg-[#EBE7E0]' : ''
                      }`}
                    >
                      <span className="material-symbols-outlined text-lg">filter_list</span>
                      Filter {selectedTag !== 'All' ? `(${selectedTag})` : ''}
                    </button>

                    {showFilterDropdown && (
                      <div className="absolute right-0 mt-2 w-56 bg-[#F5F2ED] border border-black/20 rounded-2xl shadow-xl p-2 z-20 text-xs text-[#1A1A1A] font-sans">
                        <p className="font-bold text-[#1A1A1A]/60 px-3 py-1.5 uppercase text-[10px] tracking-widest">
                          Filter by Domain Tag
                        </p>
                        <button
                          onClick={() => {
                            setSelectedTag('All');
                            setShowFilterDropdown(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl hover:bg-[#EBE7E0] font-semibold transition-colors ${
                            selectedTag === 'All' ? 'bg-[#EBE7E0] font-bold text-[#1A1A1A]' : ''
                          }`}
                        >
                          All Research Topics
                        </button>
                        {allTags.map((tag) => (
                          <button
                            key={tag}
                            onClick={() => {
                              setSelectedTag(tag);
                              setShowFilterDropdown(false);
                            }}
                            className={`w-full text-left px-3 py-2 rounded-xl hover:bg-[#EBE7E0] font-semibold transition-colors ${
                              selectedTag === tag ? 'bg-[#EBE7E0] font-bold text-[#1A1A1A]' : ''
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
                      className={`px-4 py-2 border border-black/15 rounded-xl font-bold uppercase tracking-wider text-xs transition-colors flex items-center gap-2 bg-white/90 text-[#1A1A1A] hover:bg-[#EBE7E0] cursor-pointer shadow-xs ${
                        sortBy !== 'default' ? 'border-black bg-[#EBE7E0]' : ''
                      }`}
                    >
                      <span className="material-symbols-outlined text-lg">sort</span>
                      Sort
                    </button>

                    {showSortDropdown && (
                      <div className="absolute right-0 mt-2 w-52 bg-[#F5F2ED] border border-black/20 rounded-2xl shadow-xl p-2 z-20 text-xs text-[#1A1A1A] font-sans">
                        <p className="font-bold text-[#1A1A1A]/60 px-3 py-1.5 uppercase text-[10px] tracking-widest">
                          Sort Publications
                        </p>
                        <button
                          onClick={() => {
                            setSortBy('default');
                            setShowSortDropdown(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl hover:bg-[#EBE7E0] transition-colors ${
                            sortBy === 'default' ? 'bg-[#EBE7E0] font-bold text-[#1A1A1A]' : ''
                          }`}
                        >
                          Default Order
                        </button>
                        <button
                          onClick={() => {
                            setSortBy('citations');
                            setShowSortDropdown(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl hover:bg-[#EBE7E0] transition-colors ${
                            sortBy === 'citations' ? 'bg-[#EBE7E0] font-bold text-[#1A1A1A]' : ''
                          }`}
                        >
                          Highest Citations
                        </button>
                        <button
                          onClick={() => {
                            setSortBy('year');
                            setShowSortDropdown(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl hover:bg-[#EBE7E0] transition-colors ${
                            sortBy === 'year' ? 'bg-[#EBE7E0] font-bold text-[#1A1A1A]' : ''
                          }`}
                        >
                          Newest Published
                        </button>
                        <button
                          onClick={() => {
                            setSortBy('title');
                            setShowSortDropdown(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl hover:bg-[#EBE7E0] transition-colors ${
                            sortBy === 'title' ? 'bg-[#EBE7E0] font-bold text-[#1A1A1A]' : ''
                          }`}
                        >
                          Title (A-Z)
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Research Papers List (Academic Cards) */}
              <div className="space-y-8 pb-20">
                {filteredPapers.length === 0 ? (
                  <div className="bg-white/90 border border-black/10 rounded-2xl p-12 text-center space-y-3">
                    <span className="material-symbols-outlined text-4xl text-[#1A1A1A]/60">
                      folder_open
                    </span>
                    <h3 className="font-serif font-bold italic text-lg text-[#1A1A1A]">
                      No matching manuscripts found
                    </h3>
                    <p className="text-xs text-[#1A1A1A]/70 font-sans">
                      Try clearing your search query or topic filter to view repository activity.
                    </p>
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedTag('All');
                        setSortBy('default');
                      }}
                      className="mt-2 px-5 py-2.5 bg-[#1A1A1A] text-[#F5F2ED] rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-black"
                    >
                      Reset Filters
                    </button>
                  </div>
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
                      onCitePaper={(p) => setCiteModalPaper(p)}
                      onOpenPdf={(p) => setPdfModalPaper(p)}
                    />
                  ))
                )}
              </div>
            </div>
          )}

          {/* PAPER DETAIL VIEW */}
          {activeView === 'paper_detail' && selectedPaper && (
            <PaperDetailView
              paper={selectedPaper}
              onBack={() => setActiveView('dashboard')}
              onCitePaper={(p) => setCiteModalPaper(p)}
              onOpenPdf={(p) => setPdfModalPaper(p)}
              onToggleBookmark={handleToggleBookmark}
            />
          )}

          {/* ANALYTIC PANEL VIEW */}
          {activeView === 'analytics' && <AnalyticPanel papers={papers} />}

          {/* ASSIGN ROLE VIEW */}
          {activeView === 'assign_role' && (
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
              onSaveUser={(updated) =>
                setCurrentUser((prev) => (prev ? { ...prev, ...updated } : prev))
              }
            />
          )}
        </main>
      </div>

      {/* MODALS */}
      {showNewResearchModal && (
        <NewResearchModal
          onClose={() => setShowNewResearchModal(false)}
          onAddPaper={handleAddPaper}
        />
      )}

      {citeModalPaper && (
        <CiteModal paper={citeModalPaper} onClose={() => setCiteModalPaper(null)} />
      )}

      {pdfModalPaper && (
        <PdfViewerModal paper={pdfModalPaper} onClose={() => setPdfModalPaper(null)} />
      )}
    </div>
  );
}
