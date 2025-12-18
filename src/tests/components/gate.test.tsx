import { render, screen } from '@testing-library/react';
import React from 'react';
import { describe, expect, it, vi } from 'vitest';

import { Gate } from '@/components/gate';

// Mock Chakra UI components
vi.mock('@chakra-ui/react', () => ({
  Alert: {
    Root: ({ children, title }: { children?: React.ReactNode; title?: string }) => (
      <div role="alert" data-testid="alert-root">
        {title && <div data-testid="alert-title">{title}</div>}
        {children}
      </div>
    ),
    Indicator: () => <span data-testid="alert-indicator" />,
    Title: ({ children }: { children: React.ReactNode }) => (
      <div data-testid="alert-title-component">{children}</div>
    ),
  },
  Center: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Spinner: () => <div data-testid="spinner" />,
}));

describe('Gate', () => {
  it('devrait afficher un Spinner quand isLoading est true', () => {
    render(
      <Gate error={null} isLoading={true}>
        <div>Contenu</div>
      </Gate>
    );

    expect(screen.getByTestId('spinner')).toBeInTheDocument();
    expect(screen.queryByText('Contenu')).not.toBeInTheDocument();
  });

  it('devrait afficher une erreur quand error est présente', () => {
    const error = new Error('Test error');
    render(
      <Gate error={error} isLoading={false}>
        <div>Contenu</div>
      </Gate>
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getAllByText('Erreur lors du chargement des salons').length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText('Contenu')).not.toBeInTheDocument();
  });

  it('devrait afficher les enfants quand il n\'y a pas d\'erreur et isLoading est false', () => {
    render(
      <Gate error={null} isLoading={false}>
        <div>Contenu</div>
      </Gate>
    );

    expect(screen.getByText('Contenu')).toBeInTheDocument();
    expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('devrait afficher le Spinner même s\'il y a une erreur si isLoading est true', () => {
    const error = new Error('Test error');
    render(
      <Gate error={error} isLoading={true}>
        <div>Contenu</div>
      </Gate>
    );

    // isLoading prend priorité sur error
    expect(screen.getByTestId('spinner')).toBeInTheDocument();
  });

  it('devrait accepter des enfants complexes', () => {
    render(
      <Gate error={null} isLoading={false}>
        <div>
          <h1>Titre</h1>
          <p>Paragraphe</p>
        </div>
      </Gate>
    );

    expect(screen.getByText('Titre')).toBeInTheDocument();
    expect(screen.getByText('Paragraphe')).toBeInTheDocument();
  });

  it('devrait afficher le message d\'alerte correct', () => {
    render(
      <Gate error={new Error('Test')} isLoading={false}>
        <div>Contenu</div>
      </Gate>
    );

    const alertTitle = screen.getAllByText('Erreur lors du chargement des salons');
    expect(alertTitle.length).toBeGreaterThanOrEqual(1);
  });
});
