import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useLeadsByExhibition, useProspectCount, useProspectSyncedCount } from "@/hooks/lead.queries";
import type { Lead } from "@/models/Lead";
import { Campus, Program, StudyLevel, Year } from "@/models/Lead";
import { SyncStatus } from "@/models/SyncStatus";
import * as leadService from "@/services/lead.service";

vi.mock("@/services/lead.service");

const mockLeads: Lead[] = [
  {
    id: "lead-1",
    status: SyncStatus.PENDING,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    firstName: "Jean",
    lastName: "Dupont",
    email: "jean@example.com",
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
  },
  {
    id: "lead-2",
    status: SyncStatus.SYNCED,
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
  {
    id: "lead-3",
    status: SyncStatus.SYNCED,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    firstName: "Pierre",
    lastName: "Bernard",
    email: "pierre@example.com",
    phone: "+33611111111",
    postalCode: "13000",
    city: "Marseille",
    department: "13",
    country: "FR",
    studyLevel: StudyLevel.bac1,
    program: Program.expert,
    campus: Campus.agen,
    year: Year["1A"],
    exhibitionId: "ex-1",
  },
];

describe("Lead Queries", () => {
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

  describe("useLeadsByExhibition", () => {
    it("should fetch leads for a specific exhibition", async () => {
      const mockGetAllLeadByExhibition = vi.spyOn(leadService, "GetAllLeadByExhibition");
      mockGetAllLeadByExhibition.mockResolvedValueOnce(mockLeads);

      const { result } = renderHook(() => useLeadsByExhibition("ex-1"), {
        wrapper: createWrapper(),
      });

      expect(result.current.isPending).toBe(true);
      await waitFor(() => expect(result.current.isPending).toBe(false));
      expect(mockGetAllLeadByExhibition).toHaveBeenCalledWith("ex-1");
      expect(result.current.data).toEqual(mockLeads);
    });

    it("should return empty array when no leads", async () => {
      const mockGetAllLeadByExhibition = vi.spyOn(leadService, "GetAllLeadByExhibition");
      mockGetAllLeadByExhibition.mockResolvedValueOnce([]);

      const { result } = renderHook(() => useLeadsByExhibition("ex-2"), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isPending).toBe(false));
      expect(result.current.data).toEqual([]);
    });

    it("should not fetch when exhibitionId is empty", () => {
      const mockGetAllLeadByExhibition = vi.spyOn(leadService, "GetAllLeadByExhibition");

      const { result } = renderHook(() => useLeadsByExhibition(""), {
        wrapper: createWrapper(),
      });

      expect(result.current.isLoading).toBe(false);
      expect(mockGetAllLeadByExhibition).not.toHaveBeenCalled();
    });

    it("should handle errors gracefully", async () => {
      const mockGetAllLeadByExhibition = vi.spyOn(leadService, "GetAllLeadByExhibition");
      mockGetAllLeadByExhibition.mockRejectedValueOnce(new Error("Database error"));

      const { result } = renderHook(() => useLeadsByExhibition("ex-1"), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isError).toBe(true));
      expect(result.current.error).toBeDefined();
    });
  });

  describe("useProspectCount", () => {
    it("should return total count of leads", async () => {
      const mockGetAllLeadByExhibition = vi.spyOn(leadService, "GetAllLeadByExhibition");
      mockGetAllLeadByExhibition.mockResolvedValueOnce(mockLeads);

      const { result } = renderHook(() => useProspectCount("ex-1"), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isPending).toBe(false));
      expect(result.current.data).toBe(3);
    });

    it("should return 0 when no leads", async () => {
      const mockGetAllLeadByExhibition = vi.spyOn(leadService, "GetAllLeadByExhibition");
      mockGetAllLeadByExhibition.mockResolvedValueOnce([]);

      const { result } = renderHook(() => useProspectCount("ex-2"), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isPending).toBe(false));
      expect(result.current.data).toBe(0);
    });

    it("should not fetch when exhibitionId is empty", () => {
      const mockGetAllLeadByExhibition = vi.spyOn(leadService, "GetAllLeadByExhibition");

      const { result } = renderHook(() => useProspectCount(""), {
        wrapper: createWrapper(),
      });

      expect(result.current.isLoading).toBe(false);
      expect(mockGetAllLeadByExhibition).not.toHaveBeenCalled();
    });
  });

  describe("useProspectSyncedCount", () => {
    it("should return count of synced leads only", async () => {
      const mockGetAllLeadByExhibition = vi.spyOn(leadService, "GetAllLeadByExhibition");
      mockGetAllLeadByExhibition.mockResolvedValueOnce(mockLeads);

      const { result } = renderHook(() => useProspectSyncedCount("ex-1"), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isPending).toBe(false));
      expect(result.current.data).toBe(2); // 2 SYNCED, 1 PENDING
    });

    it("should return 0 when no synced leads", async () => {
      const mockGetAllLeadByExhibition = vi.spyOn(leadService, "GetAllLeadByExhibition");
      const pendingLeads = mockLeads.map((l) => ({ ...l, status: SyncStatus.PENDING }));
      mockGetAllLeadByExhibition.mockResolvedValueOnce(pendingLeads);

      const { result } = renderHook(() => useProspectSyncedCount("ex-1"), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isPending).toBe(false));
      expect(result.current.data).toBe(0);
    });

    it("should return count when all leads are synced", async () => {
      const mockGetAllLeadByExhibition = vi.spyOn(leadService, "GetAllLeadByExhibition");
      const syncedLeads = mockLeads.map((l) => ({ ...l, status: SyncStatus.SYNCED }));
      mockGetAllLeadByExhibition.mockResolvedValueOnce(syncedLeads);

      const { result } = renderHook(() => useProspectSyncedCount("ex-1"), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isPending).toBe(false));
      expect(result.current.data).toBe(3);
    });

    it("should not fetch when exhibitionId is empty", () => {
      const mockGetAllLeadByExhibition = vi.spyOn(leadService, "GetAllLeadByExhibition");

      const { result } = renderHook(() => useProspectSyncedCount(""), {
        wrapper: createWrapper(),
      });

      expect(result.current.isLoading).toBe(false);
      expect(mockGetAllLeadByExhibition).not.toHaveBeenCalled();
    });
  });
});
