import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useExhibition,useExhibitions } from "@/hooks/exhibition.queries";
import type { Exhibition } from "@/models/Exhibition";
import { SyncStatus } from "@/models/SyncStatus";
import * as exhibitionService from "@/services/exhibition.service";

vi.mock("@/services/exhibition.service");

const mockExhibitions: Exhibition[] = [
  {
    id: "ex-1",
    status: SyncStatus.PENDING,
    remoteId: "1",
    name: "Open Day 2025",
    date: new Date("2025-03-15").getTime().toString(),
    createdAt: new Date("2025-03-10").getTime(),
    updatedAt: new Date("2025-03-10").getTime(),
    Leads: [],
    active: true,
  },
];

describe("Exhibition Queries", () => {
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

  describe("useExhibitions", () => {
    it("should fetch all exhibitions on mount", async () => {
      const mockGetAllExhibitions = vi.spyOn(exhibitionService, "getAllExhibitions");
      mockGetAllExhibitions.mockResolvedValueOnce(mockExhibitions);

      const { result } = renderHook(() => useExhibitions(), {
        wrapper: createWrapper(),
      });

      expect(result.current.isPending).toBe(true);
      await waitFor(() => expect(result.current.isPending).toBe(false));
      expect(result.current.data).toEqual(mockExhibitions);
      expect(result.current.isSuccess).toBe(true);
    });

    it("should return empty array when no exhibitions", async () => {
      const mockGetAllExhibitions = vi.spyOn(exhibitionService, "getAllExhibitions");
      mockGetAllExhibitions.mockResolvedValueOnce([]);

      const { result } = renderHook(() => useExhibitions(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isPending).toBe(false));
      expect(result.current.data).toEqual([]);
    });

    it("should handle errors gracefully", async () => {
      const mockGetAllExhibitions = vi.spyOn(exhibitionService, "getAllExhibitions");
      mockGetAllExhibitions.mockRejectedValueOnce(new Error("Fetch failed"));

      const { result } = renderHook(() => useExhibitions(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isError).toBe(true));
      expect(result.current.error).toBeDefined();
    });
  });

  describe("useExhibition", () => {
    it("should fetch a single exhibition by id", async () => {
      const mockGetOneExhibition = vi.spyOn(exhibitionService, "getOneExhibition");
      mockGetOneExhibition.mockResolvedValueOnce(mockExhibitions[0]);

      const { result } = renderHook(() => useExhibition("ex-1"), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isPending).toBe(false));
      expect(mockGetOneExhibition).toHaveBeenCalledWith("ex-1");
      expect(result.current.data).toEqual(mockExhibitions[0]);
    });

    it("should not fetch when enabled is false", () => {
      const mockGetOneExhibition = vi.spyOn(exhibitionService, "getOneExhibition");

      const { result } = renderHook(() => useExhibition("ex-1", false), {
        wrapper: createWrapper(),
      });

      expect(result.current.isLoading).toBe(false);
      expect(mockGetOneExhibition).not.toHaveBeenCalled();
    });

    it("should handle errors when fetching single exhibition", async () => {
      const mockGetOneExhibition = vi.spyOn(exhibitionService, "getOneExhibition");
      mockGetOneExhibition.mockRejectedValueOnce(new Error("Not found"));

      const { result } = renderHook(() => useExhibition("invalid"), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isError).toBe(true));
      expect(result.current.error).toBeDefined();
    });

    it("should update when id prop changes", async () => {
      const mockGetOneExhibition = vi.spyOn(exhibitionService, "getOneExhibition");
      mockGetOneExhibition.mockResolvedValueOnce(mockExhibitions[0]);

      const { result, rerender } = renderHook(
        ({ id }: { id: string }) => useExhibition(id),
        {
          wrapper: createWrapper(),
          initialProps: { id: "ex-1" },
        }
      );

      await waitFor(() => expect(result.current.isPending).toBe(false));
      expect(result.current.data?.id).toBe("ex-1");

      mockGetOneExhibition.mockResolvedValueOnce({ ...mockExhibitions[0], id: "ex-2" });
      rerender({ id: "ex-2" });

      await waitFor(() => expect(result.current.data?.id).toBe("ex-2"));
      expect(mockGetOneExhibition).toHaveBeenCalledTimes(2);
    });
  });
});
