
import { useMutation } from "@tanstack/react-query";
import { CreateLead } from "@/services/lead.service";
import type { Lead } from "@/models/Lead";

// Hook pour créer un lead
export function useCreateLead() {
	return useMutation({
		mutationFn: (lead: Lead) => CreateLead(lead),
	});
}
