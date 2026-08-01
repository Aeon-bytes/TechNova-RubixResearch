import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { CiteModal } from '../CiteModal';
import { Paper } from '../../types';

const samplePaper: Paper = {
  id: 'paper-101',
  title: 'Quantum Advantage in Optimization',
  authors: [{ name: 'Dr. Alice' }, { name: 'Dr. Bob' }],
  year: '2024',
  abstract: 'Sample abstract',
  tags: ['Quantum'],
  citations: 15,
  accessLevel: 'PDF Available',
  pdfAvailable: true,
  isBookmarked: false,
  doi: '10.1038/s41586-024-00001-x'
};

describe('CiteModal', () => {
  it('renders modal header, title, and citation formats', () => {
    render(<CiteModal paper={samplePaper} onClose={vi.fn()} />);

    expect(screen.getByText('Cite Article')).toBeInTheDocument();
    expect(screen.getByText('Quantum Advantage in Optimization')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'APA' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'BibTeX' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'MLA' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Chicago' })).toBeInTheDocument();
  });

  it('switches active citation format when format buttons are clicked', () => {
    render(<CiteModal paper={samplePaper} onClose={vi.fn()} />);

    const bibtexBtn = screen.getByRole('button', { name: 'BibTeX' });
    fireEvent.click(bibtexBtn);

    expect(screen.getByText(/@article\{alice2024quant/)).toBeInTheDocument();
  });

  it('copies citation text to clipboard and closes on close button', () => {
    const handleClose = vi.fn();
    const writeTextMock = vi.fn();
    Object.assign(navigator, {
      clipboard: { writeText: writeTextMock }
    });

    render(<CiteModal paper={samplePaper} onClose={handleClose} />);

    const copyBtn = screen.getByRole('button', { name: /copy citation/i });
    fireEvent.click(copyBtn);

    expect(writeTextMock).toHaveBeenCalled();
    expect(screen.getByText('Copied!')).toBeInTheDocument();

    const closeBtn = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalled();
  });
});
