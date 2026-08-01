import React, { useState } from 'react';
import { Paper } from '../types';
import { createPaperApi, extractPdfTextApi, mapPaperDtoToFrontendPaper } from '../api/paperApi';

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
  const [description, setDescription] = useState('Department of Physics');
  const [citationsCount, setCitationsCount] = useState<number>(0);
  const [tagsInput, setTagsInput] = useState('Quantum Computing, Physics');
  const [year, setYear] = useState<number>(2024);
  const [accessLevel, setAccessLevel] = useState<Paper['accessLevel']>('Peer Reviewed');
  
  // PDF Upload & Extraction State
  const [pdfFileName, setPdfFileName] = useState<string | null>(null);
  const [extractedPdfText, setExtractedPdfText] = useState<string>('');
  const [extractingPdf, setExtractingPdf] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.endsWith('.pdf')) {
      setError('Please select a valid PDF file.');
      return;
    }

    setPdfFileName(file.name);
    setExtractingPdf(true);
    setError(null);

    try {
      const extracted = await extractPdfTextApi(file, currentUserToken);
      const fullText = extracted.pages.join('\n\n');
      setExtractedPdfText(fullText);

      // Auto-populate abstract if empty
      if (!abstract.trim() && fullText.trim()) {
        const previewText = fullText.slice(0, 800);
        setAbstract(previewText);
      }
    } catch (err: any) {
      console.error('Failed to process PDF:', err);
      setError('Failed to extract text from PDF file. Please ensure it is a valid document.');
    } finally {
      setExtractingPdf(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setError(null);
    setLoading(true);

    try {
      const tags = tagsInput.split(',').map((t) => t.trim()).filter(Boolean);
      const statusValue = accessLevel === 'Restricted Access' ? 'REJECTED' : 'APPROVED';

      // Combine abstract with extracted PDF text if available
      const finalAbstract = extractedPdfText
        ? `${abstract.trim()}\n\n--- EXTRACTED PDF TEXT ---\n${extractedPdfText}`
        : abstract.trim() || 'No abstract provided.';

      const createdDto = await createPaperApi(
        {
          title: title.trim(),
          author: authorsInput.trim(),
          abstracts: finalAbstract,
          keywords: tags.length > 0 ? tags : ['Physics'],
          description: description.trim() || 'Department of Physics',
          status: statusValue,
          citations_count: citationsCount >= 0 ? citationsCount : 0,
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
          Upload manuscript PDF to extract text and save into the MongoDB repository.
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-800 border border-red-200 rounded-lg flex items-center gap-2 font-bold text-xs">
            <span className="material-symbols-outlined text-base text-red-600">error</span>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans">
          {/* PDF File Upload Field */}
          <div className="border-2 border-dashed border-blue-200 hover:border-blue-400 rounded-xl p-4 text-center bg-blue-50/50 transition-colors relative cursor-pointer">
            <input
              type="file"
              accept="application/pdf"
              onChange={handlePdfUpload}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
            />
            {extractingPdf ? (
              <div className="flex items-center justify-center gap-2 text-blue-700 font-bold text-xs">
                <span className="material-symbols-outlined text-lg animate-spin">sync</span>
                Extracting PDF text via backend...
              </div>
            ) : pdfFileName ? (
              <div className="flex items-center justify-center gap-2 text-emerald-700 font-bold text-xs">
                <span className="material-symbols-outlined text-lg">check_circle</span>
                {pdfFileName} ({extractedPdfText ? 'Text Extracted Successfully' : 'Ready'})
              </div>
            ) : (
              <div>
                <span className="material-symbols-outlined text-2xl text-blue-600">upload_file</span>
                <p className="text-xs font-bold text-slate-800 mt-1">Upload PDF Manuscript</p>
                <p className="text-[10px] text-slate-500">Click or drop PDF here to automatically read & extract text</p>
              </div>
            )}
          </div>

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
            <label className="block uppercase tracking-wider text-[10px] font-bold text-slate-700 mb-1">Abstract / Content *</label>
            <textarea
              required
              rows={4}
              value={abstract}
              onChange={(e) => setAbstract(e.target.value)}
              placeholder="Provide summary or let PDF extraction populate the document text..."
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-blue-500"
            ></textarea>
          </div>

          <div>
            <label className="block uppercase tracking-wider text-[10px] font-bold text-slate-700 mb-1">
              Description / Department *
            </label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Department of Physics"
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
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
              <label className="block uppercase tracking-wider text-[10px] font-bold text-slate-700 mb-1">Initial Citations</label>
              <input
                type="number"
                min={0}
                value={citationsCount}
                onChange={(e) => setCitationsCount(Number(e.target.value))}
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
              disabled={loading || extractingPdf}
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
