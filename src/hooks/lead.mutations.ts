
import { useMutation } from "@tanstack/react-query";

import type { Lead } from "@/models/Lead";
import { CreateLead } from "@/services/lead.service";

// Hook pour créer un lead
export function useCreateLead() {
	return useMutation({
		mutationFn: (lead: Lead) => CreateLead(lead),
	});
}
