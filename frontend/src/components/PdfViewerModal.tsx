import React, { useState } from 'react';
import { Paper } from '../types';

interface PdfViewerModalProps {
  paper: Paper;
  onClose: () => void;
}

export const PdfViewerModal: React.FC<PdfViewerModalProps> = ({ paper, onClose }) => {
  const [zoom, setZoom] = useState(100);
  const [page, setPage] = useState(1);
  const totalPages = 12;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-[#1A1A1A] border border-black/40 rounded-2xl w-full max-w-5xl h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Top Control Bar */}
        <div className="bg-[#1A1A1A] text-[#F5F2ED] px-4 py-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 text-xs font-sans">
          <div className="flex items-center gap-2 truncate max-w-xs sm:max-w-md">
            <span className="material-symbols-outlined text-[#F5F2ED]">picture_as_pdf</span>
            <span className="font-serif italic font-bold truncate">{paper.title}.pdf</span>
            <span className="bg-white/10 px-2 py-0.5 rounded text-[10px] text-gray-300 uppercase tracking-widest font-bold">
              {paper.pdfSize || '2.4 MB'}
            </span>
          </div>

          {/* Controls: Page & Zoom */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-lg border border-white/10 text-xs font-bold">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="hover:text-white disabled:opacity-30"
              >
                ◀
              </button>
              <span className="font-serif italic">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="hover:text-white disabled:opacity-30"
              >
                ▶
              </button>
            </div>

            <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-lg border border-white/10 text-xs font-bold">
              <button onClick={() => setZoom((z) => Math.max(50, z - 10))}>-</button>
              <span>{zoom}%</span>
              <button onClick={() => setZoom((z) => Math.min(200, z + 10))}>+</button>
            </div>

            <button
              onClick={onClose}
              className="p-1 text-gray-400 hover:text-white rounded hover:bg-white/10"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Paper Document Preview Area */}
        <div className="flex-1 bg-[#3A3A3A] p-4 sm:p-8 overflow-auto flex justify-center">
          <div
            className="bg-[#F5F2ED] text-[#1A1A1A] p-8 sm:p-12 shadow-2xl rounded-lg max-w-3xl w-full font-serif space-y-6 transition-all duration-150 border border-black/20"
            style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
          >
            {/* Header Document Header */}
            <div className="border-b border-black/15 pb-4 text-center space-y-2">
              <p className="font-sans text-[10px] uppercase tracking-[0.25em] text-[#1A1A1A]/60 font-bold">
                Rubix Academic Research Repository · Vol. 14
              </p>
              <h1 className="font-serif font-bold italic text-2xl text-[#1A1A1A] leading-snug">{paper.title}</h1>
              <p className="font-sans text-xs text-[#1A1A1A]/80">
                {paper.authors.map((a) => a.name).join(', ')}
              </p>
              <p className="font-sans text-[10px] uppercase tracking-wider text-[#1A1A1A]/50">DOI: {paper.doi}</p>
            </div>

            {/* Abstract */}
            <div className="bg-[#EBE7E0] p-4 rounded-xl border border-black/10 text-xs font-sans space-y-1">
              <span className="font-bold uppercase tracking-widest text-[10px] text-[#1A1A1A]">Abstract</span>
              <p className="text-[#1A1A1A]/80 leading-relaxed text-justify">{paper.abstract}</p>
            </div>

            {/* Content Body Simulation */}
            <div className="space-y-4 text-xs md:text-sm text-[#1A1A1A]/90 leading-relaxed text-justify font-serif">
              <h2 className="font-serif font-bold italic text-base text-[#1A1A1A] border-b border-black/10 pb-1">
                {page === 1 ? '1. Introduction & Background' : `Section ${page}: Experimental Procedure`}
              </h2>
              <p>
                {paper.introduction ||
                  'Experimental results demonstrate the physical parameters outlined in the theoretical framework. Continuous measurement using dynamic decoupling protocols was conducted at controlled room temperatures.'}
              </p>
              <p>
                Figures 1 and 2 highlight spectral population dynamics. Non-decaying cross-peak beatings isolated through 2D spectroscopic mapping confirm quantum coherence.
              </p>

              <div className="p-4 bg-[#EBE7E0]/60 rounded-xl border border-black/10 font-sans text-xs text-center space-y-1">
                <div className="h-28 bg-[#E1DCD3] rounded-lg flex items-center justify-center font-bold text-[#1A1A1A]/50 text-xs tracking-wider uppercase">
                  [ Spectral 2D Fourier Mapping Data Matrix ]
                </div>
                <p className="text-[10px] text-[#1A1A1A]/60 italic font-serif">
                  Figure {page}.1: Quantum coherence beating frequencies measured at T = 295 K.
                </p>
              </div>
            </div>

            {/* Page Footer */}
            <div className="pt-8 border-t border-black/10 flex justify-between items-center text-[10px] font-sans uppercase tracking-widest text-[#1A1A1A]/40 font-bold">
              <span>Rubix Research · Department of Physics</span>
              <span>Page {page}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
