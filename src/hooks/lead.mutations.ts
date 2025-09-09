
import { useMutation } from "@tanstack/react-query";

import type { Lead } from "@/models/Lead";
import { CreateLead, DeleteLeads } from "@/services/lead.service";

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