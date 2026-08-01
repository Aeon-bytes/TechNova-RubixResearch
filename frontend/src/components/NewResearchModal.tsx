import React, { useState } from 'react';
import { Paper } from '../types';
import { createPaperApi, mapPaperDtoToFrontendPaper } from '../api/paperApi';

interface NewResearchModalProps {
  currentUserToken?: string;
  onClose: () => void;
  onAddPaper: (paper: Paper) => void;
}

export const NewResearchModal: React.FC<NewResearchModalProps> = ({
  currentUserToken,
  onClose,
  onAddPaper,
}) => {
  const [title, setTitle] = useState('');
  const [authorsInput, setAuthorsInput] = useState('Dr. Elena Rostova, Marcus Chen');
  const [abstract, setAbstract] = useState('');
  const [tagsInput, setTagsInput] = useState('Quantum Computing, Physics');
  const [year, setYear] = useState<number>(2024);
  const [accessLevel, setAccessLevel] = useState<Paper['accessLevel']>('Peer Reviewed');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !abstract.trim()) return;

    setError(null);
    setLoading(true);

    try {
      const tags = tagsInput.split(',').map((t) => t.trim()).filter(Boolean);
      const statusValue = accessLevel === 'Restricted Access' ? 'REJECTED' : 'APPROVED';

      const createdDto = await createPaperApi(
        {
          title: title.trim(),
          author: authorsInput.trim(),
          abstracts: abstract.trim(),
          keywords: tags.length > 0 ? tags : ['Physics'],
          description: 'Department of Physics',
          status: statusValue,
          citations_count: 0,
        },
        currentUserToken
      );

      const newPaper = mapPaperDtoToFrontendPaper(createdDto);
      onAddPaper(newPaper);
      onClose();
    } catch (err: any) {
      console.error('Failed to create paper in database:', err);
      setError(err?.message || 'Failed to save paper to database');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-xl relative animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto font-sans">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer"
        >
          ✕
        </button>

        <div className="flex items-center gap-2 mb-1">
          <span className="material-symbols-outlined text-blue-600 text-2xl">
            note_add
          </span>
          <h3 className="font-extrabold text-xl text-slate-900">
            Submit New Research (Admin)
          </h3>
        </div>
        <p className="text-xs text-slate-500 mb-6 font-sans">
          Add a manuscript to the MongoDB repository database.
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-800 border border-red-200 rounded-lg flex items-center gap-2 font-bold text-xs">
            <span className="material-symbols-outlined text-base text-red-600">error</span>
            {error}
          </div>
        )}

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
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-blue-500 cursor-pointer"
              >
                <option value="Peer Reviewed">Peer Reviewed (APPROVED)</option>
                <option value="Restricted Access">Restricted Access (REJECTED)</option>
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
              className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-bold uppercase tracking-wider text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-blue-700 transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
            >
              {loading ? (
                <>
                  <span className="material-symbols-outlined text-base animate-spin">progress_activity</span>
                  Saving to Database...
                </>
              ) : (
                'Add to Repository'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
