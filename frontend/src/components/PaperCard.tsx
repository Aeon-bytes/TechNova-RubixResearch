import React, { useState } from 'react';
import { Paper } from '../types';

interface PaperCardProps {
  paper: Paper;
  onSelectPaper: (paper: Paper) => void;
  onToggleBookmark: (paperId: string) => void;
}

export const PaperCard: React.FC<PaperCardProps> = ({
  paper,
  onSelectPaper,
  onToggleBookmark,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <article className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 hover:shadow-md hover:border-blue-200 transition-all duration-150 group relative font-sans">
      <header className="mb-3">
        <div className="flex justify-between items-start gap-4 mb-2">
          <h3
            onClick={() => onSelectPaper(paper)}
            className="font-bold text-lg md:text-xl text-slate-900 leading-snug group-hover:text-blue-600 transition-colors cursor-pointer"
          >
            {paper.title}
          </h3>

          <div className="flex gap-1 shrink-0">
            {/* Bookmark / Save to Library Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleBookmark(paper.id);
              }}
              title={paper.isBookmarked ? 'Remove from Personal Library' : 'Save to Personal Library'}
              className="text-slate-400 hover:text-purple-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <span
                className={`material-symbols-outlined text-xl ${
                  paper.isBookmarked ? 'material-symbols-filled text-purple-600' : ''
                }`}
              >
                {paper.isBookmarked ? 'bookmark' : 'bookmark_border'}
              </span>
            </button>

            {/* Menu Button */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-xl">more_vert</span>
              </button>

              {showMenu && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 mt-1 w-48 bg-white border border-slate-200 rounded-xl shadow-lg p-1.5 z-20 text-xs text-slate-800"
                >
                  <button
                    onClick={() => {
                      onSelectPaper(paper);
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 rounded-lg flex items-center gap-2 cursor-pointer font-medium"
                  >
                    <span className="material-symbols-outlined text-base text-blue-600">visibility</span>
                    View Full Paper
                  </button>

                  <button
                    onClick={(e) => {
                      onToggleBookmark(paper.id);
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 rounded-lg flex items-center gap-2 cursor-pointer font-medium"
                  >
                    <span className="material-symbols-outlined text-base text-purple-600">
                      {paper.isBookmarked ? 'bookmark_remove' : 'bookmark_add'}
                    </span>
                    {paper.isBookmarked ? 'Remove from Library' : 'Save to Library'}
                  </button>

                  <button
                    onClick={(e) => {
                      handleShare(e);
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 rounded-lg flex items-center gap-2 cursor-pointer font-medium"
                  >
                    <span className="material-symbols-outlined text-base text-slate-500">share</span>
                    {copiedShare ? 'URL Copied!' : 'Share URL'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Author List line */}
        <div className="text-xs text-slate-600 font-sans flex items-center gap-2 flex-wrap">
          {paper.authors.map((author, index) => (
            <React.Fragment key={index}>
              {author.isBold ? <strong className="text-slate-900 font-semibold">{author.name}</strong> : author.name}
              {index < paper.authors.length - 1 ? ', ' : ''}
            </React.Fragment>
          ))}
          <span className="text-slate-300">•</span>
          <span className="font-semibold text-slate-700">{paper.year}</span>
        </div>
      </header>

      {/* Abstract excerpt */}
      <div className="mb-5 cursor-pointer" onClick={() => onSelectPaper(paper)}>
        <p className="text-xs md:text-sm text-slate-600 line-clamp-3 leading-relaxed font-sans">
          {paper.abstract}
        </p>
      </div>

      {/* Footer Tags & Status badges */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div className="flex flex-wrap gap-1.5">
          {paper.tags.map((tag, idx) => (
            <span
              key={idx}
              className="bg-blue-50 text-blue-700 border border-blue-100 px-2.5 py-0.5 rounded-md text-[11px] font-semibold"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
          {/* Citations Count */}
          <span className="flex items-center gap-1 text-xs font-semibold text-slate-700">
            <span className="material-symbols-outlined text-base text-purple-600">format_quote</span>
            {paper.citations} Citations
          </span>

          {/* Access Status Badge */}
          <span className="flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 rounded-md font-bold text-[11px]">
            <span className="material-symbols-outlined text-sm">verified</span>
            {paper.accessLevel}
          </span>
        </div>
      </footer>
    </article>
  );
};
