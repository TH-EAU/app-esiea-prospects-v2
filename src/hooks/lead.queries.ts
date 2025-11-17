
import { useQuery } from "@tanstack/react-query";

import { SyncStatus } from "@/models/SyncStatus";
import { GetAllLeadByExhibition } from "@/services/lead.service";

import { leadKeys } from "./keyFactory";

export function useLeadsByExhibition(exhibitionId: string) {
	return useQuery({
		queryKey: leadKeys.byExhibition(exhibitionId),
		queryFn: () => GetAllLeadByExhibition(exhibitionId),
		enabled: !!exhibitionId,
	});
}

export function useProspectCount(exhibitionId: string) {
	return useQuery({
		queryKey: leadKeys.countByExhibition(exhibitionId),
		queryFn: async () => {
			const leads = await GetAllLeadByExhibition(exhibitionId);
			return leads.length;
		},
		enabled: !!exhibitionId,
	});
}

export function useProspectSyncedCount(exhibitionId: string) {
	return useQuery({
		queryKey: leadKeys.countSyncedByExhibition(exhibitionId),
		queryFn: async () => {
			const leads = await GetAllLeadByExhibition(exhibitionId);
			return leads.filter((l: any) => l.status === SyncStatus.SYNCED).length;
		},
		enabled: !!exhibitionId,
	});
}


