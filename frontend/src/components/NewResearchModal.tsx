import React, { useState } from 'react';
import { Paper } from '../types';

interface NewResearchModalProps {
  onClose: () => void;
  onAddPaper: (paper: Paper) => void;
}

export const NewResearchModal: React.FC<NewResearchModalProps> = ({ onClose, onAddPaper }) => {
  const [title, setTitle] = useState('');
  const [authorsInput, setAuthorsInput] = useState('Dr. Elena Rostova, Marcus Chen');
  const [abstract, setAbstract] = useState('');
  const [tagsInput, setTagsInput] = useState('Quantum Computing, Physics');
  const [year, setYear] = useState<number>(2024);
  const [accessLevel, setAccessLevel] = useState<Paper['accessLevel']>('Peer Reviewed');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !abstract.trim()) return;

    const authorNames = authorsInput.split(',').map((s) => s.trim()).filter(Boolean);
    const authors = authorNames.map((name, i) => ({
      name,
      isBold: i === 0,
    }));

    const tags = tagsInput.split(',').map((t) => t.trim()).filter(Boolean);

    const newPaper: Paper = {
      id: `paper-${Date.now()}`,
      title,
      authors,
      year: Number(year) || 2024,
      datePublished: `June 15, ${year}`,
      doi: `10.1038/rubix-${Math.floor(10000 + Math.random() * 90000)}`,
      citations: 0,
      pdfAvailable: true,
      accessLevel,
      pdfSize: '2.1 MB',
      isBookmarked: false,
      department: 'Department of Physics',
      tags: tags.length > 0 ? tags : ['Physics'],
      abstract,
      introduction: `This newly uploaded research paper explores ${title}. Preliminary findings indicate significant statistical significance.`,
    };

    onAddPaper(newPaper);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-xl relative animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto font-sans">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 text-sm font-bold"
        >
          ✕
        </button>

        <div className="flex items-center gap-2 mb-1">
          <span className="material-symbols-outlined text-blue-600 text-2xl">
            note_add
          </span>
          <h3 className="font-extrabold text-xl text-slate-900">
            Submit New Research
          </h3>
        </div>
        <p className="text-xs text-slate-500 mb-6 font-sans">
          Add a manuscript to the Department of Physics repository.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans">
          <div>
            <label className="block uppercase tracking-wider text-[10px] font-bold text-slate-700 mb-1">Paper Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Non-Equilibrium Phase Transitions in Superconducting Circuits"
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block uppercase tracking-wider text-[10px] font-bold text-slate-700 mb-1">
              Authors (comma separated) *
            </label>
            <input
              type="text"
              required
              value={authorsInput}
              onChange={(e) => setAuthorsInput(e.target.value)}
              placeholder="Dr. Elena Rostova, Marcus Chen, Sarah Jenkins"
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block uppercase tracking-wider text-[10px] font-bold text-slate-700 mb-1">Abstract *</label>
            <textarea
              required
              rows={4}
              value={abstract}
              onChange={(e) => setAbstract(e.target.value)}
              placeholder="Provide a brief summary of the research methodology, findings, and implications..."
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-blue-500"
            ></textarea>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block uppercase tracking-wider text-[10px] font-bold text-slate-700 mb-1">Publication Year</label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block uppercase tracking-wider text-[10px] font-bold text-slate-700 mb-1">Access Status</label>
              <select
                value={accessLevel}
                onChange={(e) => setAccessLevel(e.target.value as Paper['accessLevel'])}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-blue-500"
              >
                <option value="Peer Reviewed">Peer Reviewed</option>
                <option value="Restricted Access">Restricted Access</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block uppercase tracking-wider text-[10px] font-bold text-slate-700 mb-1">
              Keywords / Tags (comma separated)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="Quantum Optics, Phase Transitions, Circuit QED"
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="border-2 border-dashed border-slate-200 rounded-lg p-4 text-center bg-slate-50">
            <span className="material-symbols-outlined text-2xl text-blue-600">upload_file</span>
            <p className="text-xs font-bold text-slate-800 mt-1">Attach PDF Manuscript</p>
            <p className="text-[10px] text-slate-400">Drag & drop PDF or click to browse (Max 50MB)</p>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-bold uppercase tracking-wider text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-blue-700 transition-colors cursor-pointer"
            >
              Add to Repository
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
