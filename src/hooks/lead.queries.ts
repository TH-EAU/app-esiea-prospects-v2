
import { useQuery } from "@tanstack/react-query";

import { GetAllLeadByExhibition } from "@/services/lead.service";

import { leadKeys } from "./keyFactory";

export function useLeadsByExhibition(exhibitionId: string) {
	return useQuery({
		queryKey: leadKeys.byExhibition(exhibitionId),
		queryFn: () => GetAllLeadByExhibition(exhibitionId),
		enabled: !!exhibitionId,
	});
}


