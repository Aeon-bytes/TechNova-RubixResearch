import React from 'react';
import { Paper } from '../types';

interface AnalyticPanelProps {
  papers: Paper[];
}

export const AnalyticPanel: React.FC<AnalyticPanelProps> = ({ papers }) => {
  const totalCitations = papers.reduce((sum, p) => sum + p.citations, 0);
  const totalPapers = papers.length;
  const peerReviewedCount = papers.filter(
    (p) => p.accessLevel === 'Peer Reviewed' || p.accessLevel === 'PDF Available'
  ).length;

  // Domain tag counts
  const tagCounts: Record<string, number> = {};
  papers.forEach((p) => {
    p.tags.forEach((t) => {
      tagCounts[t] = (tagCounts[t] || 0) + 1;
    });
  });

  const sortedTags = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  // Publications by year
  const yearCounts: Record<number, number> = {};
  papers.forEach((p) => {
    yearCounts[p.year] = (yearCounts[p.year] || 0) + 1;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10 space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h1 className="font-serif font-bold italic text-3xl md:text-4xl text-[#1A1A1A] mb-2">
          Department Analytics
        </h1>
        <p className="text-xs md:text-sm text-[#1A1A1A]/70 font-sans">
          Quantitative metrics, citation impact, and research distribution for the Department of Physics.
        </p>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/90 border border-black/10 rounded-2xl p-5 shadow-xs">
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] font-bold text-[#1A1A1A]/60 uppercase tracking-widest">
              Total Citations
            </span>
            <span className="material-symbols-outlined text-[#1A1A1A] text-xl">format_quote</span>
          </div>
          <p className="font-serif font-bold italic text-3xl md:text-4xl text-[#1A1A1A]">{totalCitations}</p>
          <p className="text-[10px] text-[#10b981] font-bold uppercase tracking-wider mt-2 flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">trending_up</span>
            +18.4% vs last year
          </p>
        </div>

        <div className="bg-white/90 border border-black/10 rounded-2xl p-5 shadow-xs">
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] font-bold text-[#1A1A1A]/60 uppercase tracking-widest">
              Published Manuscripts
            </span>
            <span className="material-symbols-outlined text-[#1A1A1A] text-xl">menu_book</span>
          </div>
          <p className="font-serif font-bold italic text-3xl md:text-4xl text-[#1A1A1A]">{totalPapers}</p>
          <p className="text-[10px] text-[#1A1A1A]/60 uppercase tracking-wider font-semibold mt-2">Active repository files</p>
        </div>

        <div className="bg-white/90 border border-black/10 rounded-2xl p-5 shadow-xs">
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] font-bold text-[#1A1A1A]/60 uppercase tracking-widest">
              Peer Reviewed
            </span>
            <span className="material-symbols-outlined text-[#10b981] text-xl">verified</span>
          </div>
          <p className="font-serif font-bold italic text-3xl md:text-4xl text-[#1A1A1A]">{peerReviewedCount}</p>
          <p className="text-[10px] text-[#1A1A1A]/60 uppercase tracking-wider font-semibold mt-2">
            {Math.round((peerReviewedCount / totalPapers) * 100)}% verified status
          </p>
        </div>

        <div className="bg-white/90 border border-black/10 rounded-2xl p-5 shadow-xs">
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] font-bold text-[#1A1A1A]/60 uppercase tracking-widest">
              Avg Citations / Paper
            </span>
            <span className="material-symbols-outlined text-[#1A1A1A] text-xl">insights</span>
          </div>
          <p className="font-serif font-bold italic text-3xl md:text-4xl text-[#1A1A1A]">
            {Math.round(totalCitations / totalPapers)}
          </p>
          <p className="text-[10px] text-[#1A1A1A]/60 uppercase tracking-wider font-semibold mt-2">High impact factor</p>
        </div>
      </div>

      {/* Grid Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Paper Citation Comparison */}
        <div className="lg:col-span-7 bg-white/90 border border-black/10 rounded-2xl p-6 shadow-xs space-y-4">
          <h3 className="font-serif font-bold italic text-lg text-[#1A1A1A] border-b border-black/10 pb-2">
            Top Cited Publications
          </h3>

          <div className="space-y-4 pt-2 font-sans">
            {papers
              .slice()
              .sort((a, b) => b.citations - a.citations)
              .slice(0, 5)
              .map((p, idx) => {
                const maxCit = Math.max(...papers.map((x) => x.citations));
                const pct = Math.round((p.citations / maxCit) * 100);
                return (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium text-[#1A1A1A]">
                      <span className="truncate max-w-xs font-serif italic text-sm">{p.title}</span>
                      <span className="font-bold text-[#1A1A1A] shrink-0 ml-2">
                        {p.citations} citations
                      </span>
                    </div>
                    <div className="w-full h-2 bg-[#EBE7E0] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#1A1A1A] rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Domain Tags Breakdown */}
        <div className="lg:col-span-5 bg-white/90 border border-black/10 rounded-2xl p-6 shadow-xs space-y-4">
          <h3 className="font-serif font-bold italic text-lg text-[#1A1A1A] border-b border-black/10 pb-2">
            Research Domains
          </h3>

          <div className="space-y-2.5 pt-2">
            {sortedTags.map(([tag, count], idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-[#EBE7E0]/60 rounded-xl text-xs">
                <span className="font-bold text-[#1A1A1A] uppercase tracking-wider text-[10px]">{tag}</span>
                <span className="bg-[#1A1A1A] text-[#F5F2ED] px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase tracking-wider">
                  {count} {count === 1 ? 'paper' : 'papers'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
