import React, { useState } from 'react';
import { Paper } from '../types';

interface PaperDetailViewProps {
  paper: Paper;
  currentUserRole?: string;
  onBack: () => void;
  onToggleBookmark: (paperId: string) => void;
  onUpdatePaperStatus?: (paperId: string, newStatus: string) => Promise<void>;
}

export const PaperDetailView: React.FC<PaperDetailViewProps> = ({
  paper,
  currentUserRole,
  onBack,
  onToggleBookmark,
  onUpdatePaperStatus,
}) => {
  const [copiedShare, setCopiedShare] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const uRole = currentUserRole?.toUpperCase() || 'STUDENT';
  const isStaffOrAdmin = uRole === 'STAFF' || uRole === 'ADMIN';

  const handleShare = () => {
    try {
      navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    } catch (e) {
      console.error('Failed to copy URL:', e);
    }
  };

  const handleStatusSelect = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (!onUpdatePaperStatus) return;
    setUpdatingStatus(true);
    try {
      await onUpdatePaperStatus(paper.id, val);
    } catch (err) {
      console.error('Status change error:', err);
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10 animate-in fade-in duration-150 font-sans">
      {/* Breadcrumbs / Back Link */}
      <div className="mb-6 flex items-center text-slate-500 text-xs font-medium">
        <button
          onClick={onBack}
          className="flex items-center text-blue-600 hover:text-blue-700 transition-colors gap-1.5 group font-bold uppercase text-[10px] tracking-wider cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm group-hover:-translate-x-0.5 transition-transform">
            arrow_back
          </span>
          Back to Library
        </button>
        <span className="mx-2 text-slate-300">/</span>
        <span className="truncate max-w-xs sm:max-w-md text-slate-800 font-semibold">{paper.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Paper Main Body (8 cols) */}
        <article className="lg:col-span-8 space-y-8">
          {/* Header Title & Authors */}
          <header className="space-y-4">
            <h1 className="font-extrabold text-2xl md:text-3xl text-slate-900 leading-tight">
              {paper.title}
            </h1>

            {/* Author list */}
            <div className="border-l-4 border-blue-600 pl-4 space-y-1">
              <p className="text-sm md:text-base text-slate-800 font-sans">
                {paper.authors.map((author, index) => (
                  <span key={index}>
                    {author.isBold ? (
                      <span className="font-bold text-slate-900">{author.name}</span>
                    ) : (
                      <span className="text-slate-600">{author.name}</span>
                    )}
                    {author.affiliationIndex && <sup>{author.affiliationIndex}</sup>}
                    {index < paper.authors.length - 1 ? ', ' : ''}
                  </span>
                ))}
              </p>

              {paper.affiliations && paper.affiliations.length > 0 && (
                <ol className="text-xs text-slate-500 space-y-0.5 font-sans">
                  {paper.affiliations.map((aff, i) => (
                    <li key={i}>
                      <sup>{i + 1}</sup> {aff}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </header>

          {/* Abstract Section Card */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 shadow-xs">
            <h2 className="font-bold text-lg text-slate-900 mb-4 border-b border-slate-100 pb-2 flex items-center gap-2">
              <span className="material-symbols-outlined text-blue-600">article</span>
              Abstract
            </h2>
            <p className="text-xs md:text-sm text-slate-700 leading-relaxed text-justify font-sans">
              {paper.abstract}
            </p>

            {/* Keywords */}
            {paper.tags && paper.tags.length > 0 && (
              <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap gap-2 items-center">
                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500 mr-1">Keywords:</span>
                {paper.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="bg-blue-50 text-blue-700 px-3 py-0.5 rounded-full text-xs font-semibold border border-blue-100"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Description / Introduction Section */}
          <section className="space-y-4">
            <h2 className="font-bold text-xl text-slate-900 border-b border-slate-200 pb-2">1. Overview & Description</h2>
            <p className="text-xs md:text-sm text-slate-700 leading-relaxed font-sans">
              {paper.introduction || paper.abstract}
            </p>

            {paper.quote && (
              <div className="my-6 p-5 bg-purple-50 border-l-4 border-purple-600 rounded-r-xl">
                <p className="text-xs md:text-sm text-purple-900 font-medium font-sans">
                  "{paper.quote}"
                </p>
              </div>
            )}
          </section>
        </article>

        {/* Right Column: Actions & Metadata Sidebar (4 cols) */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Actions Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 shadow-xs">
            <div className="flex gap-3">
              {/* Save for Personal Library Button */}
              <button
                onClick={() => onToggleBookmark(paper.id)}
                className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  paper.isBookmarked
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs'
                }`}
              >
                <span className="material-symbols-outlined text-lg">
                  {paper.isBookmarked ? 'bookmark' : 'bookmark_border'}
                </span>
                {paper.isBookmarked ? 'Saved in Library' : 'Save to Library'}
              </button>

              {/* Share Button (Copies Current URL) */}
              <button
                onClick={handleShare}
                className="flex-1 bg-slate-100 border border-slate-200 text-slate-800 py-2.5 px-3 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-slate-200 transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg text-slate-600">share</span>
                {copiedShare ? 'URL Copied!' : 'Share'}
              </button>
            </div>
          </div>

          {/* Publication Details Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
            <h3 className="font-bold text-base text-slate-900 mb-5 border-b border-slate-100 pb-2">
              Publication Details
            </h3>

            <dl className="space-y-3.5 text-xs font-sans">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <dt className="text-slate-500 font-medium">Published Date</dt>
                <dd className="font-semibold text-slate-900">{paper.datePublished}</dd>
              </div>

              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <dt className="text-slate-500 font-medium">Paper ID</dt>
                <dd className="font-mono text-blue-600 text-[11px] truncate max-w-36">
                  {paper.id}
                </dd>
              </div>

              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <dt className="text-slate-500 font-medium">Status</dt>
                <dd className="font-semibold text-slate-900">
                  {isStaffOrAdmin && onUpdatePaperStatus ? (
                    <div className="relative flex items-center">
                      <select
                        disabled={updatingStatus}
                        value={paper.rawStatus || (paper.accessLevel === 'Peer Reviewed' ? 'APPROVED' : 'REJECTED')}
                        onChange={handleStatusSelect}
                        className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-800 focus:ring-2 focus:ring-blue-500 cursor-pointer disabled:opacity-50"
                      >
                        <option value="APPROVED">APPROVED (Peer Reviewed)</option>
                        <option value="PENDING">PENDING (Under Review)</option>
                        <option value="CHANGES_REQUESTED">CHANGES REQUESTED</option>
                        <option value="REJECTED">REJECTED (Restricted Access)</option>
                      </select>
                      {updatingStatus && (
                        <span className="material-symbols-outlined text-xs animate-spin text-blue-600 ml-1">
                          progress_activity
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="flex items-center gap-1">
                      <span className={`w-2 h-2 rounded-full ${paper.accessLevel === 'Peer Reviewed' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                      {paper.accessLevel}
                    </span>
                  )}
                </dd>
              </div>

              <div className="flex justify-between items-center">
                <dt className="text-slate-500 font-medium">Citations</dt>
                <dd className="font-bold text-purple-700 text-sm">{paper.citations}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
};
