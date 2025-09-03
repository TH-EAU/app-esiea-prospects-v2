
import { useQuery } from "@tanstack/react-query";

import { GetAllLead, GetLeadByExhibition,GetOneLead } from "@/services/lead.service";

import { leadKeys } from "./keyFactory";


// Hook pour lister les leads
export function useLeads() {
	return useQuery({
		queryKey: leadKeys.all,
		queryFn: () => GetAllLead(),
	});
}

// Hook pour obtenir le détail d'un lead
export function useLead(id: string) {
	return useQuery({
		queryKey: leadKeys.detail(id),
		queryFn: () => GetOneLead(id),
		enabled: !!id,
	});
}

// Hook pour lister les leads d'une exhibition
export function useLeadsByExhibition(exhibitionId: string) {
	return useQuery({
		queryKey: leadKeys.byExhibition(exhibitionId),
		queryFn: () => GetLeadByExhibition(exhibitionId),
		enabled: !!exhibitionId,
	});
}


