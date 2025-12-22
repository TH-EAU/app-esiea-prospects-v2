import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { beforeEach, vi } from "vitest";
import { describe, expect, it } from "vitest";

import LeadList from "../views/LeadList";

// Mocks
vi.mock("@chakra-ui/react", () => ({
  ActionBar: {
    Root: ({ children, open }: { children: React.ReactNode; open: boolean }) => (
      <div data-testid="action-bar" data-open={open}>
        {children}
      </div>
    ),
    Positioner: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    Content: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    Separator: () => <div data-testid="separator" />,
    SelectionTrigger: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
    Trigger: ({ children, asChild }: any) => (asChild ? children : <div>{children}</div>),
  },
  Box: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Breadcrumb: {
    Root: ({ children }: { children: React.ReactNode }) => <nav>{children}</nav>,
    List: ({ children }: { children: React.ReactNode }) => <ol>{children}</ol>,
    Item: ({ children }: { children: React.ReactNode }) => <li>{children}</li>,
    Separator: () => <span>/</span>,
  },
  Button: ({ children, onClick, variant, color, size, ...props }: any) => (
    <button onClick={onClick} data-variant={variant} data-color={color} data-size={size} {...props}>
      {children}
    </button>
  ),
  Checkbox: {
    Root: ({ children, checked, onCheckedChange }: any) => (
      <div data-testid="checkbox-root">
        {children}
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onCheckedChange?.(e.target.checked)}
          data-testid="checkbox-input"
        />
      </div>
    ),
    HiddenInput: () => <input type="hidden" />,
    Control: () => null,
    Label: ({ children }: { children: React.ReactNode }) => <label>{children}</label>,
  },
  CheckboxCard: {
    Root: ({ children, checked, onCheckedChange }: any) => (
      <div data-testid="checkbox-card" data-checked={checked}>
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onCheckedChange?.({ checked: e.target.checked })}
          data-testid="card-checkbox-input"
        />
        {children}
      </div>
    ),
    HiddenInput: () => <input type="hidden" />,
    Control: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    Indicator: () => <span data-testid="checkbox-indicator" />,
  },
  Dialog: {
    Root: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    Trigger: ({ children, asChild }: any) => (asChild ? children : <div>{children}</div>),
  },
  Heading: ({ children }: { children: React.ReactNode }) => <h2>{children}</h2>,
  HStack: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  IconButton: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} {...props}>
      {children}
    </button>
  ),
  Portal: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SimpleGrid: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Stack: ({ children, direction }: any) => <div data-direction={direction}>{children}</div>,
  Text: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));

vi.mock("react-router", () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
    <a href={to}>{children}</a>
  ),
  useParams: () => ({ exhibitionId: "exhibition-123" }),
}));

vi.mock("@/components/deleteDialog", () => ({
  default: ({ numItemsToDelete, callback }: any) => (
    <div data-testid="delete-dialog">
      Delete {numItemsToDelete} items
      <button onClick={callback} data-testid="confirm-delete">
        Confirm
      </button>
    </div>
  ),
}));

vi.mock("@/components/gate", () => ({
  Gate: ({
    children,
    isLoading,
    error,
  }: {
    children: React.ReactNode;
    isLoading: boolean;
    error: any;
  }) => (
    <div data-testid="gate" data-loading={isLoading} data-error={error ? "true" : "false"}>
      {children}
    </div>
  ),
}));

vi.mock("@/components/leadDetails", () => ({
  default: ({ lead }: { lead: any }) => (
    <div data-testid="lead-details-modal">
      Details for {lead.firstName} {lead.lastName}
    </div>
  ),
}));

vi.mock("@/contexts/ToastContext", () => ({
  useToastContext: () => ({
    createToast: vi.fn(),
  }),
}));

vi.mock("@/hooks/keyFactory", () => ({
  leadKeys: {
    byExhibition: (id: string) => ["leads", id],
  },
  exhibitionKeys: {
    detail: (id: string) => ["exhibition", id],
  },
}));

vi.mock("@/hooks/lead.mutations", () => ({
  useDeleteLeads: () => ({
    mutate: vi.fn(),
  }),
  useSyncLeads: () => ({
    mutate: vi.fn(),
  }),
}));

vi.mock("@/hooks/lead.queries", () => ({
  useLeadsByExhibition: vi.fn(),
}));

vi.mock("@/hooks/exhibition.queries", () => ({
  useExhibition: ()=> ({ data: { id: "exhibition-123", name: "Exhibition 123" } }),
}));

vi.mock("@/services/lead.service", () => ({
  exportLeadsToCSV: vi.fn(() => Promise.resolve("firstName,lastName\nJean,Dupont")),
}));

vi.mock("react-icons/fa6", () => ({
  FaFileCsv: () => <span>CSV</span>,
}));

vi.mock("react-icons/io", () => ({
  IoIosAdd: () => <span>+</span>,
  IoMdCloudDone: () => <span>✓</span>,
  IoMdCloudOutline: () => <span>☁</span>,
  IoMdCloudUpload: () => <span>↑</span>,
  IoMdMore: () => <span>⋮</span>,
  IoMdTrash: () => <span>🗑</span>,
}));

import { useLeadsByExhibition } from "@/hooks/lead.queries";
import { SyncStatus } from "@/models/SyncStatus";

const renderWithProviders = (component: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(<QueryClientProvider client={queryClient}>{component}</QueryClientProvider>);
};

describe("LeadList", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should display a list of leads from the exhibition", () => {
    // ARRANGE
    const mockLeads = [
      {
        id: "1",
        firstName: "Jean",
        lastName: "Dupont",
        email: "jean@example.com",
        status: SyncStatus.SYNCED,
      },
      {
        id: "2",
        firstName: "Marie",
        lastName: "Martin",
        email: "marie@example.com",
        status: SyncStatus.PENDING,
      },
    ];

    (useLeadsByExhibition as any).mockReturnValue({
      data: mockLeads,
      isLoading: false,
      error: null,
    });

    // ACT
    renderWithProviders(<LeadList />);

    // ASSERT
    expect(screen.getByText("Jean Dupont")).toBeInTheDocument();
    expect(screen.getByText("Marie Martin")).toBeInTheDocument();
  });

  it("should handle loading state correctly", () => {
    // ARRANGE
    (useLeadsByExhibition as any).mockReturnValue({
      data: null,
      isLoading: true,
      error: null,
    });

    // ACT
    renderWithProviders(<LeadList />);

    // ASSERT
    const gate = screen.getByTestId("gate");
    expect(gate).toHaveAttribute("data-loading", "true");
  });

  it("should handle error state correctly", () => {
    // ARRANGE
    (useLeadsByExhibition as any).mockReturnValue({
      data: null,
      isLoading: false,
      error: new Error("Failed to fetch leads"),
    });

    // ACT
    renderWithProviders(<LeadList />);

    // ASSERT
    const gate = screen.getByTestId("gate");
    expect(gate).toHaveAttribute("data-error", "true");
  });

  it("should have a select all checkbox", () => {
    // ARRANGE
    const mockLeads = [
      {
        id: "1",
        firstName: "Jean",
        lastName: "Dupont",
        email: "jean@example.com",
        status: SyncStatus.SYNCED,
      },
      {
        id: "2",
        firstName: "Marie",
        lastName: "Martin",
        email: "marie@example.com",
        status: SyncStatus.PENDING,
      },
    ];

    (useLeadsByExhibition as any).mockReturnValue({
      data: mockLeads,
      isLoading: false,
      error: null,
    });

    // ACT
    renderWithProviders(<LeadList />);

    // ASSERT
    expect(screen.getByText("Tout sélectionner")).toBeInTheDocument();
  });

  it("should display a button to add a new lead", () => {
    // ARRANGE
    (useLeadsByExhibition as any).mockReturnValue({
      data: [],
      isLoading: false,
      error: null,
    });

    // ACT
    renderWithProviders(<LeadList />);

    // ASSERT
    expect(screen.getByText("Nouveau prospect")).toBeInTheDocument();
  });

  it("should display action bar when leads are selected", async () => {
    // ARRANGE
    const mockLeads = [
      {
        id: "1",
        firstName: "Jean",
        lastName: "Dupont",
        email: "jean@example.com",
        status: SyncStatus.SYNCED,
      },
    ];

    (useLeadsByExhibition as any).mockReturnValue({
      data: mockLeads,
      isLoading: false,
      error: null,
    });

    // ACT
    renderWithProviders(<LeadList />);

    const checkboxInput = screen.getByTestId("card-checkbox-input");
    await userEvent.click(checkboxInput);

    // ASSERT
    const actionBar = screen.getByTestId("action-bar");
    expect(actionBar).toHaveAttribute("data-open", "true");
  });

  it("should display the number of selected items in action bar", async () => {
    // ARRANGE
    const mockLeads = [
      {
        id: "1",
        firstName: "Jean",
        lastName: "Dupont",
        email: "jean@example.com",
        status: SyncStatus.SYNCED,
      },
      {
        id: "2",
        firstName: "Marie",
        lastName: "Martin",
        email: "marie@example.com",
        status: SyncStatus.PENDING,
      },
    ];

    (useLeadsByExhibition as any).mockReturnValue({
      data: mockLeads,
      isLoading: false,
      error: null,
    });

    // ACT
    renderWithProviders(<LeadList />);

    const checkboxInputs = screen.getAllByTestId("card-checkbox-input");
    await userEvent.click(checkboxInputs[0]);
    await userEvent.click(checkboxInputs[1]);

    // ASSERT
    expect(screen.getByText("2 Sélectionné(s)")).toBeInTheDocument();
  });

  it("should display delete button in action bar", async () => {
    // ARRANGE
    const mockLeads = [
      {
        id: "1",
        firstName: "Jean",
        lastName: "Dupont",
        email: "jean@example.com",
        status: SyncStatus.SYNCED,
      },
    ];

    (useLeadsByExhibition as any).mockReturnValue({
      data: mockLeads,
      isLoading: false,
      error: null,
    });

    // ACT
    renderWithProviders(<LeadList />);

    const checkboxInput = screen.getByTestId("card-checkbox-input");
    await userEvent.click(checkboxInput);

    // ASSERT
    expect(screen.getByRole("button", { name: /Supprimer/i })).toBeInTheDocument();
  });

  it("should display sync button in action bar", async () => {
    // ARRANGE
    const mockLeads = [
      {
        id: "1",
        firstName: "Jean",
        lastName: "Dupont",
        email: "jean@example.com",
        status: SyncStatus.PENDING,
      },
    ];

    (useLeadsByExhibition as any).mockReturnValue({
      data: mockLeads,
      isLoading: false,
      error: null,
    });

    // ACT
    renderWithProviders(<LeadList />);

    const checkboxInput = screen.getByTestId("card-checkbox-input");
    await userEvent.click(checkboxInput);

    // ASSERT
    expect(screen.getByRole("button", { name: /Synchroniser/i })).toBeInTheDocument();
  });

  it("should display export button in action bar", async () => {
    // ARRANGE
    const mockLeads = [
      {
        id: "1",
        firstName: "Jean",
        lastName: "Dupont",
        email: "jean@example.com",
        status: SyncStatus.SYNCED,
      },
    ];

    (useLeadsByExhibition as any).mockReturnValue({
      data: mockLeads,
      isLoading: false,
      error: null,
    });

    // ACT
    renderWithProviders(<LeadList />);

    const checkboxInput = screen.getByTestId("card-checkbox-input");
    await userEvent.click(checkboxInput);

    // ASSERT
    expect(screen.getByRole("button", { name: /Exporter/i })).toBeInTheDocument();
  });

  it("should show lead details modal when clicking more button", async () => {
    // ARRANGE
    const mockLeads = [
      {
        id: "1",
        firstName: "Jean",
        lastName: "Dupont",
        email: "jean@example.com",
        status: SyncStatus.SYNCED,
      },
    ];

    (useLeadsByExhibition as any).mockReturnValue({
      data: mockLeads,
      isLoading: false,
      error: null,
    });

    // ACT
    renderWithProviders(<LeadList />);

    const moreButton = screen.getByRole("button", { name: /⋮/i });
    await userEvent.click(moreButton);

    // ASSERT
    expect(screen.getByTestId("lead-details-modal")).toBeInTheDocument();
  });

  it("should display sync status icon for synced leads", () => {
    // ARRANGE
    const mockLeads = [
      {
        id: "1",
        firstName: "Jean",
        lastName: "Dupont",
        email: "jean@example.com",
        status: SyncStatus.SYNCED,
      },
    ];

    (useLeadsByExhibition as any).mockReturnValue({
      data: mockLeads,
      isLoading: false,
      error: null,
    });

    // ACT
    renderWithProviders(<LeadList />);

    // ASSERT
    expect(screen.getByText("✓")).toBeInTheDocument();
  });

  it("should display sync status icon for not synced leads", () => {
    // ARRANGE
    const mockLeads = [
      {
        id: "1",
        firstName: "Jean",
        lastName: "Dupont",
        email: "jean@example.com",
        status: SyncStatus.PENDING,
      },
    ];

    (useLeadsByExhibition as any).mockReturnValue({
      data: mockLeads,
      isLoading: false,
      error: null,
    });

    // ACT
    renderWithProviders(<LeadList />);

    // ASSERT
    expect(screen.getByText("☁")).toBeInTheDocument();
  });

  it("should display breadcrumb with exhibition name and id", () => {
    // ARRANGE
    (useLeadsByExhibition as any).mockReturnValue({
      data: [],
      isLoading: false,
      error: null,
    });

    // ACT
    renderWithProviders(<LeadList />);

    // ASSERT
    expect(screen.getByText("Salons")).toBeInTheDocument();
    expect(screen.getByText("Exhibition 123")).toBeInTheDocument();
  });

  it("should handle individual lead selection and deselection", async () => {
    // ARRANGE
    const mockLeads = [
      {
        id: "1",
        firstName: "Jean",
        lastName: "Dupont",
        email: "jean@example.com",
        status: SyncStatus.SYNCED,
      },
      {
        id: "2",
        firstName: "Marie",
        lastName: "Martin",
        email: "marie@example.com",
        status: SyncStatus.PENDING,
      },
    ];

    (useLeadsByExhibition as any).mockReturnValue({
      data: mockLeads,
      isLoading: false,
      error: null,
    });

    // ACT
    renderWithProviders(<LeadList />);

    const checkboxInputs = screen.getAllByTestId("card-checkbox-input");

    // Select first lead
    await userEvent.click(checkboxInputs[0]);
    expect(screen.getByText("1 Sélectionné(s)")).toBeInTheDocument();

    // Select second lead
    await userEvent.click(checkboxInputs[1]);
    expect(screen.getByText("2 Sélectionné(s)")).toBeInTheDocument();

    // Deselect first lead
    await userEvent.click(checkboxInputs[0]);
    expect(screen.getByText("1 Sélectionné(s)")).toBeInTheDocument();
  });

  it("should display empty list when no leads", () => {
    // ARRANGE
    (useLeadsByExhibition as any).mockReturnValue({
      data: [],
      isLoading: false,
      error: null,
    });

    // ACT
    renderWithProviders(<LeadList />);

    // ASSERT
    expect(screen.queryByTestId("checkbox-card")).not.toBeInTheDocument();
  });

  it("should display delete dialog with correct number of items", async () => {
    // ARRANGE
    const mockLeads = [
      {
        id: "1",
        firstName: "Jean",
        lastName: "Dupont",
        email: "jean@example.com",
        status: SyncStatus.SYNCED,
      },
      {
        id: "2",
        firstName: "Marie",
        lastName: "Martin",
        email: "marie@example.com",
        status: SyncStatus.PENDING,
      },
    ];

    (useLeadsByExhibition as any).mockReturnValue({
      data: mockLeads,
      isLoading: false,
      error: null,
    });

    // ACT
    renderWithProviders(<LeadList />);

    const checkboxInputs = screen.getAllByTestId("card-checkbox-input");
    await userEvent.click(checkboxInputs[0]);
    await userEvent.click(checkboxInputs[1]);

    const deleteButton = screen.getByRole("button", { name: /Supprimer/i });
    await userEvent.click(deleteButton);

    // ASSERT
    expect(screen.getByText("Delete 2 items")).toBeInTheDocument();
  });
});
