import React from 'react';
import { Paper } from '../types';

interface AnalyticPanelProps {
  papers: Paper[];
}

export const AnalyticPanel: React.FC<AnalyticPanelProps> = ({ papers }) => {
  const totalCitations = papers.reduce((sum, p) => sum + p.citations, 0);
  const totalPapers = papers.length;
  const peerReviewedCount = papers.filter(
    (p) => p.accessLevel === 'Peer Reviewed'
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

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10 space-y-8 animate-in fade-in duration-150 font-sans">
      {/* Header */}
      <div>
        <h1 className="font-extrabold text-2xl md:text-3xl text-slate-900 mb-1 tracking-tight">
          Department Analytics
        </h1>
        <p className="text-xs md:text-sm text-slate-600">
          Quantitative metrics, citation impact, and research distribution for the Department of Physics.
        </p>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Total Citations
            </span>
            <span className="material-symbols-outlined text-purple-600 text-xl">format_quote</span>
          </div>
          <p className="font-extrabold text-3xl text-slate-900">{totalCitations}</p>
          <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider mt-2 flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">trending_up</span>
            Citations Impact
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Published Manuscripts
            </span>
            <span className="material-symbols-outlined text-blue-600 text-xl">menu_book</span>
          </div>
          <p className="font-extrabold text-3xl text-slate-900">{totalPapers}</p>
          <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mt-2">Active database entries</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Peer Reviewed
            </span>
            <span className="material-symbols-outlined text-emerald-600 text-xl">verified</span>
          </div>
          <p className="font-extrabold text-3xl text-slate-900">{peerReviewedCount}</p>
          <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mt-2">
            {totalPapers > 0 ? Math.round((peerReviewedCount / totalPapers) * 100) : 0}% verified status
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Avg Citations / Paper
            </span>
            <span className="material-symbols-outlined text-blue-600 text-xl">insights</span>
          </div>
          <p className="font-extrabold text-3xl text-slate-900">
            {totalPapers > 0 ? Math.round(totalCitations / totalPapers) : 0}
          </p>
          <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mt-2">Average citation rate</p>
        </div>
      </div>

      {/* Grid Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Paper Citation Comparison */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
          <h3 className="font-bold text-base text-slate-900 border-b border-slate-100 pb-2">
            Top Cited Publications
          </h3>

          <div className="space-y-4 pt-2 font-sans">
            {papers.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">No papers available in database.</p>
            ) : (
              papers
                .slice()
                .sort((a, b) => b.citations - a.citations)
                .slice(0, 5)
                .map((p, idx) => {
                  const maxCit = Math.max(...papers.map((x) => x.citations)) || 1;
                  const pct = Math.round((p.citations / maxCit) * 100);
                  return (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-medium text-slate-800">
                        <span className="truncate max-w-xs font-bold text-slate-900">{p.title}</span>
                        <span className="font-bold text-purple-700 shrink-0 ml-2">
                          {p.citations} citations
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>

        {/* Domain Tags Breakdown */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
          <h3 className="font-bold text-base text-slate-900 border-b border-slate-100 pb-2">
            Research Topics
          </h3>

          <div className="space-y-2 pt-2">
            {sortedTags.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">No topic tags recorded yet.</p>
            ) : (
              sortedTags.map(([tag, count], idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg text-xs">
                  <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">{tag}</span>
                  <span className="bg-purple-100 text-purple-700 px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase tracking-wider">
                    {count} {count === 1 ? 'paper' : 'papers'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
