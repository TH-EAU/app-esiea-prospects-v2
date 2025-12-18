import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import Statistic from '@/components/statistics';

// Mock Chakra UI components
vi.mock('@chakra-ui/react', () => ({
  Stat: {
    Root: ({ children, ...props }: any) => <div data-testid="stat-root" {...props}>{children}</div>,
    Label: ({ children, ...props }: any) => <span data-testid="stat-label" {...props}>{children}</span>,
    ValueText: ({ children, ...props }: any) => <span data-testid="stat-value" {...props}>{children}</span>,
  },
}));

describe('Statistic', () => {
  it('devrait afficher la valeur par défaut', () => {
    render(<Statistic value={42} />);

    expect(screen.getByTestId('stat-value')).toHaveTextContent('42');
  });

  it('devrait afficher le label par défaut "Enregistrés"', () => {
    render(<Statistic value={10} />);

    expect(screen.getByTestId('stat-label')).toHaveTextContent('Enregistrés');
  });

  it('devrait afficher un label personnalisé', () => {
    render(<Statistic value={15} label="Synchronisés" />);

    expect(screen.getByTestId('stat-label')).toHaveTextContent('Synchronisés');
  });

  it('devrait afficher la couleur verte quand isMatched est true', () => {
    render(<Statistic value={25} isMatched={true} />);

    expect(screen.getByTestId('stat-value')).toHaveAttribute('color', 'green.400');
  });

  it('devrait afficher la couleur orange quand isWarning est true', () => {
    render(<Statistic value={5} isWarning={true} />);

    expect(screen.getByTestId('stat-value')).toHaveAttribute('color', 'orange.400');
  });

  it('ne devrait pas afficher de couleur spéciale par défaut', () => {
    render(<Statistic value={20} />);

    const valueElement = screen.getByTestId('stat-value');
    // Si aucune couleur n'est définie, la propriété color ne devrait pas être présente
    expect(valueElement).not.toHaveStyle('color: green.400');
    expect(valueElement).not.toHaveStyle('color: orange.400');
  });

  it('isMatched devrait avoir priorité sur isWarning', () => {
    render(<Statistic value={30} isMatched={true} isWarning={true} />);

    expect(screen.getByTestId('stat-value')).toHaveAttribute('color', 'green.400');
  });

  it('devrait afficher des valeurs zéro', () => {
    render(<Statistic value={0} />);

    expect(screen.getByTestId('stat-value')).toHaveTextContent('0');
  });

  it('devrait afficher des grandes valeurs', () => {
    render(<Statistic value={9999} />);

    expect(screen.getByTestId('stat-value')).toHaveTextContent('9999');
  });

  it('devrait avoir la structure correcte', () => {
    render(<Statistic value={42} label="Test" />);

    const root = screen.getByTestId('stat-root');
    expect(root).toContainElement(screen.getByTestId('stat-label'));
    expect(root).toContainElement(screen.getByTestId('stat-value'));
  });

  it('devrait avoir des dimensions minimales correctes', () => {
    render(<Statistic value={10} />);

    const root = screen.getByTestId('stat-root');
    expect(root).toHaveAttribute('minw', '72px');
  });

  it('devrait accepter différents types de labels', () => {
    const { rerender } = render(<Statistic value={10} label="Label 1" />);
    expect(screen.getByTestId('stat-label')).toHaveTextContent('Label 1');

    rerender(<Statistic value={20} label="Label 2" />);
    expect(screen.getByTestId('stat-label')).toHaveTextContent('Label 2');
  });

  it('devrait gérer les changements de valeurs', () => {
    const { rerender } = render(<Statistic value={10} />);
    expect(screen.getByTestId('stat-value')).toHaveTextContent('10');

    rerender(<Statistic value={20} />);
    expect(screen.getByTestId('stat-value')).toHaveTextContent('20');
  });
});
