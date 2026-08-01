import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { PaperCard } from '../PaperCard';
import { Paper } from '../../types';

const samplePaper: Paper = {
  id: 'paper-101',
  title: 'Neural Architecture Search in Quantum Computing',
  authors: [
    { name: 'Dr. Alice', isBold: true },
    { name: 'Prof. Bob' }
  ],
  year: '2025',
  abstract: 'This paper introduces a hybrid neural architecture search algorithm.',
  tags: ['Quantum', 'AI'],
  citations: 42,
  accessLevel: 'PDF Available',
  pdfAvailable: true,
  isBookmarked: false,
  doi: '10.1038/s41586-025-00001-x'
};

describe('PaperCard', () => {
  it('renders paper title, authors, citations, and tags', () => {
    render(
      <PaperCard
        paper={samplePaper}
        onSelectPaper={vi.fn()}
        onToggleBookmark={vi.fn()}
        onCitePaper={vi.fn()}
        onOpenPdf={vi.fn()}
      />
    );

    expect(screen.getByText('Neural Architecture Search in Quantum Computing')).toBeInTheDocument();
    expect(screen.getByText(/Dr\. Alice/)).toBeInTheDocument();
    expect(screen.getByText(/Prof\. Bob/)).toBeInTheDocument();
    expect(screen.getByText(/42\s+Citations/)).toBeInTheDocument();
    expect(screen.getByText('Quantum')).toBeInTheDocument();
  });

  it('triggers onSelectPaper when title is clicked', () => {
    const handleSelect = vi.fn();
    render(
      <PaperCard
        paper={samplePaper}
        onSelectPaper={handleSelect}
        onToggleBookmark={vi.fn()}
        onCitePaper={vi.fn()}
        onOpenPdf={vi.fn()}
      />
    );

    fireEvent.click(screen.getByText('Neural Architecture Search in Quantum Computing'));
    expect(handleSelect).toHaveBeenCalledWith(samplePaper);
  });

  it('triggers onToggleBookmark when bookmark button is clicked', () => {
    const handleBookmark = vi.fn();
    render(
      <PaperCard
        paper={samplePaper}
        onSelectPaper={vi.fn()}
        onToggleBookmark={handleBookmark}
        onCitePaper={vi.fn()}
        onOpenPdf={vi.fn()}
      />
    );

    const bookmarkBtn = screen.getByTitle('Bookmark Paper');
    fireEvent.click(bookmarkBtn);
    expect(handleBookmark).toHaveBeenCalledWith('paper-101');
  });

  it('triggers onOpenPdf when PDF button is clicked', () => {
    const handleOpenPdf = vi.fn();
    render(
      <PaperCard
        paper={samplePaper}
        onSelectPaper={vi.fn()}
        onToggleBookmark={vi.fn()}
        onCitePaper={vi.fn()}
        onOpenPdf={handleOpenPdf}
      />
    );

    const pdfBtn = screen.getByRole('button', { name: /pdf available/i });
    fireEvent.click(pdfBtn);
    expect(handleOpenPdf).toHaveBeenCalledWith(samplePaper);
  });
});
