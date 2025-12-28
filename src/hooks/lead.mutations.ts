
import { useMutation } from "@tanstack/react-query";

import type { Lead } from "@/models/Lead";
import { SyncStatus } from "@/models/SyncStatus";
import { CreateLead, DeleteLeads, GetAllLeadByleadsIds, SyncLeadsWithHubspot, UpdateLeadsStatus } from "@/services/lead.service";

export const useCreateLead = () => {
	return useMutation({
		mutationFn: (lead: Lead) => CreateLead(lead),
	});
}

export const useDeleteLeads = () => {
	return useMutation({
		mutationFn: (leadsIds: string[]) => DeleteLeads(leadsIds)
	})
}

export const useSyncLeads = () => {
	return useMutation({
		mutationFn: async ({ leadsIds, exhibitionId }: { leadsIds: string[]; exhibitionId: string }) => {
			const leads = await GetAllLeadByleadsIds(leadsIds);
			await SyncLeadsWithHubspot(leads, exhibitionId);
			//FIXME: set status to SYNCED after successful sync for each lead and error logging for each failed lead
			await UpdateLeadsStatus(leads, SyncStatus.SYNCED);
		}
	});
}
