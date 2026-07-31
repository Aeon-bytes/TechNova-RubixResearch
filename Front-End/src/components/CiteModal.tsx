import React, { useState } from 'react';
import { Paper } from '../types';

interface CiteModalProps {
  paper: Paper;
  onClose: () => void;
}

export const CiteModal: React.FC<CiteModalProps> = ({ paper, onClose }) => {
  const [activeFormat, setActiveFormat] = useState<'BibTeX' | 'APA' | 'MLA' | 'Chicago'>('APA');
  const [copied, setCopied] = useState(false);

  const authorText = paper.authors.map((a) => a.name).join(', ');
  const mainAuthorSurname = paper.authors[0]?.name.split(' ').pop() || 'Author';

  const formatText = {
    APA: `${authorText} (${paper.year}). ${paper.title}. Rubix Academic Repository. https://doi.org/${paper.doi}`,
    BibTeX: `@article{${mainAuthorSurname.toLowerCase()}${paper.year}${paper.title.slice(0, 5).toLowerCase()},\n  title={${paper.title}},\n  author={${authorText}},\n  year={${paper.year}},\n  doi={${paper.doi}},\n  journal={Rubix Research Repository}\n}`,
    MLA: `${authorText}. "${paper.title}." Rubix Academic Repository, ${paper.year}, doi:${paper.doi}.`,
    Chicago: `${authorText}. "${paper.title}." Rubix Academic Repository (${paper.year}). https://doi.org/${paper.doi}.`,
  };

  const currentCitation = formatText[activeFormat];

  const handleCopy = () => {
    navigator.clipboard.writeText(currentCitation);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-[#F5F2ED] border border-black/20 rounded-2xl max-w-md w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#1A1A1A]/60 hover:text-black"
        >
          ✕
        </button>

        <div className="flex items-center gap-2 mb-2">
          <span className="material-symbols-outlined text-[#1A1A1A] text-2xl">format_quote</span>
          <h3 className="font-serif font-bold italic text-xl text-[#1A1A1A]">Cite Article</h3>
        </div>
        <p className="text-xs text-[#1A1A1A]/60 mb-4 truncate font-sans">{paper.title}</p>

        {/* Format Selector Tabs */}
        <div className="flex gap-1.5 border-b border-black/10 pb-3 mb-4">
          {(['APA', 'BibTeX', 'MLA', 'Chicago'] as const).map((fmt) => (
            <button
              key={fmt}
              onClick={() => setActiveFormat(fmt)}
              className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors ${
                activeFormat === fmt
                  ? 'bg-[#1A1A1A] text-[#F5F2ED]'
                  : 'text-[#1A1A1A]/60 hover:bg-[#EBE7E0]'
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>

        {/* Citation Box */}
        <div className="bg-white/90 p-4 rounded-xl border border-black/15 font-mono text-xs text-[#1A1A1A] whitespace-pre-wrap break-all relative shadow-xs">
          {currentCitation}
        </div>

        <div className="mt-6 flex justify-end gap-2 font-sans">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-black/15 rounded-xl text-xs font-bold uppercase tracking-wider text-[#1A1A1A]/70 hover:bg-[#EBE7E0]"
          >
            Close
          </button>

          <button
            onClick={handleCopy}
            className="px-4 py-2 bg-[#1A1A1A] text-[#F5F2ED] rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-black transition-colors flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-sm">content_copy</span>
            {copied ? 'Copied!' : 'Copy Citation'}
          </button>
        </div>
      </div>
    </div>
  );
};
