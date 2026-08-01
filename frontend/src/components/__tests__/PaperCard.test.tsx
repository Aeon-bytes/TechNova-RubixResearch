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
  year: 2025,
  datePublished: 'January 1, 2025',
  abstract: 'This paper introduces a hybrid neural architecture search algorithm.',
  tags: ['Quantum', 'AI'],
  citations: 42,
  accessLevel: 'Peer Reviewed',
  pdfAvailable: false,
  isBookmarked: false,
  department: 'Department of Computer Science',
  doi: '10.1038/s41586-025-00001-x'
};

describe('PaperCard', () => {
  it('renders paper title, authors, citations, and tags', () => {
    render(
      <PaperCard
        paper={samplePaper}
        onSelectPaper={vi.fn()}
        onToggleBookmark={vi.fn()}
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
      />
    );

    const bookmarkBtn = screen.getByTitle('Save to Personal Library');
    fireEvent.click(bookmarkBtn);
    expect(handleBookmark).toHaveBeenCalledWith('paper-101');
  });
});
