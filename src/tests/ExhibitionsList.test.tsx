import { render, screen } from '@testing-library/react';
import React from 'react'
import { beforeEach, vi } from 'vitest';
import { describe, expect, it } from "vitest";

import ExhibitionsList from '../views/ExhibitionsList';

// Mocks
vi.mock('@chakra-ui/react', () => ({
  Box: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Heading: ({ children }: { children: React.ReactNode }) => <h2>{children}</h2>,
  SimpleGrid: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Stack: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Text: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));

vi.mock('react-router', () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => <a href={to}>{children}</a>,
}));

vi.mock('@/components/gate', () => ({
  Gate: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@/hooks/exhibition.queries', () => ({
  useExhibitions: vi.fn(),
}));

vi.mock('@/hooks/lead.queries', () => ({
  useProspectCount: vi.fn(),
  useProspectSyncedCount: vi.fn(),
}));

import { useExhibitions } from '@/hooks/exhibition.queries';
import { useProspectCount, useProspectSyncedCount } from '@/hooks/lead.queries';

describe('ExhibitionsList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Default mock return values for lead query hooks
    (useProspectCount as any).mockReturnValue({
      data: 0,
      isLoading: false,
    });
    (useProspectSyncedCount as any).mockReturnValue({
      data: 0,
      isLoading: false,
    });
  });

  it('should display a list of exhibitions sorted by creation date', () => {
    // ARRANGE
    const mockExhibitions = [
      { id: '1', name: 'Exhibition 1', createdAt: '2025-10-15T10:00:00Z' },
      { id: '2', name: 'Exhibition 2', createdAt: '2025-10-20T10:00:00Z' },
      { id: '3', name: 'Exhibition 3', createdAt: '2025-10-18T10:00:00Z' }
    ];

    (useExhibitions as any).mockReturnValue({
      data: mockExhibitions,
      isLoading: false,
      error: null,
    });

    // ACT
    render(<ExhibitionsList />);

    // ASSERT
    const exhibitionNames = screen.getAllByText(/Exhibition \d/);
    expect(exhibitionNames).toHaveLength(3);
    expect(exhibitionNames[0]).toHaveTextContent('Exhibition 2'); // Plus récent en premier
    expect(exhibitionNames[1]).toHaveTextContent('Exhibition 3');
    expect(exhibitionNames[2]).toHaveTextContent('Exhibition 1'); // Plus ancien en dernier
  });

  it('should handle loading state correctly', () => {
    // ARRANGE
    (useExhibitions as any).mockReturnValue({
      data: null,
      isLoading: true,
      error: null,
    });

    // ACT
    render(<ExhibitionsList />);

    // ASSERT
    expect(screen.getByText('Salons')).toBeInTheDocument();
    expect(screen.queryByText(/Exhibition/)).not.toBeInTheDocument();
  });

  it('should handle error state correctly', () => {
    // ARRANGE
    (useExhibitions as any).mockReturnValue({
      data: null,
      isLoading: false,
      error: new Error('Failed to fetch exhibitions'),
    });

    // ACT
    render(<ExhibitionsList />);

    // ASSERT
    expect(screen.getByText('Salons')).toBeInTheDocument();
    expect(screen.queryByText(/Exhibition/)).not.toBeInTheDocument();
  });
});