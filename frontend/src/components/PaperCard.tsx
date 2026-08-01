import React, { useState } from 'react';
import { Paper } from '../types';

interface PaperCardProps {
  paper: Paper;
  onSelectPaper: (paper: Paper) => void;
  onToggleBookmark: (paperId: string) => void;
  onCitePaper: (paper: Paper) => void;
  onOpenPdf: (paper: Paper) => void;
}

export const PaperCard: React.FC<PaperCardProps> = ({
  paper,
  onSelectPaper,
  onToggleBookmark,
  onCitePaper,
  onOpenPdf,
}) => {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <article className="bg-white/90 border border-black/10 rounded-2xl p-6 md:p-8 hover:shadow-lg transition-all duration-200 group relative">
      <header className="mb-4">
        <div className="flex justify-between items-start gap-4 mb-2">
          <h3
            onClick={() => onSelectPaper(paper)}
            className="font-serif font-bold italic text-xl md:text-2xl text-[#1A1A1A] leading-snug group-hover:text-[#1A1A1A]/70 transition-colors cursor-pointer"
          >
            {paper.title}
          </h3>

          <div className="flex gap-1 shrink-0">
            {/* Bookmark Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleBookmark(paper.id);
              }}
              title={paper.isBookmarked ? 'Remove Bookmark' : 'Bookmark Paper'}
              className="text-[#1A1A1A]/60 hover:text-[#1A1A1A] p-1.5 rounded-full hover:bg-[#EBE7E0] transition-colors"
            >
              <span
                className={`material-symbols-outlined text-xl ${
                  paper.isBookmarked ? 'material-symbols-filled text-[#1A1A1A]' : ''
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
                className="text-[#1A1A1A]/60 hover:text-[#1A1A1A] p-1.5 rounded-full hover:bg-[#EBE7E0] transition-colors"
              >
                <span className="material-symbols-outlined text-xl">more_vert</span>
              </button>

              {showMenu && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 mt-1 w-48 bg-[#F5F2ED] border border-black/15 rounded-xl shadow-xl p-1.5 z-20 text-xs text-[#1A1A1A]"
                >
                  <button
                    onClick={() => {
                      onSelectPaper(paper);
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-[#EBE7E0] rounded-lg flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-base">visibility</span>
                    View Full Paper
                  </button>
                  <button
                    onClick={() => {
                      onCitePaper(paper);
                      setShowMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-[#EBE7E0] rounded-lg flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-base">format_quote</span>
                    Cite Article
                  </button>
                  {paper.pdfAvailable && (
                    <button
                      onClick={() => {
                        onOpenPdf(paper);
                        setShowMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-[#EBE7E0] rounded-lg flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-base">description</span>
                      Open PDF Reader
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Author List line */}
        <div className="text-xs text-[#1A1A1A]/70 font-sans">
          {paper.authors.map((author, index) => (
            <React.Fragment key={index}>
              {author.isBold ? <strong className="text-[#1A1A1A] font-semibold">{author.name}</strong> : author.name}
              {index < paper.authors.length - 1 ? ', ' : ''}
            </React.Fragment>
          ))}
          <span className="mx-2 opacity-50">/</span>
          <span className="font-serif italic">{paper.year}</span>
        </div>
      </header>

      {/* Abstract excerpt */}
      <div className="mb-6 cursor-pointer" onClick={() => onSelectPaper(paper)}>
        <p className="text-xs md:text-sm text-[#1A1A1A]/85 line-clamp-3 leading-relaxed font-sans">
          {paper.abstract}
        </p>
      </div>

      {/* Footer Tags & Status badges */}
      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-4">
        <div className="flex flex-wrap gap-2">
          {paper.tags.map((tag, idx) => (
            <span
              key={idx}
              className="bg-[#EBE7E0]/70 text-[#1A1A1A] px-3 py-0.5 rounded-full text-[10px] uppercase tracking-wider font-bold border border-black/10"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-[#1A1A1A]/70">
          {/* Citations Count */}
          <span className="flex items-center gap-1 font-serif italic text-sm">
            <span className="material-symbols-outlined text-base not-italic">format_quote</span>
            {paper.citations} Citations
          </span>

          {/* PDF Access Badge */}
          {paper.accessLevel === 'PDF Available' ? (
            <button
              onClick={() => onOpenPdf(paper)}
              className="flex items-center gap-1 text-[#1A1A1A] font-bold text-[11px] uppercase tracking-wider hover:underline"
            >
              <span className="material-symbols-outlined text-base">description</span>
              PDF Available
            </button>
          ) : paper.accessLevel === 'Peer Reviewed' ? (
            <span className="flex items-center gap-1 text-[#1A1A1A] font-bold text-[11px] uppercase tracking-wider">
              <span className="material-symbols-outlined text-base text-[#10b981]">verified</span>
              Peer Reviewed
            </span>
          ) : (
            <span className="flex items-center gap-1 text-[#ba1a1a] font-bold text-[11px] uppercase tracking-wider">
              <span className="material-symbols-outlined text-base">lock</span>
              Restricted
            </span>
          )}
        </div>
      </footer>
    </article>
  );
};
