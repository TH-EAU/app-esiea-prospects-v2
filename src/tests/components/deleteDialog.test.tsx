import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import DeleteDialog from '@/components/deleteDialog';

// Mock Chakra UI components
vi.mock('@chakra-ui/react', () => ({
  Button: ({ children, onClick, disabled, ...props }: any) => (
    <button onClick={onClick} disabled={disabled} {...props}>
      {children}
    </button>
  ),
  Dialog: {
    Backdrop: () => <div data-testid="dialog-backdrop" />,
    Positioner: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    Content: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    Header: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    Title: ({ children }: { children: React.ReactNode }) => <h2>{children}</h2>,
    Body: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    Footer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    ActionTrigger: ({ children, asChild }: any) => (asChild ? children : <div>{children}</div>),
  },
  Input: ({ value, onChange, ...props }: any) => (
    <input value={value} onChange={onChange} {...props} />
  ),
  Portal: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

// Mock react-icons
vi.mock('react-icons/io', () => ({
  IoMdTrash: () => <span data-testid="trash-icon">🗑</span>,
}));

describe('DeleteDialog', () => {
  const mockCallback = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('devrait afficher le titre et le message de confirmation', () => {
    render(<DeleteDialog numItemsToDelete={1} callback={mockCallback} />);
    
    expect(screen.getByText('Attention')).toBeInTheDocument();
    expect(screen.getByText(/Vous allez supprimer 1 prospect/)).toBeInTheDocument();
  });

  it('devrait afficher le nombre correct de prospects à supprimer', () => {
    render(<DeleteDialog numItemsToDelete={5} callback={mockCallback} />);
    
    expect(screen.getByText(/Vous allez supprimer 5 prospect\(s\)/)).toBeInTheDocument();
  });

  it('devrait avoir un input pour entrer le texte de confirmation', () => {
    render(<DeleteDialog numItemsToDelete={1} callback={mockCallback} />);
    
    const input = screen.getByDisplayValue('');
    expect(input).toBeInTheDocument();
  });

  it('le bouton Supprimer devrait être désactivé par défaut', () => {
    render(<DeleteDialog numItemsToDelete={1} callback={mockCallback} />);
    
    const deleteButton = screen.getByRole('button', { name: /Supprimer/i });
    expect(deleteButton).toBeDisabled();
  });

  it('le bouton Supprimer devrait rester désactivé avec un texte incorrect', async () => {
    render(<DeleteDialog numItemsToDelete={1} callback={mockCallback} />);
    
    const input = screen.getByDisplayValue('');
    await userEvent.type(input, 'SUPRIME');

    const deleteButton = screen.getByRole('button', { name: /Supprimer/i });
    expect(deleteButton).toBeDisabled();
  });

  it('le bouton Supprimer devrait être activé quand "SUPPRIMER" est saisi', async () => {
    render(<DeleteDialog numItemsToDelete={1} callback={mockCallback} />);
    
    const input = screen.getByDisplayValue('');
    await userEvent.type(input, 'SUPPRIMER');

    const deleteButton = screen.getByRole('button', { name: /Supprimer/i });
    expect(deleteButton).not.toBeDisabled();
  });

  it('devrait appeler le callback quand le bouton Supprimer est cliqué', async () => {
    render(<DeleteDialog numItemsToDelete={1} callback={mockCallback} />);
    
    const input = screen.getByDisplayValue('');
    await userEvent.type(input, 'SUPPRIMER');

    const deleteButton = screen.getByRole('button', { name: /Supprimer/i });
    await userEvent.click(deleteButton);

    expect(mockCallback).toHaveBeenCalled();
  });

  it('devrait afficher le bouton Annuler', () => {
    render(<DeleteDialog numItemsToDelete={1} callback={mockCallback} />);
    
    expect(screen.getByRole('button', { name: /Annuler/i })).toBeInTheDocument();
  });

  it('devrait afficher l\'icône Trash', () => {
    render(<DeleteDialog numItemsToDelete={1} callback={mockCallback} />);
    
    expect(screen.getByTestId('trash-icon')).toBeInTheDocument();
  });

  it('la saisie de l\'input devrait mettre à jour l\'état', async () => {
    render(<DeleteDialog numItemsToDelete={1} callback={mockCallback} />);
    
    const input = screen.getByDisplayValue('') as HTMLInputElement;
    await userEvent.type(input, 'SU');

    expect(input.value).toBe('SU');
  });
});
