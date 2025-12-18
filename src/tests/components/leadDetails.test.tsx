import { render, screen } from '@testing-library/react';
import React from 'react';
import { describe, expect, it, vi } from 'vitest';

import LeadDetails from '@/components/leadDetails';
import type { Lead } from '@/models/Lead';

// Mock Chakra UI components
vi.mock('@chakra-ui/react', () => ({
  Avatar: {
    Root: ({ children }: any) => <div data-testid="avatar">{children}</div>,
    Fallback: ({ name }: { name: string }) => <span data-testid="avatar-fallback">{name}</span>,
  },
  DataList: {
    Root: ({ children }: { children: React.ReactNode }) => <div data-testid="datalist">{children}</div>,
    Item: ({ children }: { children: React.ReactNode }) => <div data-testid="datalist-item">{children}</div>,
    ItemLabel: ({ children }: { children: React.ReactNode }) => <span data-testid="datalist-label">{children}</span>,
    ItemValue: ({ children }: { children: React.ReactNode }) => <span data-testid="datalist-value">{children}</span>,
  },
  Dialog: {
    Backdrop: () => <div data-testid="dialog-backdrop" />,
    Positioner: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    Content: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    Header: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    Title: ({ children }: { children: React.ReactNode }) => <h2>{children}</h2>,
    Body: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  },
  Heading: ({ children, ...props }: any) => <h3 {...props}>{children}</h3>,
  HStack: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Portal: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Separator: () => <hr data-testid="separator" />,
  Stack: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Text: ({ children }: { children: React.ReactNode }) => <p>{children}</p>,
}));

describe('LeadDetails', () => {
  const mockLead: Lead = {
    firstName: 'Jean',
    lastName: 'Dupont',
    email: 'jean.dupont@example.com',
    phone: '+33612345678',
    city: 'Paris',
    postalCode: '75000',
    country: 'France',
    studyLevel: 'Bac+2',
    program: 'Ingénierie Informatique',
    campus: 'Paris-La Défense',
    year: '2025',
  } as unknown as Lead;

  it('devrait afficher le titre "Détails du prospect"', () => {
    render(<LeadDetails lead={mockLead} />);

    expect(screen.getByText('Détails du prospect')).toBeInTheDocument();
  });

  it('devrait afficher le prénom et le nom du prospect', () => {
    render(<LeadDetails lead={mockLead} />);

    expect(screen.getByText('Jean')).toBeInTheDocument();
    expect(screen.getByText('Dupont')).toBeInTheDocument();
  });

  it('devrait afficher l\'avatar avec le nom complet', () => {
    render(<LeadDetails lead={mockLead} />);

    expect(screen.getByTestId('avatar-fallback')).toHaveTextContent('Jean Dupont');
  });

  it('devrait afficher les détails du prospect', () => {
    render(<LeadDetails lead={mockLead} />);

    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('jean.dupont@example.com')).toBeInTheDocument();

    expect(screen.getByText('Telephone')).toBeInTheDocument();
    expect(screen.getByText('+33612345678')).toBeInTheDocument();

    expect(screen.getByText('Ville')).toBeInTheDocument();
    expect(screen.getByText('Paris')).toBeInTheDocument();

    expect(screen.getByText('CP')).toBeInTheDocument();
    expect(screen.getByText('75000')).toBeInTheDocument();

    expect(screen.getByText('Pays')).toBeInTheDocument();
    expect(screen.getByText('France')).toBeInTheDocument();
  });

  it('devrait afficher le niveau d\'étude', () => {
    render(<LeadDetails lead={mockLead} />);

    // Vérifier que le label du niveau d'étude est affiché
    const labels = screen.getAllByTestId('datalist-label');
    expect(labels.some((label) => label.textContent?.includes('Niveau'))).toBe(true);
    expect(screen.getByText('Bac+2')).toBeInTheDocument();
  });

  it('devrait afficher le programme visé', () => {
    render(<LeadDetails lead={mockLead} />);

    expect(screen.getByText('Programme visé')).toBeInTheDocument();
    expect(screen.getByText('Ingénierie Informatique')).toBeInTheDocument();
  });

  it('devrait afficher le campus souhaité', () => {
    render(<LeadDetails lead={mockLead} />);

    expect(screen.getByText('Campus Souhaité')).toBeInTheDocument();
    expect(screen.getByText('Paris-La Défense')).toBeInTheDocument();
  });

  it('devrait afficher l\'année souhaitée', () => {
    render(<LeadDetails lead={mockLead} />);

    expect(screen.getByText('Année souhaitée')).toBeInTheDocument();
    expect(screen.getByText('2025')).toBeInTheDocument();
  });

  it('devrait afficher tous les champs de données', () => {
    render(<LeadDetails lead={mockLead} />);

    const datalistItems = screen.getAllByTestId('datalist-item');
    // 9 items : Email, Telephone, Ville, CP, Pays, Niveau d'étude, Programme, Campus, Année
    expect(datalistItems.length).toBeGreaterThanOrEqual(9);
  });

  it('devrait afficher une séparation entre le profil et les détails', () => {
    render(<LeadDetails lead={mockLead} />);

    expect(screen.getByTestId('separator')).toBeInTheDocument();
  });

  it('devrait gérer les prospectus avec des données partielles', () => {
    const partialLead: Lead = {
      firstName: 'Marie',
      lastName: 'Martin',
      email: 'marie@example.com',
      phone: '',
      city: 'Lyon',
      postalCode: '',
      country: 'France',
      studyLevel: '',
      program: 'Ingénierie',
      campus: 'Bordeaux',
      year: '2024',
    } as unknown as Lead;

    render(<LeadDetails lead={partialLead} />);

    expect(screen.getByText('Marie')).toBeInTheDocument();
    expect(screen.getByText('Martin')).toBeInTheDocument();
    expect(screen.getByText('Bordeaux')).toBeInTheDocument();
  });
});
