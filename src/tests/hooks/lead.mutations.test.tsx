import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useCreateLead, useDeleteLeads, useSyncLeads } from "@/hooks/lead.mutations";
import type { Lead } from "@/models/Lead";
import { Campus, Program, StudyLevel, Year } from "@/models/Lead";
import { SyncStatus } from "@/models/SyncStatus";
import * as leadService from "@/services/lead.service";

vi.mock("@/services/lead.service");

const mockLead: Lead & { type: string; uuid: `${string}-${string}-${string}-${string}-${string}` } = {
  id: "lead-1",
  status: SyncStatus.PENDING,
  createdAt: Date.now(),
  updatedAt: Date.now(),
  firstName: "Jean-Michel",
  lastName: "Test",
  email: "jean-mich@example.com",
  phone: "+33612345678",
  postalCode: "75014",
  city: "Paris",
  department: "75",
  country: "FR",
  studyLevel: StudyLevel.terminale,
  program: Program.ingenieur,
  campus: Campus.paris,
  year: Year["1A"],
  exhibitionId: "ex-1",
  type: "lead",
  uuid: "550e8400-e29b-41d4-a716-446655440000" as `${string}-${string}-${string}-${string}-${string}`,
};

const mockLeads: Lead[] = [
  mockLead,
  {
    id: "lead-2",
    status: SyncStatus.PENDING,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    firstName: "Marie",
    lastName: "Martin",
    email: "marie@example.com",
    phone: "+33687654321",
    postalCode: "69000",
    city: "Lyon",
    department: "69",
    country: "FR",
    studyLevel: StudyLevel.bac2,
    program: Program.bachelor,
    campus: Campus.paris,
    year: Year["1A"],
    exhibitionId: "ex-1",
  },
];

describe("Lead Mutations", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const createWrapper = () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    function Wrapper({ children }: { children: ReactNode }) {
      return (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      );
    }
    Wrapper.displayName = "QueryWrapper";
    return Wrapper;
  };

  describe("useCreateLead", () => {
    it("should create a lead successfully", async () => {
      const mockCreateLead = vi.spyOn(leadService, "CreateLead");
      mockCreateLead.mockResolvedValueOnce(mockLead);

      const { result } = renderHook(() => useCreateLead(), {
        wrapper: createWrapper(),
      });

      expect(result.current.isPending).toBe(false);
      result.current.mutate({
        id: "lead-1",
        status: SyncStatus.PENDING,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        firstName: "Jean-Michel",
        lastName: "Test",
        email: "jean-mich@example.com",
        phone: "+33612345678",
        postalCode: "75014",
        city: "Paris",
        department: "75",
        country: "FR",
        studyLevel: StudyLevel.terminale,
        program: Program.ingenieur,
        campus: Campus.paris,
        year: Year["1A"],
        exhibitionId: "ex-1",
      });

      await waitFor(() => expect(result.current.isPending).toBe(false));
      expect(mockCreateLead).toHaveBeenCalled();
      expect(result.current.isSuccess).toBe(true);
    });

    it("should handle creation error", async () => {
      const mockCreateLead = vi.spyOn(leadService, "CreateLead");
      mockCreateLead.mockRejectedValueOnce(new Error("Create failed"));

      const { result } = renderHook(() => useCreateLead(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({
        id: "lead-1",
        status: SyncStatus.PENDING,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        firstName: "Jean-Michel",
        lastName: "Test",
        email: "jean-mich@example.com",
        phone: "+33612345678",
        postalCode: "75014",
        city: "Paris",
        department: "75",
        country: "FR",
        studyLevel: StudyLevel.terminale,
        program: Program.ingenieur,
        campus: Campus.paris,
        year: Year["1A"],
        exhibitionId: "ex-1",
      });

      await waitFor(() => expect(result.current.isError).toBe(true));
      expect(result.current.error).toBeDefined();
    });
  });

  describe("useDeleteLeads", () => {
    it("should delete leads successfully", async () => {
      const mockDeleteLeads = vi.spyOn(leadService, "DeleteLeads");
      mockDeleteLeads.mockResolvedValueOnce(undefined as any);

      const { result } = renderHook(() => useDeleteLeads(), {
        wrapper: createWrapper(),
      });

      result.current.mutate(["lead-1", "lead-2"]);

      await waitFor(() => expect(result.current.isPending).toBe(false));
      expect(mockDeleteLeads).toHaveBeenCalledWith(["lead-1", "lead-2"]);
      expect(result.current.isSuccess).toBe(true);
    });

    it("should handle empty lead array", async () => {
      const mockDeleteLeads = vi.spyOn(leadService, "DeleteLeads");
      mockDeleteLeads.mockResolvedValueOnce(undefined as any);

      const { result } = renderHook(() => useDeleteLeads(), {
        wrapper: createWrapper(),
      });

      result.current.mutate([]);

      await waitFor(() => expect(result.current.isPending).toBe(false));
      expect(mockDeleteLeads).toHaveBeenCalledWith([]);
      expect(result.current.isSuccess).toBe(true);
    });

    it("should handle deletion error", async () => {
      const mockDeleteLeads = vi.spyOn(leadService, "DeleteLeads");
      mockDeleteLeads.mockRejectedValueOnce(new Error("Delete failed"));

      const { result } = renderHook(() => useDeleteLeads(), {
        wrapper: createWrapper(),
      });

      result.current.mutate(["lead-1"]);

      await waitFor(() => expect(result.current.isError).toBe(true));
      expect(result.current.error).toBeDefined();
    });

    it("should track multiple delete operations", async () => {
      const mockDeleteLeads = vi.spyOn(leadService, "DeleteLeads");
      mockDeleteLeads.mockResolvedValue(undefined as any);

      const { result } = renderHook(() => useDeleteLeads(), {
        wrapper: createWrapper(),
      });

      result.current.mutate(["lead-1"]);
      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      result.current.reset();
      result.current.mutate(["lead-2"]);
      await waitFor(() => expect(mockDeleteLeads).toHaveBeenCalledTimes(2));
    });
  });

  describe("useSyncLeads", () => {
    it("should sync leads with HubSpot successfully", async () => {
      const mockGetAllLeadByleadsIds = vi.spyOn(leadService, "GetAllLeadByleadsIds");
      const mockSyncLeadsWithHubspot = vi.spyOn(leadService, "SyncLeadsWithHubspot");
      const mockUpdateLeadsStatus = vi.spyOn(leadService, "UpdateLeadsStatus");

      mockGetAllLeadByleadsIds.mockResolvedValueOnce(mockLeads);
      mockSyncLeadsWithHubspot.mockResolvedValueOnce(undefined as any);
      mockUpdateLeadsStatus.mockResolvedValueOnce(mockLeads as any);

      const { result } = renderHook(() => useSyncLeads(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ leadsIds: ["lead-1", "lead-2"], exhibitionId: "ex-1" });

      await waitFor(() => expect(result.current.isPending).toBe(false));
      expect(mockGetAllLeadByleadsIds).toHaveBeenCalledWith(["lead-1", "lead-2"]);
      expect(mockSyncLeadsWithHubspot).toHaveBeenCalledWith(mockLeads, "ex-1");
      expect(mockUpdateLeadsStatus).toHaveBeenCalledWith(mockLeads, SyncStatus.SYNCED);
      expect(result.current.isSuccess).toBe(true);
    });

    it("should handle sync error gracefully", async () => {
      const mockGetAllLeadByleadsIds = vi.spyOn(leadService, "GetAllLeadByleadsIds");
      mockGetAllLeadByleadsIds.mockRejectedValueOnce(new Error("Sync failed"));

      const { result } = renderHook(() => useSyncLeads(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ leadsIds: ["lead-1"], exhibitionId: "ex-1" });

      await waitFor(() => expect(result.current.isError).toBe(true));
      expect(result.current.error).toBeDefined();
    });

    it("should handle empty leads array", async () => {
      const mockGetAllLeadByleadsIds = vi.spyOn(leadService, "GetAllLeadByleadsIds");
      const mockSyncLeadsWithHubspot = vi.spyOn(leadService, "SyncLeadsWithHubspot");
      const mockUpdateLeadsStatus = vi.spyOn(leadService, "UpdateLeadsStatus");

      mockGetAllLeadByleadsIds.mockResolvedValueOnce([]);
      mockSyncLeadsWithHubspot.mockResolvedValueOnce(undefined as any);
      mockUpdateLeadsStatus.mockResolvedValueOnce([] as any);

      const { result } = renderHook(() => useSyncLeads(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ leadsIds: [], exhibitionId: "ex-1" });

      await waitFor(() => expect(result.current.isPending).toBe(false));
      expect(mockUpdateLeadsStatus).toHaveBeenCalledWith([], SyncStatus.SYNCED);
    });

    it("should handle single lead sync", async () => {
      const mockGetAllLeadByleadsIds = vi.spyOn(leadService, "GetAllLeadByleadsIds");
      const mockSyncLeadsWithHubspot = vi.spyOn(leadService, "SyncLeadsWithHubspot");
      const mockUpdateLeadsStatus = vi.spyOn(leadService, "UpdateLeadsStatus");

      mockGetAllLeadByleadsIds.mockResolvedValueOnce([mockLead]);
      mockSyncLeadsWithHubspot.mockResolvedValueOnce(undefined as any);
      mockUpdateLeadsStatus.mockResolvedValueOnce([mockLead] as any);

      const { result } = renderHook(() => useSyncLeads(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ leadsIds: ["lead-1"], exhibitionId: "ex-1" });

      await waitFor(() => expect(result.current.isPending).toBe(false));
      expect(mockUpdateLeadsStatus).toHaveBeenCalledWith([mockLead], SyncStatus.SYNCED);
    });
  });
});
