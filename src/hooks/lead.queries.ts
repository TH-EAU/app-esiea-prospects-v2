
import { useQuery } from "@tanstack/react-query";
import { prospectKeys } from "./keyFactory";
import type { Prospect } from "@/models/Prospects";
import type { LeadService } from "@/services/lead.service";

// Hook pour lister les prospects
export function useProspects<T extends Prospect>(service: LeadService<T>, filters?: string) {
	return useQuery({
		queryKey: prospectKeys.list(filters),
		queryFn: () => service.list(filters),
	});
}

// Hook pour obtenir le détail d'un prospect
export function useProspect<T extends Prospect>(service: LeadService<T>, id: string) {
	return useQuery({
		queryKey: prospectKeys.detail(id),
		queryFn: () => service.get(id),
		enabled: !!id,
	});
}

// Hook pour lister les prospects d'une exhibition
export function useProspectsByExhibition<T extends Prospect>(service: LeadService<T>, exhibitionId: string) {
	return useQuery({
		queryKey: prospectKeys.byExhibition(exhibitionId),
		queryFn: () => service.listByExhibition(exhibitionId),
		enabled: !!exhibitionId,
	});
}
