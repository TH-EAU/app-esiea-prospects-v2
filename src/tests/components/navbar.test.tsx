import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import Navbar from '@/components/navbar';

// Mock Chakra UI components
vi.mock('@chakra-ui/react', () => ({
  HStack: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  IconButton: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} {...props}>
      {children}
    </button>
  ),
  Image: ({ src, alt, ...props }: any) => <img src={src} alt={alt} {...props} />,
}));

// Mock useColorMode
const mockToggleColorMode = vi.fn();
const mockColorMode = 'light';

vi.mock('@/components/ui/color-mode', () => ({
  useColorMode: () => ({
    colorMode: mockColorMode,
    toggleColorMode: mockToggleColorMode,
  }),
}));

// Mock react-router
vi.mock('react-router', () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}));

// Mock react-icons
vi.mock('react-icons/io', () => ({
  IoIosMoon: () => <span data-testid="moon-icon">🌙</span>,
  IoMdSunny: () => <span data-testid="sun-icon">☀️</span>,
}));

describe('Navbar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('devrait afficher le logo ESIEA', () => {
    render(<Navbar />);

    const logo = screen.getByAltText('ESIEA Logo');
    expect(logo).toBeInTheDocument();
    expect(logo).toHaveAttribute('src', '/app/images/esiea.png');
  });

  it('devrait avoir un lien vers la page d\'accueil', () => {
    render(<Navbar />);

    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/');
  });

  it('le logo devrait être à l\'intérieur du lien vers la page d\'accueil', () => {
    render(<Navbar />);

    const link = screen.getByRole('link');
    const logo = screen.getByAltText('ESIEA Logo');

    expect(link).toContainElement(logo);
  });

  it('devrait afficher un bouton pour changer le thème', () => {
    render(<Navbar />);

    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBeGreaterThan(0);
  });

  it('devrait afficher l\'icône du thème', () => {
    render(<Navbar />);

    // L'icône du thème devrait être présente (soleil ou lune)
    const icons = screen.queryAllByTestId('sun-icon').length + screen.queryAllByTestId('moon-icon').length;
    expect(icons).toBeGreaterThan(0);
  });

  it('devrait appeler toggleColorMode quand le bouton de thème est cliqué', async () => {
    render(<Navbar />);

    const themeButton = screen.getAllByRole('button')[0];
    await userEvent.click(themeButton);

    expect(mockToggleColorMode).toHaveBeenCalled();
  });

  it('devrait avoir des dimensions correctes pour le logo', () => {
    render(<Navbar />);

    const logo = screen.getByAltText('ESIEA Logo');
    expect(logo).toHaveAttribute('w', '100');
  });

  it('devrait afficher correctement les éléments de navigation', () => {
    render(<Navbar />);

    // Le logo
    expect(screen.getByAltText('ESIEA Logo')).toBeInTheDocument();

    // Au moins un bouton (le bouton de thème)
    expect(screen.getAllByRole('button').length).toBeGreaterThanOrEqual(1);
  });
});
